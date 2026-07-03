const planLibrary = {
  urgent: {
    title: "Urgent support or safety planning",
    priority: "Now",
    page: "pages/resources.html",
    steps: [
      "Move toward immediate safety: a safe place, a trusted person, or the nearest appropriate support setting.",
      "Do not handle this alone if safety is at risk. Contact a trusted support person or local emergency service.",
      "Write down the next safe action and do it before working on longer-term tasks."
    ],
    gather: ["current location", "trusted contact", "transportation option", "immediate risk level"]
  },
  detox: {
    title: "Detox, withdrawal, or medical care",
    priority: "Now",
    page: "pages/insurance.html",
    steps: [
      "Consider medical support if withdrawal, overdose risk, severe symptoms, or unsafe use patterns are present.",
      "Check insurance, Medicaid, clinic, hospital, or local treatment options.",
      "Ask what documents, insurance information, intake steps, and transportation are needed."
    ],
    gather: ["insurance/Medicaid status", "substance involved", "symptoms", "transportation", "support person"]
  },
  meetings: {
    title: "Recovery meetings or peer support",
    priority: "Today",
    page: "pages/meetings.html",
    steps: [
      "Choose a meeting pathway: AA, NA, SMART Recovery, Celebrate Recovery, CoDA, Al-Anon, ACA, OA, or another support group.",
      "Find one meeting today or within the next 24 hours.",
      "Save the meeting time, location or online link, and any access notes."
    ],
    gather: ["preferred meeting type", "city or ZIP", "online/in-person preference", "transportation"]
  },
  sponsor: {
    title: "Sponsor, mentor, or support person",
    priority: "This week",
    page: "pages/meetings.html",
    steps: [
      "Identify one meeting, peer group, or trusted recovery contact where sponsor/mentor support may be available.",
      "Ask one safe person about temporary support or accountability.",
      "Write down how and when to contact that person again."
    ],
    gather: ["safe contacts", "meeting type", "phone/email", "comfort level"]
  },
  routine: {
    title: "Structure, routine, or daily accountability",
    priority: "This week",
    page: "pages/community.html",
    steps: [
      "Choose three daily anchors: wake time, food/water, and one recovery action.",
      "Add one connection point: meeting, text, call, volunteer task, or check-in.",
      "Keep the plan small enough to do on a hard day."
    ],
    gather: ["wake time", "daily recovery action", "accountability person", "barriers"]
  },
  documents: {
    title: "ID, Social Security card, birth certificate, or proof documents",
    priority: "This week",
    page: "pages/documents.html",
    steps: [
      "List what documents are already available.",
      "Start with the document that unlocks the most next steps, usually state ID or proof of identity.",
      "Check what proof, fee, appointment, or office is required."
    ],
    gather: ["current ID status", "birth state", "Social Security card status", "proof of address"]
  },
  benefits: {
    title: "Benefits, Medicaid, SNAP, or eligibility help",
    priority: "This week",
    page: "pages/benefits.html",
    steps: [
      "Identify the most urgent need: food, medical coverage, housing, transportation, or income support.",
      "Gather household, income, identity, and address information.",
      "Start one application or find one navigator who can help."
    ],
    gather: ["household size", "income", "ID", "address", "current benefits"]
  },
  insurance: {
    title: "Health insurance or low-cost care",
    priority: "This week",
    page: "pages/insurance.html",
    steps: [
      "Check Medicaid first if income is low or unstable.",
      "If Medicaid does not fit, check Marketplace coverage or low-cost clinic options.",
      "Write down current prescriptions, providers, and urgent health needs."
    ],
    gather: ["income", "household size", "current coverage", "medical needs", "prescriptions"]
  },
  food: {
    title: "Food or SNAP help",
    priority: "Today",
    page: "pages/benefits.html",
    steps: [
      "Find the fastest food option first: pantry, hot meal, family support, or emergency food resource.",
      "Check whether SNAP or other food benefits may apply.",
      "Write down what documents are needed for the next application step."
    ],
    gather: ["food available today", "income", "household size", "transportation"]
  },
  housing: {
    title: "Housing, shelter, or recovery housing",
    priority: "Today",
    page: "pages/benefits.html",
    steps: [
      "Identify tonight's safest housing option first.",
      "List recovery housing, shelter, family/friend options, and transportation barriers.",
      "Ask each option about eligibility, cost, waitlist, required ID, and rules."
    ],
    gather: ["tonight's location", "ID status", "income", "recovery housing preference", "transportation"]
  },
  transportation: {
    title: "Transportation help",
    priority: "This week",
    page: "pages/benefits.html",
    steps: [
      "List the appointments, meetings, jobs, or offices that require transportation.",
      "Check bus, rideshare, Medicaid transportation, support-person rides, or local programs.",
      "Pair each important appointment with a transportation plan."
    ],
    gather: ["destination", "date/time", "bus access", "support contacts", "insurance status"]
  },
  jobs: {
    title: "Job, training, or resume help",
    priority: "This month",
    page: "pages/work.html",
    steps: [
      "Identify work that fits recovery, transportation, schedule, background, and current capacity.",
      "Create or update a simple resume.",
      "Choose three applications or one workforce/training contact."
    ],
    gather: ["work history", "skills", "transportation", "schedule", "background barriers"]
  },
  community: {
    title: "Community support, volunteering, or connection",
    priority: "This month",
    page: "pages/community.html",
    steps: [
      "Choose one low-pressure way to connect with others.",
      "Look for volunteer, peer support, mutual aid, or recovery community options.",
      "Put one connection action on the calendar."
    ],
    gather: ["interests", "comfort level", "transportation", "available time"]
  },
  family: {
    title: "Family or support-person resources",
    priority: "This month",
    page: "pages/community.html",
    steps: [
      "Identify whether the support person needs education, boundaries, meetings, or crisis guidance.",
      "Look at Al-Anon, CoDA, family support, or peer education options.",
      "Write down one clear request or boundary."
    ],
    gather: ["support person", "main concern", "meeting type", "communication boundary"]
  }
};

