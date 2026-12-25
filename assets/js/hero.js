// The hero in 3D: the same blocks play five steps of the work, one after the other.
// Clean the data -> find groups -> make a chart -> run an AI model -> give an answer
{
  const $ = (id) => document.getElementById(id);
  const hero = $('home'), canvas = $('scene'), stage = $('stage');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { onDrag } = window.Portfolio;

  // Without WebGL or without internet, the normal photo stays visible.
  let renderer = null;
  try {
    if (window.THREE) renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { renderer = null; }

  if (renderer) {
    const COUNT = 900, VX = -.95, FLOOR = -1.95;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
    const world = new THREE.Group();
    scene.add(world);
    const sky = new THREE.HemisphereLight(0xffffff, 0x1e293b, 2.2);
    scene.add(sky);
    const sun = new THREE.DirectionalLight(0xffffff, 2.3);
    sun.position.set(-4, 6, 8);
    scene.add(sun);

    const rgb = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
    // The colours of the site, for dark and light mode. The arrays are filled again when the mode changes.
    const PALETTES = {
      dark: { white: 0xf1f5f9, blue: 0x4f97f8, hot: 0x22d3ee, dim: 0x1d3767, violet: 0xa78bfa, wire: 0x7db4ff, arch: 0x5b9cf9, ground: 0x1e293b, text: '#f1f5f9', soft: '#a9b8cc', mark: '#22d3ee' },
      light: { white: 0x0b1b33, blue: 0x3b82f6, hot: 0x06b6d4, dim: 0xbdd0f2, violet: 0x8b5cf6, wire: 0x2563eb, arch: 0x5b9cf9, ground: 0x94a3b8, text: '#0b1b33', soft: '#5b6b80', mark: '#0e7490' },
    };
    let look = PALETTES.dark;
    const WHITE = [0, 0, 0], BLUE = [0, 0, 0], HOT = [0, 0, 0], DIM = [0, 0, 0], VIOLET = [0, 0, 0];

    const clamp = (v) => Math.min(1, Math.max(0, v));
    const ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    let seed = 11; // Same "random" numbers on every visit
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const mix = Array.from({ length: COUNT }, rnd), mix2 = Array.from({ length: COUNT }, rnd);
    const bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

    // ---------- Portrait ----------
    const person = new THREE.Group();
    person.position.set(2.1, FLOOR, .95);
    person.scale.setScalar(.74);
    world.add(person);
    const W = 2.7, H = W * 541 / 461;
    const arch = new THREE.Shape();
    arch.moveTo(-W / 2, 0); arch.lineTo(W / 2, 0); arch.lineTo(W / 2, 1.75);
    arch.absarc(0, 1.75, W / 2, 0, Math.PI, false);
    arch.lineTo(-W / 2, 0);
    const panel = new THREE.Mesh(
      new THREE.ExtrudeGeometry(arch, { depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .05, bevelSegments: 3, curveSegments: 40 }),
      new THREE.MeshStandardMaterial({ color: 0x5b9cf9, roughness: .8 }));
    panel.position.z = -.2;
    person.add(panel);
    const image = new Image();
    image.onload = () => {
      const map = new THREE.Texture(image);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      map.needsUpdate = true;
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: .35 }));
      photo.position.set(0, H / 2, .12);
      person.add(photo);
      hero.classList.add('is-live');
      draw(performance.now());
    };
    image.src = window.PHOTO || 'assets/img/abdullah-cutout.webp';

    // ---------- Blocks ----------
    const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .6 }), COUNT);
    blocks.frustumCulled = false;
    world.add(blocks);

    // One block now: position, size, turn and colour. Every step writes into it.
    const o = { x: 0, y: 0, z: 0, w: 0, h: 0, d: 0, turn: 0, c: WHITE, c2: WHITE, m: 0 };
    const set = (x, y, z, w, h, d, c, c2 = c, m = 0, turn = 0) => {
      o.x = x; o.y = y; o.z = z; o.w = w; o.h = h; o.d = d; o.c = c; o.c2 = c2; o.m = m; o.turn = turn;
    };
    const none = (i) => set(VX + (mix[i] - .5) * 4, mix2[i] * 3 - 1.5, -.6, .001, .001, .001, DIM);

    // 1. A table. A light reads it row by row and puts the wrong cells back in order.
    const COLS = 13, ROWS = 21;
    function table(i, t) {
      const c = t % 7;
      if (i < COLS * ROWS) {
        const col = i % COLS, row = Math.floor(i / COLS), head = row === 0;
        const x0 = VX - 2.25 + col * .325, y = 2.2 - row * .19;
        const w = head ? .27 : .09 + mix[i] * .18;
        const scan = c / 5 * (ROWS + 2), wrong = !head && mix2[i] > .86;
        const bad = wrong ? clamp((row - scan) / 1.2) * clamp(c / .7) : 0;
        const light = head ? 0 : clamp(1 - Math.abs(row - scan) / 1.1);
        set(x0 + w / 2 + bad * (mix[i] - .5) * .3, y + bad * (mix[i] - .5) * .16, light * .22 + bad * (.35 + mix[i] * .4), w, .11, .07 + light * .05,
          bad > .02 ? HOT : head ? WHITE : col === 0 ? VIOLET : BLUE, WHITE, light, bad * (mix[i] * 2 - 1) * 1.2);
        return;
      }
      if (i < COLS * ROWS + 110) { // New rows flying in
        const u = (t * .16 + mix[i]) % 1, col = i % COLS;
        set(lerp(VX - 2.6 + mix2[i] * 5, VX - 2.1 + col * .325, ease(u)), lerp(3.4 + mix2[i], 2.2, u * u), lerp(-3, 0, u), .1, .08, .08, BLUE, DIM, 1 - u, u * 5);
        const s = Math.sin(u * Math.PI);
        o.w *= s; o.h *= s; o.d *= s;
        return;
      }
      none(i);
    }

    // 2. Points without order find their groups, as in K-Means.
    const CENTRE = [[VX - 1.45, 1.15, .2], [VX + 1.05, 1.5, -.5], [VX - .15, -.95, .3]], TONE = [BLUE, VIOLET, HOT];
    const points = Array.from({ length: 620 }, (_, i) => {
      const g = i % 3, a = rnd() * 6.283, s = [.95, .75, .85][g];
      const near = [bell() * s, bell() * s, bell() * s], loose = [(rnd() - .5) * 4.5, (rnd() - .5) * 3.9 + .25, (rnd() - .5) * 2.4];
      return { g, a, near, loose };
    });
    function groups(i, t) {
      if (i >= points.length) return none(i);
      const p = points[i], c = t % 8, k = ease((c - 1 - mix[i] * .8) / 1.6) * (1 - ease((c - 7) / 1));
      const m = CENTRE[p.g], float = Math.sin(t * .9 + p.a) * .05;
      if (i < 3) return set(m[0], m[1], m[2], .34 * k + .001, .34 * k + .001, .34 * k + .001, WHITE, WHITE, 0, t);
      const s = .07 + mix[i] * .06;
      set(lerp(VX + p.loose[0], m[0] + p.near[0], k), lerp(p.loose[1], m[1] + p.near[1], k) + float, lerp(p.loose[2], m[2] + p.near[2], k), s, s, s, DIM, TONE[p.g], .15 + k * .85, p.a);
    }

    // 3. A bar chart with a line. Real numbers: customers who left, by full years with the company.
    const LEFT = [48.28, 29.51, 22.03, 19.52, 15, 8.3, 1.66], UNIT = .058; // Height of one percent
    const barX = (b) => VX - 2.1 + b * .55;
    const bars = [];
    LEFT.forEach((v, b) => { for (let l = 0; l < Math.max(1, Math.round(v / 2)); l++) for (let k = 0; k < 4; k++) bars.push([b, l, k]); });
    function chart(i, t) {
      const c = t % 9, out = 1 - ease((c - 8.3) / .7);
      if (i < bars.length) {
        const [b, l, k] = bars[i], grow = ease((c - b * .16 - l * .045) / .5) * out;
        const y = FLOOR + .5 + l * UNIT * 2 + UNIT;
        set(barX(b) + (k % 2 ? .1 : -.1), y + (1 - grow) * 1.6, (k > 1 ? .1 : -.1), .185 * grow + .001, .1 * grow + .001, .185 * grow + .001, BLUE, WHITE, l % 2 ? .25 : 0);
        return;
      }
      const j = i - bars.length;
      if (j < 150) { // The line over the bars, with a bright head
        const u = j / 149 * (LEFT.length - 1), b = Math.min(LEFT.length - 2, Math.floor(u)), v = lerp(LEFT[b], LEFT[b + 1], u - b);
        const shown = (c - 2) / 2 * 150, on = clamp((shown - j) / 3) * out, head = clamp(1 - Math.abs(((t * 45) % 190) - j) / 9) * clamp((c - 4) / .4);
        const s = (.05 + head * .1) * on + .001;
        return set(barX(0) + u * .55, FLOOR + .5 + v * UNIT + .72, .05, s, s, s, HOT, WHITE, head);
      }
      if (j < 190) return set(VX - 2.4 + (j - 150) * .1, FLOOR + .46, 0, .085, .025, .5, WHITE);
      none(i);
    }

    // 4. A neural network. A signal runs from the input on the left to one answer on the right.
    const LAYERS = [6, 9, 9, 7, 3], NODES = [], LINKS = [];
    LAYERS.forEach((n, l) => {
      const last = l === LAYERS.length - 1;
      for (let k = 0; k < n; k++) NODES.push({ l, k, x: VX - 2.2 + l * 1.06, y: .55 + ((n - 1) / 2 - k) * (last ? .7 : .44) + (last ? .75 : 0), z: Math.sin(k * 2.1 + l) * .4 });
    });
    for (const a of NODES) for (const b of NODES) if (b.l === a.l + 1) LINKS.push([a, b]);
    function network(i, t) {
      const w = (t * 1.25) % 6 - .4; // Where the signal is now, in layers
      if (i < NODES.length) {
        const n = NODES[i], lit = clamp(1 - Math.abs(w - n.l) / .4), win = n.l === 4 && n.k === 1;
        const s = win ? .26 + (w > 4 ? .16 : 0) * clamp(6 - w) : .2 + lit * .09;
        return set(n.x, n.y, n.z, s, s, s, win ? HOT : n.l === 4 ? DIM : BLUE, WHITE, lit, t * .5 + n.k);
      }
      const j = i - NODES.length, [a, b] = LINKS[j % LINKS.length], quiet = j % 4 === 0;
      const u = quiet ? (t * .22 + mix[i]) % 1 : w - a.l + (mix[i] - .5) * .5;
      if (u <= 0 || u >= 1) return set(a.x, a.y, a.z, .001, .001, .001, DIM);
      const s = quiet ? .03 : .07 * Math.sin(u * Math.PI) + .015;
      set(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u), s, s, s, quiet ? BLUE : HOT);
    }

    // 5. The answer. Each square is 1 of 100 customers, the bright ones left. Real numbers again.
    const RATES = [43, 11, 3], boxX = (k) => VX - 1.7 + k * 1.48;
    function result(i, t) {
      if (i >= 300) return none(i);
      const k = Math.floor(i / 100), n = i % 100, col = n % 10, row = Math.floor(n / 10), c = t % 9;
      const on = n < RATES[k] ? ease((c - .7 - k * .5 - n * .03) / .4) * (1 - ease((c - 8.3) / .7)) : 0;
      const beat = on * Math.max(0, Math.sin(t * 2.2 - (col + row) * .5)) * .07;
      set(boxX(k) - .61 + col * .136, 1.62 - row * .136, on * .14 + beat, .113, .113, .08 + on * .16, DIM, HOT, on);
    }

    const steps = [table, groups, chart, network, result];
    const words = [
      'A table is read row by row, and wrong values are put right.',
      'Similar customers find each other. This is how K-Means works.',
      'Real result: the longer customers stay, the fewer of them leave.',
      'A signal runs through a neural network until one answer wins.',
      'Real result from Ask Your Data. One block is one customer in 100.',
    ];

    // ---------- Lines of the network ----------
    const wires = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(LINKS.flat().map((n) => new THREE.Vector3(n.x, n.y, n.z))),
      new THREE.LineBasicMaterial({ color: 0x7db4ff, transparent: true, opacity: 0 }));
    world.add(wires);

    // ---------- Text in the scene ----------
    const SCALE = 200, BW = 5.4, BH = 5; // Pixels for one unit, and the size of a text board
    function makeBoard(paint) {
      const c = document.createElement('canvas');
      c.width = BW * SCALE; c.height = BH * SCALE;
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false }));
      mesh.position.set(VX, .25, .02);
      world.add(mesh);
      const text = (s, x, y, size, color, align = 'center', bold = 600) => {
        const g = c.getContext('2d');
        g.font = `${bold} ${size * SCALE}px Poppins, sans-serif`;
        g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
        g.fillText(s, (x - VX + BW / 2) * SCALE, (BH / 2 + .25 - y) * SCALE);
      };
      const redraw = () => { c.getContext('2d').clearRect(0, 0, c.width, c.height); paint(text); map.needsUpdate = true; };
      redraw();
      return { mesh, redraw };
    }
    const boards = {
      2: makeBoard((text) => {
        text('Customers who left, in percent', VX - 1.15, 2.3, .2, look.text, 'left');
        LEFT.forEach((v, b) => {
          text(String(Math.round(v)), barX(b), FLOOR + .5 + v * UNIT + .19, .18, look.text);
          text(String(b), barX(b), FLOOR + .27, .18, look.soft, 'center', 400);
        });
        text('Years with the company', VX - 2.3, FLOOR + .02, .16, look.soft, 'left', 400);
      }),
      4: makeBoard((text) => {
        text('Which customers leave most often?', VX - 2.3, 2.3, .21, look.text, 'left');
        ['Month to month', 'One year', 'Two years'].forEach((s, k) => {
          text(RATES[k] + '%', boxX(k), .1, .36, k ? look.text : look.mark);
          text(s, boxX(k), -.19, .155, look.soft, 'center', 400);
        });
        text('Customers on monthly', VX - 2.3, -.85, .23, look.text, 'left');
        text('contracts: 43 of 100', VX - 2.3, -1.17, .23, look.text, 'left');
        text('have left.', VX - 2.3, -1.49, .23, look.text, 'left');
      }),
    };
    function setLook() {
      look = PALETTES[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'];
      [[WHITE, look.white], [BLUE, look.blue], [HOT, look.hot], [DIM, look.dim], [VIOLET, look.violet]].forEach(([list, hex]) => rgb(hex).forEach((v, i) => { list[i] = v; }));
      sky.groundColor.setHex(look.ground);
      wires.material.color.setHex(look.wire);
      Object.values(boards).forEach((b) => b.redraw());
    }
    setLook();
    new MutationObserver(() => { setLook(); if (still) draw(0); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (document.fonts) Promise.all(['600 40px Poppins', '400 40px Poppins'].map((f) => document.fonts.load(f))).then(() => { setLook(); if (still) draw(0); });

    // ---------- Steps ----------
    const SIZE = 10, from = new Float32Array(COUNT * SIZE), state = new Float32Array(COUNT * SIZE);
    const TIME = 1100, DELAY = 600, tabs = [...$('hero-steps').children];
    let step = 0, start = performance.now() - TIME - DELAY;
    function setStep(i) {
      if (i === step) return;
      from.set(state);
      step = i;
      start = performance.now();
      tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      $('hero-hint').textContent = words[i];
      if (still) draw(0);
    }
    $('hero-hint').textContent = words[0];

    // Plays once by itself and stops for good when someone chooses a step.
    let tour = still ? 0 : setInterval(() => {
      if (!seen) return;
      if (step === steps.length - 1) stopTour(); else setStep(step + 1);
    }, 6500);
    const stopTour = () => { clearInterval(tour); tour = 0; };
    $('hero-steps').onclick = (e) => {
      const i = tabs.indexOf(e.target.closest('button'));
      if (i >= 0) { stopTour(); setStep(i); }
    };

    // ---------- Mouse, drag, scroll ----------
    const LIMIT = .95; // The face and the text stay readable
    let yaw = 0, spin = 0, lookX = 0, lookY = 0, dragging = false;
    const mouse = new THREE.Vector2(9, 9), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
    hero.addEventListener('pointermove', (e) => {
      const box = canvas.getBoundingClientRect();
      mouse.set((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2);
    });
    hero.addEventListener('pointerleave', () => mouse.set(9, 9));
    stage.addEventListener('pointerdown', () => { dragging = true; });
    onDrag(stage, (dx) => {
      spin = dx * .006;
      yaw = Math.max(-LIMIT, Math.min(LIMIT, yaw + spin));
      if (still) draw(0);
    }, () => { dragging = false; });

    let stageTop = 0, stageHeight = 1;
    // Put the 3D centre in the middle of the stage, wherever the layout places it
    function fit() {
      const w = hero.clientWidth, h = hero.clientHeight, s = stage.getBoundingClientRect(), box = hero.getBoundingClientRect();
      if (!w || !h) return;
      stageTop = s.top + scrollY; stageHeight = s.height;
      const top = w > 900 ? 72 : 0, foot = 112; // Header and buttons
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const cx = s.left - box.left + s.width / 2, cy = s.top - box.top + top + (s.height - top - foot) / 2;
      const room = Math.min((s.height - top - foot) / 5.3, s.width / 7.1);
      camera.position.set(0, .3, h / room / (2 * Math.tan(camera.fov * Math.PI / 360)));
      camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h);
      draw(performance.now());
    }

    // ---------- Drawing ----------
    const matrix = new THREE.Matrix4(), place = new THREE.Vector3(), size = new THREE.Vector3(), rot = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), color = new THREE.Color();

    function draw(now) {
      const age = still ? 1e6 : Math.max(0, now - start), t = still ? 5.4 : age / 1000, moving = age < TIME + DELAY;
      const away = still ? 0 : clamp((scrollY - stageTop) / stageHeight); // Starts when the stage leaves the top

      if (!dragging) { spin *= .93; yaw = Math.max(-LIMIT, Math.min(LIMIT, yaw + spin)) * .985; } // Swings back to the front
      const inside = Math.abs(mouse.x) < 2 && !still;
      lookX += ((inside ? mouse.x * .13 : 0) - lookX) * .06;
      lookY += ((inside ? -mouse.y * .06 : 0) - lookY) * .06;
      world.rotation.set(lookY + away * .3, yaw + lookX + (still ? 0 : Math.sin(now / 2900) * .09), 0);
      world.updateMatrixWorld();

      let pushing = false;
      if (inside) {
        ray.setFromCamera(mouse, camera);
        pushing = !!ray.ray.intersectPlane(plane, hit);
        if (pushing) world.worldToLocal(hit);
      }

      const s = state;
      for (let i = 0; i < COUNT; i++) {
        const k = i * SIZE;
        steps[step](i, t);
        s[k] = o.x; s[k + 1] = o.y; s[k + 2] = o.z; s[k + 3] = o.w; s[k + 4] = o.h; s[k + 5] = o.d; s[k + 6] = o.turn;
        for (let j = 0; j < 3; j++) s[k + 7 + j] = lerp(o.c[j], o.c2[j], o.m);
        if (moving) {
          const m = ease((age - mix[i] * DELAY) / TIME), bow = Math.sin(m * Math.PI);
          for (let j = 0; j < SIZE; j++) s[k + j] = lerp(from[k + j], s[k + j], m);
          s[k + 2] += bow * (mix2[i] - .7) * 1.6;
          s[k + 1] += bow * (mix[i] - .5) * .8;
        }
        blocks.setColorAt(i, color.setRGB(s[k + 7], s[k + 8], s[k + 9]));
        let x = s[k], y = s[k + 1], z = s[k + 2];
        if (pushing) {
          const dx = x - hit.x, dy = y - hit.y, d = Math.hypot(dx, dy);
          if (d < .9) { const f = (1 - d / .9) * .3; x += dx / (d + .01) * f; y += dy / (d + .01) * f; z += f; }
        }
        const open = 1 + away * (.4 + mix[i] * 1.3); // Scrolling down pulls the shape apart
        place.set(x * open, y * open, z * open + away * mix2[i] * 2);
        rot.setFromAxisAngle(up, s[k + 6]);
        size.set(s[k + 3], s[k + 4], s[k + 5]);
        blocks.setMatrixAt(i, matrix.compose(place, rot, size));
      }
      blocks.instanceMatrix.needsUpdate = true;
      blocks.instanceColor.needsUpdate = true;

      const show = clamp((age - 900) / 600) * (1 - clamp(away * 2.5));
      wires.material.opacity = step === 3 ? show * .3 : 0;
      wires.visible = wires.material.opacity > .01;
      for (const n in boards) {
        const m = boards[n].mesh;
        m.material.opacity = +n === step ? show : 0;
        m.visible = m.material.opacity > .01;
      }
      renderer.render(scene, camera);
    }

    let seen = true, frame = 0;
    function loop(now) {
      frame = 0;
      if (!seen || still) return;
      draw(now);
      frame = requestAnimationFrame(loop);
    }
    const watchHero = new IntersectionObserver((list) => { const x = list[list.length - 1]; seen = x.isIntersecting; if (seen && !frame) frame = requestAnimationFrame(loop); });
    watchHero.observe(hero);
    const sizeHero = new ResizeObserver(fit);
    sizeHero.observe(hero);
    sizeHero.observe(stage);
    fit();
  }
}
