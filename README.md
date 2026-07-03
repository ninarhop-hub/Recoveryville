
Recoveryville starter site.
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Recoveryville</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="site-header">
    <div>
      <p class="eyebrow">Stefan · Recoveryville</p>
      <h1>Recoveryville</h1>
      <p>A practical support village for people rebuilding their lives in recovery.</p>
    </div>
  </header>

  <nav class="nav" aria-label="Main navigation">
    <a href="#start">Start Here</a>
    <a href="#plan">Build My Plan</a>
    <a href="#resources">Resources</a>
    <a href="#integrations">Integrations</a>
    <a href="#emergency">Emergency</a>
  </nav>

  <main>
    <section id="start" class="hero">
      <div>
        <p class="eyebrow">Find your next right step</p>
        <h2>One place for recovery, documents, jobs, benefits, meetings, and community.</h2>
        <p>
          Recoveryville helps people find recovery meetings, replace documents,
          apply for benefits, get health insurance, look for work, and connect
          with community support.
        </p>
        <a class="button" href="#plan">Build My Recovery Plan</a>
      </div>
    </section>

    <section id="plan" class="card">
      <h2>Build My Recovery Plan</h2>
      <p>Select what you need help with today. Recoveryville will create a simple next-step checklist.</p>

      <form id="planForm">
        <label><input type="checkbox" value="meetings" /> I need recovery meetings</label>
        <label><input type="checkbox" value="documents" /> I need ID, Social Security card, or birth certificate help</label>
        <label><input type="checkbox" value="jobs" /> I need a job or training</label>
        <label><input type="checkbox" value="insurance" /> I need health insurance</label>
        <label><input type="checkbox" value="benefits" /> I need food, housing, or benefits</label>
        <label><input type="checkbox" value="community" /> I need community involvement</label>
        <label><input type="checkbox" value="crisis" /> I am in crisis or need urgent help</label>

        <button type="submit">Create My Plan</button>
      </form>

      <div id="planResults" class="results" aria-live="polite"></div>
    </section>

    <section id="resources">
      <p class="eyebrow">Village areas</p>
      <h2>Resources</h2>

      <div class="grid">
        <article class="resource-card">
          <h3>Find Work</h3>
          <p>Job search tools, second-chance employers, resumes, training, and workforce support.</p>
        </article>

        <article class="resource-card">
          <h3>Get Documents</h3>
          <p>Steps to replace a state ID, Social Security card, birth certificate, and other key documents.</p>
        </article>

        <article class="resource-card">
          <h3>Health Insurance</h3>
          <p>Medicaid, Marketplace coverage, clinics, mental health services, and treatment coverage.</p>
        </article>

        <article class="resource-card">
          <h3>What Do I Qualify For?</h3>
          <p>Guided help for SNAP, Medicaid, housing support, transportation, food, and other benefits.</p>
        </article>

        <article class="resource-card">
          <h3>Recovery Meetings</h3>
          <p>AA, NA, SMART Recovery, Celebrate Recovery, CoDA, Al-Anon, and online options.</p>
        </article>

        <article class="resource-card">
          <h3>Community Involvement</h3>
          <p>Volunteer opportunities, peer support, events, mutual aid, and ways to build connection.</p>
        </article>
      </div>
    </section>

    <section id="integrations" class="card">
      <h2>Planned Integrations</h2>
      <ul class="checklist">
        <li>Google Sheets resource database</li>
        <li>Google Apps Script for resource submissions and live data</li>
        <li>Google Colab for cleaning, importing, and organizing large datasets</li>
        <li>GitHub for website files and version control</li>
        <li>Google Maps links for offices, meetings, clinics, and community resources</li>
        <li>Optional Supabase backend later for search, filters, and saved plans</li>
      </ul>
    </section>

    <section id="emergency" class="card emergency">
      <h2>Emergency / Crisis Help</h2>
      <p>
        If someone is in immediate danger, call 911 or go to the nearest emergency room.
        This section can include crisis lines, detox options, shelters, and urgent support.
      </p>
    </section>
  </main>

  <footer>
    <p>Recoveryville is a practical resource hub. It is not a substitute for medical, legal, or emergency services.</p>
  </footer>

  <script src="script.js"></script>
</body>
</html>