const priorityOrder = ["Now", "Today", "This week", "This month"];

const planForm = document.getElementById("planForm");
const planResults = document.getElementById("planResults");
const clearPlan = document.getElementById("clearPlan");

if (planForm) {
  planForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const selected = Array.from(document.querySelectorAll("#planForm input[type='checkbox']:checked"))
      .map(input => input.value);

    if (selected.length === 0) {
      planResults.innerHTML = "<p>Please select at least one area where help is needed.</p>";
      return;
    }

    const items = selected.map(key => planLibrary[key]).filter(Boolean);
    renderPlan(items);
    planResults.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

if (clearPlan) {
  clearPlan.addEventListener("click", () => {
    document.querySelectorAll("#planForm input[type='checkbox']").forEach(input => input.checked = false);
    planResults.innerHTML = "";
  });
}

function renderPlan(items) {
  const grouped = priorityOrder
    .map(priority => ({
      priority,
      items: items.filter(item => item.priority === priority)
    }))
    .filter(group => group.items.length);

  const planText = buildPlainTextPlan(grouped);

  let html = `
    <div class="plan-output-header">
      <div>
        <p class="section-label">Generated plan</p>
        <h3>Your Recovery Plan</h3>
        <p>This is a practical next-step checklist. It is not medical, legal, or emergency advice.</p>
      </div>
      <div class="plan-output-actions">
        <button type="button" onclick="window.print()">Print / Save PDF</button>
        <button type="button" class="button secondary" id="copyPlanButton">Copy Plan</button>
      </div>
    </div>
  `;

  grouped.forEach(group => {
    html += `<section class="priority-group"><h4>${group.priority}</h4>`;

    group.items.forEach(item => {
      html += `
        <article class="plan-item">
          <div class="plan-item-title">
            <h5>${escapeHtml(item.title)}</h5>
            <a href="${escapeAttribute(item.page)}">Open related page</a>
          </div>
          <ol>
            ${item.steps.map(step => `<li>${escapeHtml(step)}</li>`).join("")}
          </ol>
          <details>
            <summary>Information to gather</summary>
            <ul>${item.gather.map(thing => `<li>${escapeHtml(thing)}</li>`).join("")}</ul>
          </details>
        </article>
      `;
    });

    html += `</section>`;
  });

  html += `<textarea id="plainTextPlan" class="plain-plan" readonly>${escapeHtml(planText)}</textarea>`;

  planResults.innerHTML = html;

  const copyButton = document.getElementById("copyPlanButton");
  if (copyButton) {
    copyButton.addEventListener("click", () => {
      const textarea = document.getElementById("plainTextPlan");
      textarea.select();
      document.execCommand("copy");
      copyButton.textContent = "Copied";
      setTimeout(() => copyButton.textContent = "Copy Plan", 1600);
    });
  }
}

function buildPlainTextPlan(grouped) {
  let text = "Recoveryville Recovery Plan\n\n";

  grouped.forEach(group => {
    text += `${group.priority}\n`;

    group.items.forEach(item => {
      text += `\n${item.title}\n`;
      item.steps.forEach((step, index) => {
        text += `${index + 1}. ${step}\n`;
      });
      text += `Gather: ${item.gather.join(", ")}\n`;
      text += `Related page: ${item.page}\n`;
    });

    text += "\n";
  });

  text += "Note: This is a practical next-step checklist. It is not medical, legal, or emergency advice.\n";
  return text;
}

let allResources = [];

async function loadResources() {
  const list = document.getElementById("resourceList");
  const categoryFilter = document.getElementById("categoryFilter");

  if (!list || !categoryFilter) return;

  try {
    const response = await fetch("../data/resources.json").catch(() => fetch("data/resources.json"));
    allResources = await response.json();

    const categories = [...new Set(allResources.map(resource => resource.category).filter(Boolean))].sort();
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    });

    renderResources(allResources.filter(resource => resource.active !== false));
  } catch (error) {
    list.innerHTML = `<p>Resources could not be loaded yet. Check that <code>data/resources.json</code> exists.</p>`;
  }
}

