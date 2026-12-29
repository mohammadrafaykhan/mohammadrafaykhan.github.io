{
const EMAIL = 'mohammadrafaykhan7@gmail.com'; // also appears in the contact section of index.html
const $ = id => document.getElementById(id);

// Hero: compare the photo with the model's heatmap
const boards = {
  bent: ['Rejected: score 24.7, limit 14.8', 'one sensor bent out of place'],
  missing: ['Rejected: score 18.5, limit 14.8', 'two parts missing'],
  scratch: ['Rejected: score 19.8, limit 14.8', 'a scratch near the lower sensor'],
};
const stage = document.querySelector('.stage');
$('slide').addEventListener('input', e => stage.style.setProperty('--x', e.target.value + '%'));
const picks = document.querySelectorAll('.picks button');
picks.forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.k, [score, what] = boards[k];
  picks.forEach(p => p.setAttribute('aria-pressed', p === b));
  $('photo').src = `assets/${k}-photo.webp`;
  $('heat').src = `assets/${k}-heat.webp`;
  $('photo').alt = `Circuit board with ${what}`;
  $('heat').alt = `The same board with the model’s heatmap over the defect`;
  $('score').textContent = score;
}));

// Enquiry links open an email with the subject filled in
document.querySelectorAll('#ways a').forEach(a => {
  a.href = `mailto:${EMAIL}?subject=${encodeURIComponent(a.dataset.s)}`;
});
$('copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select the address to copy'; }
  setTimeout(() => { b.textContent = 'Copy email'; }, 2500);
});

// Work files: switch layers, or open the whole project
const view = $('view');
document.querySelectorAll('.file').forEach(f => {
  const layers = f.querySelectorAll('.layer'), tabs = f.querySelectorAll('.layers button');
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-pressed', t === b));
    layers.forEach((l, j) => { l.hidden = i !== j; });
  }));
  f.querySelector('.open').addEventListener('click', () => {
    const intro = document.createElement('div');
    intro.className = 'intro';
    intro.append(...f.querySelector('.more').cloneNode(true).childNodes);
    const logos = f.querySelector('.logos').cloneNode(true), stack = intro.querySelector('.stack');
    if (stack) stack.replaceWith(logos); else intro.append(logos);
    const blocks = [...layers].map(l => {
      const d = document.createElement('div');
      d.className = 'block';
      d.append(...l.cloneNode(true).childNodes);
      d.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
      return d;
    });
    $('view-t').textContent = f.dataset.title;
    $('view-b').replaceChildren(intro, ...blocks);
    view.showModal();
    $('view-b').scrollTop = 0;
  });
});
$('close').addEventListener('click', () => view.close());
view.addEventListener('click', e => { if (e.target === view) view.close(); });

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Rotating list of services
const services = ['Device provisioning', 'Edge ML', 'Visual inspection', 'Telemetry and alerting', 'Azure architecture'];
let at = 0;
if (!calm) setInterval(() => {
  $('spin').classList.add('out');
  setTimeout(() => { at = (at + 1) % services.length; $('spin').textContent = services[at]; $('spin').classList.remove('out'); }, 260);
}, 2800);

// Scroll progress, and the About text lighting up word by word
const lit = $('lit');
const words = lit.textContent.trim().split(/\s+/).map(w => { const s = document.createElement('span'); s.textContent = w + ' '; return s; });
lit.replaceChildren(...words);
const onScroll = () => {
  const d = document.documentElement;
  d.style.setProperty('--p', scrollY / Math.max(1, d.scrollHeight - innerHeight));
  const r = lit.getBoundingClientRect();
  const done = calm ? 1 : (innerHeight * .92 - r.top) / (innerHeight * .45);
  words.forEach((w, i) => w.classList.toggle('on', i / words.length < done));
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Dot-matrix headline: dots move away from the pointer
const cv = $('dots'), cx = cv.getContext('2d');
let dots = [], mouse = null, frame = 0;
function layout() {
  const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2);
  cv.width = w * r; cv.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0);
  const cols = 150, step = w / cols, rows = Math.floor(h / step);
  const o = document.createElement('canvas'); o.width = cols; o.height = rows;
  const c = o.getContext('2d', { willReadFrequently: true });
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
  let size = rows * 1.25;
  const font = () => { c.font = `800 ${size}px Inter, Arial, sans-serif`; };
  font(); size *= Math.min(1, (cols - 4) / c.measureText('EDGE TO CLOUD').width); font();
  c.fillText('EDGE TO CLOUD', cols / 2, rows / 2 + size * .04);
  const px = c.getImageData(0, 0, cols, rows).data;
  dots = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++)
    if (px[(y * cols + x) * 4 + 3] > 120) dots.push({ hx: (x + .5) * step, hy: (y + .5) * step, x: (x + .5) * step, y: (y + .5) * step, r: step * .38, c: (x * 7 + y * 13) % 11 === 0 ? 1 : 0 });
  draw();
}
function draw() {
  frame = 0;
  const css = getComputedStyle(document.documentElement), tint = [css.getPropertyValue('--dot'), css.getPropertyValue('--dot2')];
  let moving = false;
  cx.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
  for (const d of dots) {
    let tx = d.hx, ty = d.hy;
    if (mouse) {
      const dx = d.hx - mouse.x, dy = d.hy - mouse.y, q = Math.hypot(dx, dy) || 1;
      if (q < 70) { const k = (70 - q) * .5 / q; tx += dx * k; ty += dy * k; }
    }
    d.x += (tx - d.x) * .18; d.y += (ty - d.y) * .18;
    if (Math.abs(tx - d.x) + Math.abs(ty - d.y) > .1) moving = true;
    cx.fillStyle = tint[d.c]; cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 6.3); cx.fill();
  }
  if (moving) kick();
}
function kick() { if (!frame) frame = requestAnimationFrame(draw); }
if (!calm) {
  cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; kick(); });
  cv.addEventListener('pointerleave', () => { mouse = null; kick(); });
}
// Day and night mode: night by default, and the visitor's choice is remembered
const root = document.documentElement, sw = $('theme');
const label = () => sw.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to night mode' : 'Switch to day mode');
label();
sw.addEventListener('click', () => {
  const day = root.dataset.theme !== 'light';
  if (day) root.dataset.theme = 'light'; else delete root.dataset.theme;
  document.querySelector('meta[name=theme-color]').content = day ? '#f6f9ff' : '#060a14';
  try { localStorage.theme = day ? 'light' : 'dark'; } catch {}
  label();
  kick();
});

const ro = new ResizeObserver(layout);
ro.observe(cv);
document.fonts.load('800 40px Inter').then(layout, () => {});
}
