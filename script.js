{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Audit log: every interaction on the page reports here ---------- */
const entries = [];
function log(text) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  if (entries[0]?.text === text) return;
  entries.unshift({ time, text });
  $('count').textContent = entries.length + (entries.length === 1 ? ' event' : ' events');
  $('log').replaceChildren(...entries.slice(0, 6).map(e => {
    const li = document.createElement('li'), t = document.createElement('time'), s = document.createElement('span');
    t.textContent = e.time; s.textContent = e.text; li.append(t, s);
    return li;
  }));
}
log('Opened the page');
log('Loaded five layers of the stack');
log('Ran the first GraphQL query');

/* ---------- Name: letters widen near the pointer, total width stays put ---------- */
{
  const words = [...$('name').children];
  words.forEach(w => { w.innerHTML = [...w.textContent].map(c => `<i>${c}</i>`).join(''); });
  const stretch = (word, x, power) => {
    const ls = [...word.children], n = ls.length;
    const g = ls.map((_, i) => Math.exp(-(((i + .5) / n - x) ** 2) * 14));
    const mean = g.reduce((a, b) => a + b) / n;
    ls.forEach((l, i) => { l.style.fontVariationSettings = `"wdth" ${Math.max(50, Math.min(150, 100 + (g[i] - mean) * power)).toFixed(1)}`; });
  };
  const rest = () => { stretch(words[0], .1, 65); stretch(words[1], .9, 65); };
  rest();
  let noted = false;
  $('name').addEventListener('pointermove', e => {
    words.forEach(w => { const r = w.getBoundingClientRect(); stretch(w, (e.clientX - r.left) / r.width, 100); });
    if (!noted) { noted = true; log('Stretched the name'); }
  });
  $('name').addEventListener('pointerleave', rest);
}

/* ---------- The 3D stack (bottom layer first) ---------- */
const layers = [
  { name: 'Pipeline', side: 'AWS Glue', c: '#2c0a26', l: '#fff', step: 'the change is logged for audit',
    text: 'AWS Glue jobs process change logs for an audit capability in a regulated banking environment.',
    art: [0,1,2,3,4,5].map(i => `<path d="M18 ${28 + i * 29}h${[120,84,140,100,128,70][i]}" stroke="#ffb59e" stroke-width="9" stroke-linecap="round"/><circle cx="178" cy="${28 + i * 29}" r="7" fill="#ff8f70"/>`).join('') },
  { name: 'Data', side: 'PostgreSQL', c: '#0f8f8c', l: '#fff', step: 'PostgreSQL reads the row',
    text: 'PostgreSQL data layers behind the features I deliver end to end.',
    art: [0,1,2,3,4].map(r => [0,1,2,3].map(c => `<rect x="${14 + c * 44}" y="${14 + r * 35}" width="40" height="31" fill="${r ? (r === 3 ? '#ffb59e' : '#d5f0ee') : '#2c0a26'}"/>`).join('')).join('') },
  { name: 'Services', side: 'Java, Spring Boot', c: '#f2502b', l: '#fff', step: 'Spring Boot runs the logic',
    text: 'Java and Spring Boot services that carry enterprise financial-services workflows.',
    art: `<path d="M55 55h90v90H55z" fill="none" stroke="#2c0a26" stroke-width="7"/>` + [[55,55],[145,55],[55,145],[145,145]].map(([x, y], i) => `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="10" fill="${i === 2 ? '#ffb59e' : '#fff'}"/><circle cx="${x}" cy="${y}" r="13" fill="#2c0a26"/>`).join('') },
  { name: 'API', side: 'GraphQL', c: '#ffffff', l: '#2c0a26', step: 'GraphQL gathers it into one query',
    text: 'GraphQL APIs that bring data from multiple sources into single queries.',
    art: [[30,30],[100,24],[170,30],[30,110],[170,110]].map(([x, y], i) => `<path d="M${x} ${y}L100 160" stroke="#2c0a26" stroke-width="5"/><circle cx="${x}" cy="${y}" r="17" fill="${['#ff8f70','#0f8f8c','#ffb59e','#f2502b','#ff8f70'][i]}"/>`).join('') + '<circle cx="100" cy="158" r="27" fill="#2c0a26"/>' },
  { name: 'Interface', side: 'React, TypeScript', c: '#ff8f70', l: '#2c0a26', step: 'React sends the request',
    text: 'React and TypeScript interfaces, including three applications I helped migrate from Angular.',
    art: `<rect x="16" y="16" width="168" height="168" rx="10" fill="#fff"/><path d="M16 42V26a10 10 0 0 1 10-10h148a10 10 0 0 1 10 10v16z" fill="#2c0a26"/><circle cx="30" cy="29" r="5" fill="#ff8f70"/><circle cx="46" cy="29" r="5" fill="#ffb59e"/><rect x="28" y="54" width="66" height="50" rx="6" fill="#ffb59e"/><rect x="104" y="54" width="68" height="10" rx="5" fill="#2c0a26"/><rect x="104" y="72" width="50" height="8" rx="4" fill="#b5d3e8"/><rect x="104" y="88" width="58" height="8" rx="4" fill="#b5d3e8"/>` +
      [22,38,30,52,44,60].map((h, i) => `<rect x="${28 + i * 16}" y="${172 - h}" width="11" height="${h}" fill="#0f8f8c"/>`).join('') +
      `<rect x="130" y="146" width="42" height="22" rx="11" fill="#ff8f70"/><path d="M152 158l6 26 6-9 11-2z" fill="#2c0a26"/>` },
];
const scene = $('scene'), stage = $('stage');
scene.innerHTML = '<div class="floor"></div>' + layers.map((a, i) =>
  `<div class="slab" data-i="${i}" style="--i:${i};--c:${a.c};--l:${a.l}"><svg viewBox="0 0 200 200">${a.art}</svg><u class="g"></u><u class="f">${a.side}</u></div>`).join('') + '<div class="ball" id="ball"></div>';