function renderResources(resources) {
  const list = document.getElementById("resourceList");

  if (!list) return;

  if (!resources.length) {
    list.innerHTML = "<p>No resources match this search yet.</p>";
    return;
  }

  list.innerHTML = resources.map(resource => {
    const location = [resource.city, resource.county, resource.state].filter(Boolean).join(", ");
    const tags = Array.isArray(resource.tags) ? resource.tags : [];
    const tagHtml = tags.slice(0, 4).map(tag => `<span class="pill">${escapeHtml(tag)}</span>`).join("");

    return `
      <article class="directory-card">
        <h3>${escapeHtml(resource.name)}</h3>
        <p>${escapeHtml(resource.description || "")}</p>
        <div class="meta-row">
          <span class="pill">${escapeHtml(resource.category || "Resource")}</span>
          ${location ? `<span class="pill">${escapeHtml(location)}</span>` : ""}
          ${resource.cost ? `<span class="pill">${escapeHtml(resource.cost)}</span>` : ""}
          ${tagHtml}
        </div>
        ${resource.website ? `<a href="${escapeAttribute(resource.website)}" target="_blank" rel="noopener">Visit resource</a>` : ""}
      </article>
    `;
  }).join("");
}

function filterResources() {
  const search = document.getElementById("resourceSearch").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;

  const filtered = allResources.filter(resource => {
    const searchable = [
      resource.name,
      resource.category,
      resource.description,
      resource.state,
      resource.county,
      resource.city,
      resource.cost,
      resource.eligibility,
      ...(resource.tags || [])
    ].join(" ").toLowerCase();

    return searchable.includes(search) && (!category || resource.category === category) && resource.active !== false;
  });

  renderResources(filtered);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

document.addEventListener("DOMContentLoaded", () => {
  loadResources();

  const search = document.getElementById("resourceSearch");
  const category = document.getElementById("categoryFilter");

  if (search) search.addEventListener("input", filterResources);
  if (category) category.addEventListener("change", filterResources);
});
