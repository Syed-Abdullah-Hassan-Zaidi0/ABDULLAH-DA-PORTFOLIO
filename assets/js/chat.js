// The portfolio assistant. It runs in the browser and answers only from portfolio-data.js,
// so it needs no API key and cannot invent a project or a number.
{
  const $ = (id) => document.getElementById(id);
  const { PROJECTS, SKILLS, OTHER_SKILLS, JOBS, CONTACT, project, showProject, showSkill } = window.Portfolio;
  const PYTHON = SKILLS.filter((s) => s.group !== 'SQL & BI');
  const names = (list) => list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
  const clean = (s) => ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+#.\-]+/g, ' ').replace(/[.\-]+(?=\s|$)/g, '').trim()} `;
  let last = null; // The project we talked about last, for "show me the code"

  // ---------- Buttons under an answer ----------
  const see = (p) => ({ text: 'Open the project page', run: () => { close(); showProject(p.id, $('chat-open')); } });
  const link = (text, url) => ({ text, url });
  const ask = (text, question = text) => ({ text, run: () => reply(question) });
  const small = () => innerWidth < 900;

  // ---------- Answers ----------
  function aboutProject(p) {
    last = p;
    return {
      text: `${p.name}\n${p.line}\n\nResult: ${p.figure} ${p.figureText}\n\n${p.more}`.trim(),
      actions: [see(p), p.live && link('Open live', p.live), ask('How does it work?'), link('Code', p.code)].filter(Boolean),
    };
  }
  const howItWorks = (p) => ({
    text: `How ${p.name} works:\n\n${p.points.map((x) => `• ${x}`).join('\n')}\n\nBuilt with ${names(p.tech)}.`,
    actions: [see(p), link('Code', p.code)],
  });
  function aboutSkill(s) {
    const used = s.used.map(project);
    last = used[0];
    return {
      text: `Yes, Abdullah uses ${s.name}. ${s.text}\n\nUsed in ${names(used.map((p) => p.name))}.`,
      actions: [{ text: 'Show it on the page', run: () => { small() && close(); showSkill(s.id); } }, ask(`About ${used[0].name}`)],
    };
  }
  // A skill that is not on the globe, such as C++
  function aboutTech(name, list) {
    last = list[0];
    return {
      text: `Yes. ${name} is used in ${names(list.map((p) => p.name))}.`,
      actions: list.slice(0, 3).map((p) => ask(`About ${p.name}`)),
    };
  }

  const TOPICS = [
    { words: ['hi', 'hello', 'hey', 'salam', 'assalam', 'aoa', 'good morning', 'good evening'], short: true, answer: () => ({
      text: 'Hello! I can tell you about Abdullah’s projects, skills and experience. What would you like to know?', actions: STARTERS() }) },
    { words: ['thanks', 'thank you', 'shukriya', 'great', 'ok', 'okay'], short: true, answer: () => ({
      text: 'You’re welcome. Is there anything else?', actions: [ask('Best project?'), ask('How can I contact Abdullah?')] }) },
    { words: ['best project', 'strongest', 'favourite', 'favorite', 'best work', 'most impressive', 'which project should', 'top project', 'latest project', 'newest', 'latest'], answer: () => {
      const a = aboutProject(project('docs'));
      a.text = `Start with this one. It is the newest AI app here, and its accuracy was tested.\n\n${a.text}`;
      return a;
    } },
    { words: ['python'], answer: () => ({
      text: `Python is Abdullah’s main language, used for:\n\n${[...new Set(PYTHON.map((s) => s.group))].map((g) => `• ${g}: ${names(PYTHON.filter((s) => s.group === g).map((s) => s.name))}`).join('\n')}`,
      actions: [{ text: 'Open the skills globe', run: () => { small() && close(); showSkill('pandas'); } }, ask('Which AI skills are there?')] }) },
    { words: ['ai skills', 'machine learning', 'llm', 'llms', 'ml', 'generative', 'genai', 'artificial intelligence', 'ai apps', 'ai projects', 'ai project', 'ai work', 'ai'], answer: () => ({
      text: 'Abdullah has built three AI apps:\n\n• Ask Your Documents finds answers in PDFs (RAG).\n• Ask Your Data turns questions into safe SQL.\n• Personal AI Data Analyst analyzes files with pandas and a local model.\n\nThere are also machine learning models built with scikit-learn, for churn, upsell and user groups.',
      actions: [ask('Ask Your Documents'), ask('Ask Your Data'), ask('Personal AI Data Analyst')] }) },
    { words: ['sql', 'database', 'databases', 'mysql', 'sql server', 'oracle'], answer: () => ({
      text: 'Yes, SQL is one of Abdullah’s main skills: SQL Server, MySQL, Oracle and SQLite, with CTEs, window functions and cohort analysis.\n\nThere is also an app that writes SQL from plain English and checks it before it runs.',
      actions: [ask('Ask Your Data'), ask('SaaS User Analytics')] }) },
    { words: ['project', 'projects', 'portfolio', 'work has', 'built', 'made', 'kaam'], general: true, answer: () => ({
      text: `There are ${PROJECTS.length} projects here:\n\n${[...new Set(PROJECTS.map((p) => p.cat))].map((c) => `• ${c}: ${names(PROJECTS.filter((p) => p.cat === c).map((p) => p.name))}`).join('\n')}`,
      actions: [ask('Best project?'), ask('Which projects use AI?'), ask('Telecom Churn Prediction')] }) },
    { words: ['skill', 'skills', 'tools', 'tech stack', 'stack', 'technologies', 'good at'], general: true, answer: () => ({
      text: `Abdullah’s skills in short:\n\n• Python: ${names(PYTHON.slice(0, 2).map((s) => s.name))}, scikit-learn, Streamlit and more\n• AI: RAG, text-to-SQL, Gemini and Ollama\n${OTHER_SKILLS.slice(0, 3).map(([t, x]) => `• ${t}: ${names(x)}`).join('\n')}`,
      actions: [ask('Python skills'), ask('Power BI projects')] }) },
    { words: ['experience', 'job', 'jobs', 'worked', 'intern', 'internship', 'career', 'company', 'companies', 'neodocto', 'silverlight', 'sakoon', 'airbnb'], answer: () => ({
      text: JOBS.map((j) => `• ${j.role}, ${j.org} (${j.when})\n${j.text}`).join('\n\n'), actions: [link('Download CV', 'assets/files/Abdullah.pdf'), ask('Education')] }) },
    { words: ['education', 'study', 'studied', 'degree', 'university', 'graduate', 'college', 'certificate', 'certificates', 'certification', 'certifications', 'pl-300'], answer: () => ({
      text: 'Abdullah has a BS in Information Technology from Air University, Islamabad (2024).\n\nTwo certificates are in progress: Microsoft Power BI Data Analyst (PL-300) and Google Advanced Data Analytics.',
      actions: [ask('Final year project')] }) },
    { words: ['contact', 'email', 'phone', 'whatsapp', 'linkedin', 'reach', 'message him', 'call'], answer: () => ({
      text: `The best way is email: ${CONTACT.email}`, actions: [link('Email', 'mailto:' + CONTACT.email), link('WhatsApp', CONTACT.whatsapp), link('LinkedIn', CONTACT.linkedin)] }) },
    { words: ['hire', 'available', 'availability', 'open to work', 'freelance', 'remote', 'relocate', 'where', 'location', 'based', 'live in'], answer: () => ({
      text: 'Yes, Abdullah is open to work: remote, or on site. The home base is Islamabad, Pakistan.', actions: [link('Email', 'mailto:' + CONTACT.email), link('Download CV', 'assets/files/Abdullah.pdf')] }) },
    { words: ['cv', 'resume'], answer: () => ({ text: 'Here is the CV.', actions: [link('Download CV', 'assets/files/Abdullah.pdf')] }) },
    { words: ['github'], answer: () => ({ text: 'All the code is on GitHub.', actions: [link('Open GitHub', CONTACT.github)] }) },
    { words: ['accurate', 'accuracy', 'tested', 'test', 'tests', 'reliable', 'trust', 'measure'], answer: () => ({
      text: 'The two newest AI apps were tested:\n\n• Ask Your Documents put the correct page first in 34 of 35 questions, and answered 36 of 40 correctly.\n• Ask Your Data got 40 of 40 clear questions and 14 of 15 vague ones.\n\nBoth are small tests with one run each, and the projects say so.',
      actions: [ask('Ask Your Documents'), ask('Ask Your Data')] }) },
    { words: ['salary', 'rate', 'price', 'cost', 'charge', 'age', 'married', 'religion'], answer: () => ({
      text: 'I don’t have that information. Please ask Abdullah directly.', actions: [link('Email', 'mailto:' + CONTACT.email)] }) },
    { words: ['who are you', 'are you ai', 'are you a bot', 'are you real', 'chatbot'], answer: () => ({
      text: 'I’m a small assistant that runs in your browser. I look up answers in Abdullah’s project notes, so I only know about this work.', actions: STARTERS() }) },
    { words: ['who is', 'about him', 'about abdullah', 'about yourself', 'introduce', 'background', 'himself', 'ai analyst', 'kaun'], answer: () => ({
      text: 'Syed Abdullah Hassan Zaidi is an AI analyst in Islamabad. It started with data analysis in SQL, Python and Power BI. Now the focus is on apps that answer questions about data and documents, with tests of how often they are right.',
      actions: [ask('Best project?'), ask('Skills'), ask('Open to work?')] }) },
  ];
  const STARTERS = () => [ask('Best project?'), ask('Python skills'), ask('Which projects use AI?'), ask('Open to work?')];

  // ---------- Finding the right answer ----------
  // One wrong, missing, extra or swapped letter is still a match for longer words
  function near(a, b) {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1)
      || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  // How many letters of the phrase were found. Longer phrases say more.
  function match(text, phrase) {
    const p = clean(phrase).trim(), words = text.trim().split(' '), parts = p.split(' ');
    for (let i = 0; i + parts.length <= words.length; i++) {
      if (parts.every((w, k) => near(words[i + k], w))) return p.length;
    }
    return 0;
  }
  const best = (text, list, phrases) => list.reduce((top, item) => {
    let score = Math.max(...phrases(item).map((p) => match(text, p)));
    if (item.general) score = Math.min(score, 1); // "churn project" is about churn, not about all projects
    return score > top.score ? { item, score } : top;
  }, { item: null, score: 0 });

  function answer(question) {
    const text = clean(question);
    const p = best(text, PROJECTS, (x) => [x.name, ...x.alias]);
    if (p.item) last = p.item; // "Show me the churn code" names its project

    if (last && /\b(how (does|do|did|is) (it|this|that)|how it works|tell me more|more about (it|this)|explain (it|this))\b/.test(text)) return howItWorks(last);
    if (last && /\b(show|see|open|link|live|demo|code)\b/.test(text) && /\b(it|its|this|that|code|demo)\b/.test(text) && !/\bopen to\b/.test(text)) {
      return { text: `Here is ${last.name}.`, actions: [see(last), last.live && link('Open live', last.live), link('Code', last.code)].filter(Boolean) };
    }

    const s = best(text, SKILLS, (x) => [x.name]);
    const t = best(text, TOPICS.filter((x) => !x.short || text.trim().split(' ').length < 4), (x) => x.words);
    const techs = [...new Set(PROJECTS.flatMap((x) => x.tech)), 'Excel', 'Power Query'];
    const k = best(text, techs.filter((x) => !['Python', 'SQL'].includes(x)), (x) => [x, x.replace('.', ''), ...(x === 'Google Gemini' ? ['gemini'] : [])]);
    const top = Math.max(p.score, s.score, t.score, k.score);

    if (!top) {
      return { text: 'I don’t know that one. I can only answer from Abdullah’s project notes. You can ask Abdullah directly, or try one of these.',
        actions: [link('Email Abdullah', 'mailto:' + CONTACT.email), ...STARTERS().slice(0, 3)] };
    }
    if (s.score === top) return aboutSkill(s.item);
    if (k.score === top) {
      const used = PROJECTS.filter((x) => x.tech.includes(k.item));
      if (used.length) return aboutTech(k.item, used);
    }
    if (p.score === top) return aboutProject(p.item);
    if (t.score === top) return t.item.answer();
    return aboutProject(p.item || PROJECTS[0]);
  }
  window.assistantAnswer = answer; // For testing

  // ---------- Chat window ----------
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function add(text, who) {
    const el = document.createElement('div');
    el.className = `chat__msg${who === 'me' ? ' chat__msg--me' : ''}`;
    el.textContent = text;
    $('chat-log').append(el);
    $('chat-log').scrollTop = $('chat-log').scrollHeight;
    return el;
  }
  function addActions(actions) {
    const row = document.createElement('div');
    row.className = 'chat__actions';
    for (const a of actions || []) {
      const el = document.createElement(a.url ? 'a' : 'button');
      el.textContent = a.text;
      if (a.url) {
        el.href = a.url;
        if (a.url.startsWith('http')) { el.target = '_blank'; el.rel = 'noopener'; }
        if (a.url.endsWith('.pdf')) el.download = 'Syed_Abdullah_CV.pdf';
      } else { el.type = 'button'; el.onclick = a.run; }
      row.append(el);
    }
    $('chat-log').append(row);
  }
  function reply(question) {
    add(question, 'me');
    const { text, actions } = answer(question);
    const el = add(text, 'bot');
    addActions(actions);
    // Long answers start at their first line, not at the end
    $('chat-log').scrollTo({ top: el.offsetTop - $('chat-log').offsetTop - 70, behavior: still ? 'auto' : 'smooth' });
  }
  function open(question) {
    $('chat').hidden = false;
    $('chat-open').hidden = true;
    $('chat-open').setAttribute('aria-expanded', 'true');
    if (!$('chat-log').children.length) {
      add('Hello! I’m Abdullah’s assistant. Ask me about projects, skills or experience.', 'bot');
      if (!question) addActions(STARTERS());
    }
    if (question) reply(question);
    $('chat-question').focus({ preventScroll: true });
  }
  function close() {
    $('chat').hidden = true;
    $('chat-open').hidden = false;
    $('chat-open').setAttribute('aria-expanded', 'false');
    $('chat-open').focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chat]');
    if (b) open(b.dataset.chat);
  });
  $('chat-close').onclick = close;
  $('chat').onkeydown = (e) => { if (e.key === 'Escape') close(); };
  $('chat-form').onsubmit = (e) => {
    e.preventDefault();
    const q = $('chat-question').value.trim();
    if (!q) return;
    $('chat-question').value = '';
    reply(q);
  };

  // The floating button appears after the home section, which has its own button
  const place = () => $('chat-open').classList.toggle('is-away', scrollY < $('home').clientHeight * .6);
  addEventListener('scroll', place, { passive: true });
  place();
}
