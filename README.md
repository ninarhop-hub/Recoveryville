# Recoveryville

Recoveryville is a practical support village for people rebuilding their lives in recovery.

## Site structure

- `index.html` — overview homepage and guided recovery plan
- `pages/work.html` — jobs, training, resumes, workforce support
- `pages/documents.html` — ID, Social Security card, birth certificate, proof documents
- `pages/insurance.html` — Medicaid, Marketplace insurance, clinics, treatment access
- `pages/benefits.html` — SNAP, housing, transportation, food, basic needs
- `pages/meetings.html` — recovery meetings and support groups
- `pages/community.html` — volunteer, peer support, mutual aid, events
- `pages/resources.html` — searchable resource directory
- `data/resources.json` — starter resource database
- `style.css` — shared Recoveryville visual system
- `script.js` — guided plan and resource directory logic
- `.nojekyll` — tells GitHub Pages to publish static files directly

## Next development steps

1. Add verified resources to `data/resources.json`.
2. Create a Google Sheet resource database.
3. Use Apps Script to publish live JSON from the Sheet.
4. Point the website directory to the Apps Script endpoint.
