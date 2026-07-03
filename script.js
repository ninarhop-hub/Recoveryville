const recommendations = {
  meetings: {
    title: "Find a recovery meeting",
    steps: [
      "Choose the type of meeting that feels right.",
      "Look for a meeting today or within the next 24 hours.",
      "Save the meeting time, address, online link, and contact information."
    ]
  },
  documents: {
    title: "Replace important documents",
    steps: [
      "Start with a state ID or driver's license if you do not have one.",
      "Check what documents you already have.",
      "Use the document replacement guide to figure out the next office or application."
    ]
  },
  jobs: {
    title: "Look for work or training",
    steps: [
      "Identify jobs that fit your transportation, schedule, background, and recovery needs.",
      "Create or update a basic resume.",
      "Look for recovery-friendly, second-chance, or workforce-supported employers."
    ]
  },
  insurance: {
    title: "Apply for health insurance",
    steps: [
      "Check Medicaid eligibility first.",
      "If Medicaid does not fit, check Marketplace insurance options.",
      "Look for free or low-cost clinics while insurance is pending."
    ]
  },
  benefits: {
    title: "Check benefits and basic needs",
    steps: [
      "Check possible eligibility for SNAP, Medicaid, housing support, food pantries, and transportation assistance.",
      "Gather income, household, identity, and address information.",
      "Start with the benefit that solves the most urgent need."
    ]
  },
  community: {
    title: "Connect with community support",
    steps: [
      "Look for volunteer opportunities, peer groups, recovery events, or mutual aid.",
      "Choose one community action that feels manageable this week.",
      "Save the contact information for one person, group, or organization."
    ]
  },
  urgent: {
    title: "Get urgent support",
    steps: [
      "Use local emergency services or the nearest appropriate care setting when safety is at risk.",
      "Contact a trusted support person or urgent service provider.",
      "Do not wait to ask for help if support is needed now."
    ]
  }
};

const planForm = document.getElementById("planForm");
const planResults = document.getElementById("planResults");

if (planForm) {
  planForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const selected = Array.from(document.querySelectorAll("input[type='checkbox']:checked"))
      .map(input => input.value);

    if (selected.length === 0) {
      planResults.innerHTML = "<p>Please select at least one area where you need help.</p>";
      return;
    }

    let html = "<h3>Your Recovery Plan</h3>";

    selected.forEach(key => {
      const item = recommendations[key];
      html += `<section class="plan-item"><h4>${item.title}</h4><ul>`;
      item.steps.forEach(step => {
        html += `<li>${step}</li>`;
      });
      html += "</ul></section>";
    });

    planResults.innerHTML = html;
  });
}

let allResources = [];

async function loadResources() {
  const list = document.getElementById("resourceList");
  const categoryFilter = document.getElementById("categoryFilter");

  if (!list || !categoryFilter) return;

  try {
    const response = await fetch("data/resources.json");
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
