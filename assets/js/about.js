// About: all projects and the technologies behind them. Choose a technology to see where it was used.
// The names come from portfolio-data.js.
{
  const { PROJECTS, SKILLS, showProject, escape: esc } = window.Portfolio;
  const $ = (id) => document.getElementById(id);

  const CARDS = {
    docs: ['bx-file-find', 'Answers from PDFs, with the page'],
    data: ['bx-data', 'Plain English to safe SQL'],
    analyst: ['bx-bot', 'Upload a file, get the analysis'],
    churn: ['bx-user-check', 'Finds the customers worth a call'],
    upsell: ['bx-trending-up', 'The best add-on for each customer'],
    saas: ['bx-group', 'Groups of users ready to upgrade'],
    flood: ['bx-water', 'Flood maps from satellite radar'],
    aqi: ['bx-cloud', 'Four decades of US air quality'],
    adidas: ['bx-bar-chart-alt-2', 'US sales by region and retailer'],
    nest: ['bx-home', 'Hostel search for students'],
  };
  const GROUPS = [
    ['AI & LLMs', ['Google Gemini', 'RAG', 'Text-to-SQL', 'Hybrid search', 'BM25', 'Ollama', 'sqlglot', 'Pydantic']],
    ['Python & machine learning', ['Python', 'pandas', 'NumPy', 'scikit-learn', 'SciPy', 'Streamlit', 'Plotly', 'Matplotlib', 'Seaborn', 'pytest', 'pdfplumber']],
    ['Data & BI', ['SQL', 'SQLite', 'SQL Server', 'Power BI', 'Excel']],
    ['Software & maps', ['.NET Blazor', 'C++', 'Qt', 'three.js', 'Leaflet', 'Sentinel-1']],
  ];
  // The projects of a technology, from the project list and from the skills list
  const usedIn = (name) => PROJECTS.filter((p) => p.tech.includes(name) || SKILLS.some((s) => s.name === name && s.used.includes(p.id))).map((p) => p.id);

  $('about-tech').innerHTML = GROUPS.map(([title, names]) => `<div><h3>${esc(title)}</h3><div class="ab__chips">${
    names.map((n) => `<button type="button" data-tech="${esc(n)}" aria-pressed="false">${esc(n)}<span aria-hidden="true">${usedIn(n).length}</span></button>`).join('')}</div></div>`).join('');
  $('about-projects').innerHTML = PROJECTS.map((p) => `<button class="ab__project" type="button" data-id="${p.id}">
      <i class='bx ${CARDS[p.id][0]}' aria-hidden="true"></i>
      <span><strong>${esc(p.name)}</strong><span>${esc(CARDS[p.id][1])}</span><small>${p.tech.map(esc).join(', ')}</small></span></button>`).join('');

  const chips = [...$('about-tech').querySelectorAll('button')], cards = [...$('about-projects').children];
  const total = `${PROJECTS.length} projects`;
  let chosen = null;
  function show(name) {
    const ids = name ? usedIn(name) : [];
    cards.forEach((c) => {
      c.classList.toggle('is-on', ids.includes(c.dataset.id));
      c.classList.toggle('is-off', !!name && !ids.includes(c.dataset.id));
    });
    $('about-count').textContent = name ? `${name}: used in ${ids.length} ${ids.length === 1 ? 'project' : 'projects'}` : total;
  }
  $('about-tech').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    chosen = chosen === b.dataset.tech ? null : b.dataset.tech; // A second click shows all projects again
    chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.tech === chosen));
    show(chosen);
    // On a phone the projects are further down
    const head = $('about-count').getBoundingClientRect();
    if (chosen && head.top > innerHeight * .8) $('about-count').scrollIntoView({ block: 'start' });
  });
  // With a mouse, pointing is enough
  $('about-tech').addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') show(b.dataset.tech); });
  $('about-tech').addEventListener('pointerleave', () => show(chosen));

  $('about-projects').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showProject(b.dataset.id, b); });
  // Pointing at a project marks its technologies
  const mark = (id) => chips.forEach((c) => c.classList.toggle('is-used', !!id && usedIn(c.dataset.tech).includes(id)));
  $('about-projects').addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') mark(b.dataset.id); });
  $('about-projects').addEventListener('pointerleave', () => mark(null));
  show(null);
}