const slabs = [...scene.querySelectorAll('.slab')];
$('tabs').innerHTML = layers.map((a, i) => `<button data-i="${i}">${a.name}</button>`).reverse().join('');
let busy = false;
function describe(title, text) {
  const b = document.createElement('b'); b.textContent = title;
  $('layer').replaceChildren(b, text);
}
function pick(i, quiet) {
  if (busy) return;
  slabs.forEach((s, n) => s.classList.toggle('out', n === i));
  [...$('tabs').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  describe(layers[i].side, layers[i].text);
  if (!quiet) log(`Pulled out the ${layers[i].name} layer`);
}
pick(3, true);
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });

let rz = -42, from = null, moved = false;
stage.addEventListener('pointerdown', e => { from = { x: e.clientX, rz }; moved = false; });
addEventListener('pointermove', e => {
  if (!from) return;
  const dx = e.clientX - from.x;
  if (Math.abs(dx) > 5) moved = true;
  /* only two sides of each slab are drawn, so stay in the range that shows them */
  rz = Math.max(-80, Math.min(-10, from.rz - dx * .3));
  scene.style.setProperty('--rz', rz + 'deg');
});
addEventListener('pointerup', () => { if (from && moved) log('Turned the stack'); from = null; });
addEventListener('pointercancel', () => { from = null; });
stage.addEventListener('click', e => { const s = e.target.closest('.slab'); if (s && !moved) pick(+s.dataset.i); });

