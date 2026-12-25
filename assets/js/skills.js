// The skills globe: turn it, choose a skill, see where it was used. The skills are in portfolio-data.js.
{
  const { SKILLS, OTHER_SKILLS, project, onDrag, showProject, escape: esc } = window.Portfolio;
  const $ = (id) => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const groups = ['All', ...new Set(SKILLS.map((s) => s.group))];
  let group = 'All', chosen = 'rag', spinX = .25, spinY = 0, vx = 0, vy = .0035, held = false;

  $('skill-groups').innerHTML = groups.map((g, i) => `<button type="button" aria-pressed="${!i}">${esc(g)}</button>`).join('');
  $('skill-globe').innerHTML = '<svg aria-hidden="true"><g fill="none" stroke="var(--p-accent)" stroke-width="1.5"></g></svg>'
    + SKILLS.map((s) => `<button type="button" data-skill="${s.id}">${esc(s.name)}</button>`).join('');
  const rings = $('skill-globe').querySelector('g');
  // Spread the names evenly over a ball
  const dots = [...$('skill-globe').querySelectorAll('button')].map((el, i, all) => {
    const place = i * 7 % all.length; // Mixes the groups, so that each one is spread over the ball
    const y = 1 - (2 * place + 1) / all.length, r = Math.sqrt(1 - y * y), a = place * 2.39996;
    return { el, x: Math.cos(a) * r, y, z: Math.sin(a) * r, skill: SKILLS[i] };
  });
  let size = { w: 0, h: 0 };
  const measure = () => { size = { w: $('skill-globe').clientWidth, h: $('skill-globe').clientHeight }; drawGlobe(); };

  function turn(x, y, z) {
    const cy = Math.cos(spinY), sy = Math.sin(spinY), cx = Math.cos(spinX), sx = Math.sin(spinX);
    const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
    return [x1, y * cx - z1 * sx, z1 * cx + y * sx];
  }
  function drawGlobe() {
    const rx = Math.max(90, size.w / 2 - 66), ry = size.h / 2 - 26;
    for (const d of dots) {
      const [x, y, z] = turn(d.x, d.y, d.z), near = (z + 1) / 2;
      const out = group !== 'All' && d.skill.group !== group;
      d.el.style.transform = `translate(-50%, -50%) translate(${(x * rx).toFixed(1)}px, ${(y * ry).toFixed(1)}px) scale(${(.7 + near * .45).toFixed(3)})`;
      d.el.style.opacity = d.skill.id === chosen ? 1 : ((out ? .12 : .42) + near * (out ? .2 : .58)).toFixed(2);
      d.el.style.zIndex = Math.round(near * 20) + (d.skill.id === chosen ? 20 : 0);
    }
    // Four circles of longitude make the ball visible
    let paths = '';
    for (let k = 0; k < 4; k++) {
      let line = '';
      for (let a = 0; a <= 36; a++) {
        const t = a / 36 * Math.PI * 2, m = k * Math.PI / 4;
        const [x, y] = turn(Math.cos(t) * Math.cos(m), Math.sin(t), Math.cos(t) * Math.sin(m));
        line += `${a ? 'L' : 'M'}${(size.w / 2 + x * rx).toFixed(1)} ${(size.h / 2 + y * ry).toFixed(1)}`;
      }
      paths += `<path d="${line}"/>`;
    }
    rings.innerHTML = paths;
  }
  function drawSkill() {
    const s = SKILLS.find((x) => x.id === chosen);
    for (const d of dots) {
      d.el.classList.toggle('is-on', d.skill.id === chosen);
      d.el.setAttribute('aria-pressed', d.skill.id === chosen);
    }
    $('skill-detail').innerHTML = `<h3>${esc(s.name)}</h3><p>${esc(s.text)}</p>
      ${s.code ? `<pre tabindex="0">${esc(s.code)}</pre><small>Shortened from ${esc(s.from)}</small>` : ''}
      <strong>Used in</strong>
      <div class="sk__uses">${s.used.map((id) => `<button type="button" data-open="${id}">${esc(project(id).name)}</button>`).join('')}</div>`;
    drawGlobe();
  }
  function choose(id) { chosen = id; drawSkill(); }
  window.Portfolio.showSkill = (id) => {
    choose(id);
    $('skills').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  };
  $('skill-groups').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    group = b.textContent;
    [...$('skill-groups').children].forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (group !== 'All') choose(SKILLS.find((s) => s.group === group).id);
    drawGlobe();
  };
  $('skill-globe').onclick = (e) => { const b = e.target.closest('button'); if (b) choose(b.dataset.skill); };
  $('skill-globe').addEventListener('pointerdown', () => { held = true; });
  onDrag($('skill-globe'), (dx, dy) => { vy = dx * .005; vx = -dy * .004; spinY += vy; spinX += vx; drawGlobe(); }, () => { held = false; });

  // The globe turns slowly, stops under the mouse so names are easy to click, and sleeps off screen
  let seen = false, over = false, frame = 0;
  $('skill-globe').onpointerenter = (e) => { over = e.pointerType === 'mouse'; };
  $('skill-globe').onpointerleave = () => { over = false; };
  $('skill-globe').addEventListener('focusin', () => { over = true; });
  $('skill-globe').addEventListener('focusout', () => { over = false; });
  function spin() {
    frame = 0;
    if (!seen || still) return;
    if (!held) {
      const idle = over ? 0 : .0035;
      vy += (idle - vy) * .05; vx *= .93;
      spinY += vy; spinX += vx;
      if (Math.abs(vy) > .0002 || Math.abs(vx) > .0002) drawGlobe();
    }
    frame = requestAnimationFrame(spin);
  }
  const watchGlobe = new IntersectionObserver((list) => { const x = list[list.length - 1]; seen = x.isIntersecting; if (seen && !frame) spin(); });
  watchGlobe.observe($('skill-globe'));
  const sizeGlobe = new ResizeObserver(measure);
  sizeGlobe.observe($('skill-globe'));

  $('skill-others').innerHTML = OTHER_SKILLS.map(([t, items]) => `<div><dt>${esc(t)}</dt><dd>${items.map(esc).join(', ')}</dd></div>`).join('');

  $('skill-detail').addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) showProject(b.dataset.open, b);
  });
  drawSkill();
  measure();
}
