#!/usr/bin/env python3
"""
Recoveryville Link Bot

What it does:
- Scans .html, .md, .json, .js, and .css files for http/https links.
- Checks each URL.
- Reports status, redirects, errors, and source files.
- Can safely auto-update links that redirect to a working final URL.
- Can apply known manual corrections from tools/link_corrections.json.

What it does NOT do:
- It does not guess a replacement for a 404.
- It does not scrape or copy website content.
- It does not change links unless --apply-redirects or --apply-corrections is used.
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
import time
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Iterable
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, build_opener, HTTPRedirectHandler


SCAN_EXTENSIONS = {".html", ".htm", ".md", ".json", ".js", ".css"}
SKIP_DIRS = {".git", ".github", "__pycache__", "node_modules", ".venv", "venv"}
URL_RE = re.compile(r"https?://[^\s\"'<>)}\]]+")

USER_AGENT = "Recoveryville-Link-Bot/1.0 (+https://ninarhop-hub.github.io/Recoveryville/)"

@dataclass
class LinkFinding:
    url: str
    file: str
    line: int

@dataclass
class LinkCheckResult:
    url: str
    status: str
    code: int | None
    final_url: str
    redirected: bool
    error: str
    files: str
    lines: str


class NoAutoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def should_scan(path: Path) -> bool:
    if path.suffix.lower() not in SCAN_EXTENSIONS:
        return False

    parts = set(path.parts)
    return not bool(parts & SKIP_DIRS)


def find_links(repo: Path) -> list[LinkFinding]:
    findings: list[LinkFinding] = []

    for path in repo.rglob("*"):
        if not path.is_file() or not should_scan(path):
            continue

        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue

        rel = str(path.relative_to(repo)).replace("\\", "/")

        for line_no, line in enumerate(text.splitlines(), start=1):
            for match in URL_RE.finditer(line):
                url = clean_url(match.group(0))
                if is_checkable(url):
                    findings.append(LinkFinding(url=url, file=rel, line=line_no))

    return findings


def clean_url(url: str) -> str:
    return url.rstrip(".,;:)")


def is_checkable(url: str) -> bool:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"}:
        return False
    if not parsed.netloc:
        return False
    return True


def check_url(url: str, timeout: int = 12) -> tuple[int | None, str, bool, str]:
    """
    Returns: code, final_url, redirected, error
    """
    opener = build_opener()

    # First try HEAD, then fallback to GET if blocked or unreliable.
    for method in ("HEAD", "GET"):
        req = Request(
            url,
            method=method,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
        )

        try:
            with opener.open(req, timeout=timeout) as response:
                code = response.getcode()
                final_url = response.geturl()
                return code, final_url, final_url != url, ""
        except HTTPError as exc:
            # Some servers reject HEAD but allow GET.
            if method == "HEAD" and exc.code in {403, 405, 406, 501}:
                continue

            final_url = exc.geturl() if hasattr(exc, "geturl") else url
            return exc.code, final_url, final_url != url, str(exc)
        except URLError as exc:
            if method == "HEAD":
                continue
            return None, url, False, str(exc.reason)
        except Exception as exc:
            if method == "HEAD":
                continue
            return None, url, False, str(exc)

    return None, url, False, "Unknown error"


def classify(code: int | None, error: str) -> str:
    if code is None:
        return "error"
    if 200 <= code < 300:
        return "ok"
    if 300 <= code < 400:
        return "redirect"
    if code in {401, 403}:
        return "blocked"
    if code == 404:
        return "404"
    if 400 <= code < 500:
        return "client_error"
    if 500 <= code < 600:
        return "server_error"
    return "unknown"


def group_findings(findings: list[LinkFinding]) -> dict[str, list[LinkFinding]]:
    grouped: dict[str, list[LinkFinding]] = {}
    for finding in findings:
        grouped.setdefault(finding.url, []).append(finding)
    return grouped


def write_reports(repo: Path, results: list[LinkCheckResult]) -> None:
    report_dir = repo / "data"
    report_dir.mkdir(exist_ok=True)

    json_path = report_dir / "link-check-report.json"
    csv_path = report_dir / "link-check-report.csv"

    json_path.write_text(
        json.dumps([asdict(result) for result in results], indent=2),
        encoding="utf-8"
    )

    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=["status", "code", "url", "final_url", "redirected", "error", "files", "lines"]
        )
        writer.writeheader()
        for result in results:
            writer.writerow(asdict(result))

    print(f"Wrote {json_path}")
    print(f"Wrote {csv_path}")


def replace_in_files(repo: Path, replacements: dict[str, str]) -> list[str]:
    changed: list[str] = []

    for path in repo.rglob("*"):
        if not path.is_file() or not should_scan(path):
            continue

        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue

        new_text = text
        for old, new in replacements.items():
            if old != new:
                new_text = new_text.replace(old, new)

        if new_text != text:
            path.write_text(new_text, encoding="utf-8")
            changed.append(str(path.relative_to(repo)).replace("\\", "/"))

    return changed


def load_corrections(repo: Path) -> dict[str, str]:
    corrections_path = repo / "tools" / "link_corrections.json"
    if not corrections_path.exists():
        return {}

    try:
        data = json.loads(corrections_path.read_text(encoding="utf-8"))
    except Exception as exc:
        print(f"Could not read {corrections_path}: {exc}")
        return {}

    if not isinstance(data, dict):
        print(f"{corrections_path} must be a JSON object of old_url: new_url")
        return {}

    return {str(k): str(v) for k, v in data.items()}


def main() -> int:
    parser = argparse.ArgumentParser(description="Check and safely fix Recoveryville links.")
    parser.add_argument("--repo", default=".", help="Path to the repository root.")
    parser.add_argument("--apply-redirects", action="store_true", help="Replace old URLs with final redirected URLs when final URL returns 2xx.")
    parser.add_argument("--apply-corrections", action="store_true", help="Apply tools/link_corrections.json replacements.")
    parser.add_argument("--timeout", type=int, default=12, help="HTTP timeout in seconds.")
    parser.add_argument("--sleep", type=float, default=0.25, help="Delay between checks to be polite.")
    args = parser.parse_args()

    repo = Path(args.repo).resolve()
    if not repo.exists():
        print(f"Repo does not exist: {repo}", file=sys.stderr)
        return 2

    findings = find_links(repo)
    grouped = group_findings(findings)

    print(f"Found {len(findings)} link references.")
    print(f"Found {len(grouped)} unique URLs.")

    results: list[LinkCheckResult] = []
    redirect_replacements: dict[str, str] = {}

    for index, (url, locations) in enumerate(sorted(grouped.items()), start=1):
        print(f"[{index}/{len(grouped)}] Checking {url}")
        code, final_url, redirected, error = check_url(url, timeout=args.timeout)
        status = classify(code, error)

        # Only auto-fix redirects when final URL returns a successful status.
        if args.apply_redirects and redirected and code is not None and 200 <= code < 300:
            redirect_replacements[url] = final_url

        results.append(LinkCheckResult(
            url=url,
            status=status,
            code=code,
            final_url=final_url,
            redirected=redirected,
            error=error,
            files="; ".join(sorted({item.file for item in locations})),
            lines="; ".join(f"{item.file}:{item.line}" for item in locations),
        ))

        time.sleep(args.sleep)

    if args.apply_redirects and redirect_replacements:
        changed = replace_in_files(repo, redirect_replacements)
        print(f"Applied {len(redirect_replacements)} redirect replacements.")
        if changed:
            print("Changed files:")
            for file in sorted(set(changed)):
                print(f"  - {file}")

    if args.apply_corrections:
        corrections = load_corrections(repo)
        if corrections:
            changed = replace_in_files(repo, corrections)
            print(f"Applied {len(corrections)} manual corrections.")
            if changed:
                print("Changed files:")
                for file in sorted(set(changed)):
                    print(f"  - {file}")
        else:
            print("No manual corrections found.")

    write_reports(repo, results)

    bad = [r for r in results if r.status in {"404", "client_error", "server_error", "error"}]
    blocked = [r for r in results if r.status == "blocked"]

    print("")
    print("Summary")
    print("-------")
    print(f"OK: {sum(1 for r in results if r.status == 'ok')}")
    print(f"Redirected: {sum(1 for r in results if r.redirected)}")
    print(f"Blocked/permission-limited: {len(blocked)}")
    print(f"Needs review: {len(bad)}")

    if bad:
        print("")
        print("Needs review:")
        for r in bad:
            print(f"- [{r.status}] {r.url} ({r.files})")

    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