$('send').addEventListener('click', async () => {
  if (busy) return;
  busy = true;
  log('Sent a request through the stack');
  slabs.forEach(s => s.classList.remove('out'));
  [...$('tabs').children].forEach(b => b.setAttribute('aria-pressed', false));
  const gap = scene.offsetWidth * .27, z = i => `translateZ(${(i - 1.2) * gap}px)`;
  const go = (a, b, ms) => {
    if (!calm) $('ball').animate([{ transform: z(a), opacity: 1 }, { transform: z(b), opacity: 1 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    return wait(ms); /* a timer, so a hidden tab cannot stall it */
  };
  for (let i = 4; i >= 0; i--) {
    slabs[i].classList.add('hit');
    describe(layers[i].side, 'Now ' + layers[i].step + '.');
    await go(i, i, 620);
    slabs[i].classList.remove('hit');
    if (i) await go(i, i - 1, 260);
  }
  await go(0, 4, 700);
  $('ball').getAnimations().forEach(a => a.cancel());
  busy = false;
  pick(4, true);
  describe('Response received', 'That is the full stack I work across. Pick any layer to read what I do there.');
});

/* ---------- Angular to React wipe ---------- */
$('graph').innerHTML = [35, 52, 44, 66, 58, 80, 72, 94].map(h => `<i style="height:${h}%"></i>`).join('');
$('cells').innerHTML = Array.from({ length: 54 }, (_, i) => `<i style="--w:${40 + (i * 37) % 55}%"></i>`).join('');
$('wiper').addEventListener('input', e => $('wipe').style.setProperty('--x', e.target.value + '%'));
$('wiper').addEventListener('change', e => log(`Migrated the screen ${100 - e.target.value}% to React`));

/* ---------- GraphQL explorer ---------- */
const fields = {
  role: ['Role', 'role', 'Software Developer 1'],
  company: ['Company', 'company', 'JPMorgan Chase & Co.'],
  location: ['Location', 'location', { city: 'Bengaluru', openTo: 'Dubai, early 2027' }],
  education: ['Education', 'education', { degree: 'B.Tech, Computer Science and Engineering', cgpa: 9.5 }],
  project: ['Project', 'project', { name: 'IEEE Event Registration Platform', participants: '1,500+' }],
  awards: ['Awards', 'awards', [{ event: 'TechTrek Hackathon', place: 'Winner' }, { event: 'Aaruush UI/UX Designathon', place: 'Runner-up' }, { event: 'OSSOME Hacks', place: 'Third place' }]],
};
const chosen = new Set(['role', 'location', 'project']);
$('picks').innerHTML = Object.entries(fields).map(([k, f]) => `<button data-k="${k}">${f[0]}</button>`).join('');
function ask() {
  const keys = Object.keys(fields).filter(k => chosen.has(k));
  [...$('picks').children].forEach(b => b.setAttribute('aria-pressed', chosen.has(b.dataset.k)));
  const sub = v => { const o = Array.isArray(v) ? v[0] : v; return typeof o === 'object' ? ` {\n${Object.keys(o).map(k => '      ' + k).join('\n')}\n    }` : ''; };
  $('query').textContent = `query {\n  engineer {\n    name\n${keys.map(k => `    ${k}${sub(fields[k][2])}\n`).join('')}  }\n}`;
  $('reply').textContent = JSON.stringify({ data: { engineer: { name: 'Sampurna Sahoo', ...Object.fromEntries(keys.map(k => [k, fields[k][2]])) } } }, null, 2);
}
ask();
$('picks').addEventListener('click', e => {
  const k = e.target.dataset.k; if (!k) return;
  const add = !chosen.has(k);
  add ? chosen.add(k) : chosen.delete(k);
  ask(); log(`${add ? 'Added' : 'Removed'} ${k} ${add ? 'to' : 'from'} the query`);
});

/* ---------- 1,500 dots ---------- */
{
  const cv = $('dots'), cx = cv.getContext('2d'), N = 1500;
  let dots = [], W = 0, H = 0, r = 2, raf = 0, seen = false, noted = false;
  const mouse = { x: -999, y: -999 };
  const colours = ['#8fd0ff', '#8fd0ff', '#ffb59e', '#ff8f70', '#ffffff'];
  function build() {
    W = cv.clientWidth; H = cv.clientHeight;
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true });
    let size = H; o.font = `900 ${size}px Anybody, "Arial Black", sans-serif`;
    size *= Math.min(1.05, W * .97 / o.measureText('1,500+').width);
    o.font = `900 ${size}px Anybody, "Arial Black", sans-serif`;
    o.textAlign = 'center'; o.textBaseline = 'alphabetic';
    o.fillText('1,500+', W / 2, H / 2 + size * .35);
    const px = o.getImageData(0, 0, W, H).data;
    let pts = [], step = 16;
    for (; step > 1.5 && pts.length < N; step *= .97) {
      pts = [];
      for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step)
        if (px[((y | 0) * W + (x | 0)) * 4 + 3] > 128) pts.push([x, y]);
    }
    r = Math.max(1, step * .38);
    dots = Array.from({ length: Math.min(N, pts.length) }, (_, i) => {
      const [x, y] = pts[Math.floor(i * pts.length / Math.min(N, pts.length))];
      return { x, y, tx: x, ty: y, vx: 0, vy: 0, c: colours[(i * 7919) % 5] };
    });
    draw();
  }
  function draw() {
    cx.clearRect(0, 0, W, H);
    for (const c of new Set(colours)) {
      cx.fillStyle = c; cx.beginPath();
      for (const p of dots) if (p.c === c) { cx.moveTo(p.x + r, p.y); cx.arc(p.x, p.y, r, 0, 7); }
      cx.fill();
    }
  }
  function tick() {
    raf = 0; let live = false;
    const reach = Math.max(46, W * .075);
    for (const p of dots) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, q = Math.hypot(dx, dy) || 1;
      if (q < reach) { const f = (1 - q / reach) * 3.2; p.vx += dx / q * f; p.vy += dy / q * f; }
      p.vx = (p.vx + (p.tx - p.x) * .022) * .88; p.vy = (p.vy + (p.ty - p.y) * .022) * .88;
      p.x += p.vx; p.y += p.vy;
      if (Math.abs(p.vx) + Math.abs(p.vy) > .02) live = true;
    }
    draw();
    if (live && seen) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  const move = e => {
    if (calm) return;
    const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; wake();
    if (!noted) { noted = true; log('Walked through the crowd'); }
  };
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerdown', move);
  for (const t of ['pointerleave', 'pointercancel']) cv.addEventListener(t, () => { mouse.x = mouse.y = -999; wake(); });
  $('burst').addEventListener('click', () => {
    log('Scattered 1,500 participants');
    if (calm) return;
    for (const p of dots) { const a = Math.random() * 6.3, v = 8 + Math.random() * 34; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; }
    wake();
  });
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
  watch.observe(cv);
  const sizer = new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) build(); });
  sizer.observe(cv);
  document.fonts?.load('900 100px Anybody', '1,500+').then(build, () => {});
}

