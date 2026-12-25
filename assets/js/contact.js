// The contact form and its 3D envelope. The message is sent by Formspree, as before.
// Topic, name and email are written on the address side, the message on the letter.
{
  const { onDrag, CONTACT } = window.Portfolio;
  const $ = (id) => document.getElementById(id);
  const form = $('contactForm'), scene = $('cf-scene'), turn = $('cf-turn');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  const FRONT = 0, BACK = 180;
  let busy = false;

  // ---------- What is written on the paper ----------
  const STAMPS = { Job: ['bx-briefcase', '#1d4ed8'], Project: ['bx-code-alt', '#6d28d9'], Question: ['bx-message-rounded-dots', '#0e7490'] };
  function write(id, value, blank) {
    $(id).textContent = value || blank;
    $(id).classList.toggle('is-blank', !value);
  }
  function drawText() {
    const { name, email, message } = form.elements;
    write('cf-name', name.value.trim(), 'Your name');
    write('cf-email', email.value.trim(), 'Your email');
    write('cf-sign', name.value.trim(), 'Your name');
    write('cf-message', message.value, 'Your message appears here while you type.');
    // A long message shows its last lines, where the visitor is writing
    const box = $('cf-text');
    box.classList.add('is-short');
    box.classList.toggle('is-short', box.scrollHeight <= box.clientHeight + 2);
  }
  function drawStamp() {
    const topic = form.elements.topic.value, [icon, color] = STAMPS[topic], stamp = $('cf-stamp');
    stamp.style.setProperty('--stamp', color);
    stamp.innerHTML = `<i class='bx ${icon}'></i>${topic}`;
    stamp.classList.remove('is-new');
    void stamp.offsetWidth; // Starts the animation again
    stamp.classList.add('is-new');
  }

  // ---------- Turning ----------
  // The envelope follows the mouse, can be turned by hand, and shows the side that is being filled in
  let yaw = -14, pitch = 4, side = FRONT, mouseX = 0, mouseY = 0, kick = 0, held = false, seen = false, frame = 0, before = 0;
  const near = (angle) => angle + Math.round((yaw - angle) / 360) * 360; // Never turns around twice
  function paint() { turn.style.transform = `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`; }
  function show(next) { side = near(next); if (still) { yaw = side; pitch = 0; paint(); } }
  function loop(now) {
    frame = 0;
    if (!seen || still) return;
    const steps = Math.min(8, Math.max(.2, (now - before) / 16.7)), move = 1 - .915 ** steps; // Same speed on slow devices
    before = now;
    if (!held) {
      const calm = busy ? .3 : 1; // Steady while it is being sent
      yaw += (side + (mouseX * 15 + Math.sin(now / 1700) * 4) * calm + kick - yaw) * move;
      pitch += ((-mouseY * 9 + 3 + Math.cos(now / 2100) * 2) * calm - pitch) * move;
      kick *= .9 ** steps;
      paint();
    }
    frame = requestAnimationFrame(loop);
  }
  // The last entry is the newest: a busy browser can report several at once
  new IntersectionObserver((list) => { seen = list[list.length - 1].isIntersecting; if (seen && !frame) frame = requestAnimationFrame(loop); }).observe(scene);
  $('contact').addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = scene.getBoundingClientRect(), limit = (v) => Math.max(-1, Math.min(1, v));
    mouseX = limit((e.clientX - b.left - b.width / 2) / b.width);
    mouseY = limit((e.clientY - b.top - b.height / 2) / b.height);
  });
  $('contact').addEventListener('pointerleave', () => { mouseX = mouseY = 0; });
  onDrag(scene, (dx, dy) => {
    if (busy) return;
    held = true;
    yaw += dx * .5;
    pitch = Math.max(-35, Math.min(35, pitch - dy * .3));
    paint();
  }, () => { if (held) { held = false; side = Math.round(yaw / 180) * 180; if (still) show(side); } });

  // ---------- Reacting to the form ----------
  function face(name) {
    if (name) show(name === 'message' ? FRONT : BACK);
    scene.classList.toggle('is-writing', name === 'message');
  }
  form.addEventListener('focusin', (e) => {
    if (busy) return;
    face(e.target.name);
  });
  form.addEventListener('focusout', () => scene.classList.remove('is-writing'));
  form.addEventListener('change', (e) => { if (e.target.name === 'topic') { show(BACK); drawStamp(); } });
  form.addEventListener('input', (e) => {
    drawText();
    if (e.target.name !== 'topic') face(e.target.name);
    kick = (kick > 0 ? -1 : 1) * 5; // A small shake for each letter
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
  });

  // ---------- Checking ----------
  const fields = ['name', 'email', 'message'].map((n) => form.elements[n]);
  const EMPTY = { name: 'Please write your name.', email: 'Please write your email, so I can reply.', message: 'Please write a message.' };
  function check(field) {
    const empty = !field.value.trim();
    const text = empty ? EMPTY[field.name] : field.validity.valid ? '' : 'This email does not look right. Example: name@example.com';
    field.setAttribute('aria-invalid', !!text);
    $(`cf-${field.name}-error`).textContent = text;
    return !text;
  }
  form.noValidate = true; // Our own messages. Without JavaScript the browser checks the fields.

  // ---------- Sending ----------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    $('cf-problem').textContent = '';
    const wrong = fields.filter((f) => !check(f));
    if (wrong.length) { kick = 26; wrong[0].focus(); return; }

    busy = true;
    const button = $('cf-send');
    button.disabled = true;
    button.textContent = 'Sending…';
    const sent = fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).then((r) => r.ok, () => false);

    // On a phone the envelope is above the form
    document.activeElement.blur();
    if (scene.getBoundingClientRect().top < 0) scene.scrollIntoView({ block: 'start' });
    show(FRONT);
    await wait(700);
    scene.dataset.state = 'in'; // The letter goes into the envelope
    await wait(850);
    scene.dataset.state = 'closed';
    await wait(700);
    scene.dataset.state = 'sealed';
    await wait(650);
    show(BACK);
    const ok = await sent; // Only a message that has arrived flies away
    await wait(900);

    if (ok) {
      scene.dataset.state = 'posted';
      await wait(700);
      scene.dataset.state = 'gone';
      await wait(1500);
      $('cf-thanks').textContent = `Thank you, ${form.elements.name.value.trim()}. Your message is on its way.`;
      $('cf-reply').textContent = `I will reply to ${form.elements.email.value.trim()}.`;
      form.hidden = true;
      $('cf-done').hidden = false;
      $('cf-thanks').focus({ preventScroll: true });
      form.reset();
    } else {
      show(FRONT);
      scene.dataset.state = 'open';
      $('cf-problem').textContent = `Your message was not sent. Please try again, or write to ${CONTACT.email}.`;
    }
    button.disabled = false;
    button.textContent = 'Send message';
    busy = false;
  });

  $('cf-again').addEventListener('click', () => {
    $('cf-done').hidden = true;
    form.hidden = false;
    scene.dataset.state = 'open';
    drawText();
    drawStamp();
    show(FRONT);
    form.elements.name.focus({ preventScroll: true });
  });

  $('cf-date').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  drawText();
  drawStamp();
  paint();
}