/* ---------- Skills and where they were used ---------- */
const uses = {
  feat: ['JPMorgan Chase', 'Features delivered across frontend, backend and data'],
  move: ['JPMorgan Chase', 'Three applications migrated from Angular to React'],
  audit: ['JPMorgan Chase', 'Audit capability for change logs'],
  graph: ['JPMorgan Chase', 'GraphQL APIs over multiple data sources'],
  fix: ['JPMorgan Chase', 'Security fixes, production defects and unit tests'],
  ai: ['JPMorgan Chase', 'Jira MCP integration and AI-assisted engineering'],
  feel: ['FeelPixel', 'Interface design internship'],
  ieee: ['IEEE, SRM', 'Event registration platform for 1,500+ participants'],
};
const skills = {
  'Frontend': { 'React.js': 'feat move audit ieee', 'TypeScript': 'feat move', 'Angular': 'move', 'Reusable components': 'move', 'JavaScript (ES6+)': '', 'HTML5': '', 'CSS3': '', 'Tailwind CSS': '', 'Responsive design': '' },
  'Backend and APIs': { 'Java': 'feat audit', 'Spring Boot': 'feat', 'GraphQL': 'graph', 'API integration': 'graph', 'REST APIs': '' },
  'Cloud and data': { 'PostgreSQL': 'feat', 'AWS Glue': 'audit', 'SQL': 'ieee', 'Amazon Aurora PostgreSQL': '', 'Amazon S3': '', 'AWS Lambda': '', 'AWS IAM': '' },
  'Engineering': { 'Git': '', 'CI/CD': '', 'Full-stack features': 'feat audit', 'Unit testing': 'fix', 'Production troubleshooting': 'fix', 'Security remediation': 'fix', 'Database optimisation': '', 'System design fundamentals': '' },
  'AI and MCP': { 'Jira MCP integrations': 'ai', 'AI-assisted debugging': 'ai', 'Code generation and refactoring': 'ai', 'Test development': 'ai', 'AI-enabled workflow automation': '' },
  'UI/UX': { 'Design systems': 'feel', 'Wireframing': 'feel', 'Prototyping': 'feel', 'User-centred design': 'feel' },
};
const where = Object.assign({}, ...Object.values(skills));
$('groups').innerHTML = Object.entries(skills).map(([g, list]) => `<section><h3>${g}</h3><div>${Object.entries(list).map(([s, u]) =>
  u ? `<button class="chip" data-s="${s}">${s}</button>` : `<span class="chip">${s}</span>`).join('')}</div></section>`).join('');
function prove(s) {
  document.querySelectorAll('button.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s));
  $('proof').innerHTML = `<h3>${s}</h3><ol>${where[s].split(' ').map(k => `<li><b>${uses[k][0]}</b>${uses[k][1]}</li>`).join('')}</ol>`;
}
prove('React.js');
$('groups').addEventListener('click', e => { const s = e.target.dataset.s; if (s) { prove(s); log(`Traced ${s}`); } });

/* ---------- Contact and navigation ---------- */
$('copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('sampurnaofficial2012@gmail.com'); b.textContent = 'Copied'; log('Copied the email address'); }
  catch { b.textContent = 'Select the address above'; }
  setTimeout(() => { b.textContent = 'Copy email'; }, 2000);
});
const links = [...document.querySelectorAll('.nav nav a')];
const visited = new Set();
const spy = new IntersectionObserver(es => es.forEach(e => {
  links.find(a => a.hash === '#' + e.target.id)?.classList.toggle('on', e.isIntersecting);
  if (e.isIntersecting && !visited.has(e.target.id)) { visited.add(e.target.id); log(`Reached the ${e.target.id} section`); }
}), { rootMargin: '-45% 0px -54% 0px' });
links.forEach(a => spy.observe(document.querySelector(a.hash)));
}
