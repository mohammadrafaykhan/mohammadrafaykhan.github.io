{
const EMAIL = 'mohammadrafaykhan7@gmail.com'; // also in the Email me link in index.html
const $ = id => document.getElementById(id);

// Hero: compare the photo with the model's heatmap
const boards = {
  bent: ['Rejected: score 24.7, limit 14.8', 'one sensor bent out of place'],
  missing: ['Rejected: score 18.5, limit 14.8', 'two parts missing'],
  scratch: ['Rejected: score 19.8, limit 14.8', 'a scratch near the lower sensor'],
};
const stage = document.querySelector('.stage');
$('slide').addEventListener('input', e => stage.style.setProperty('--x', e.target.value + '%'));
const picks = document.querySelectorAll('#inspect .picks button');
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
  let ok = true;
  try { await navigator.clipboard.writeText(EMAIL); } catch { ok = false; }
  b.classList.toggle('done', ok);
  $('said').textContent = ok ? 'Email address copied' : EMAIL;
  if (ok) setTimeout(() => { b.classList.remove('done'); $('said').textContent = ''; }, 2500);
});

// Work files: switch layers, or open the whole project
const view = $('view');
document.querySelectorAll('.file').forEach(f => {
  const layers = f.querySelectorAll('.layer'), tabs = f.querySelectorAll('.layers button');
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-pressed', t === b));
    layers.forEach((l, j) => { l.hidden = i !== j; });
    f.querySelectorAll('video').forEach(v => v.pause());
  }));
  f.querySelector('.open').addEventListener('click', () => {
    f.querySelectorAll('video').forEach(v => v.pause());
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
      d.querySelectorAll('video').forEach(v => { v.muted = true; });
      return d;
    });
    $('view-t').textContent = f.dataset.title;
    $('view-b').replaceChildren(intro, ...blocks);
    view.showModal();
    $('view-b').scrollTop = 0;
  });
});
$('close').addEventListener('click', () => view.close());
view.addEventListener('close', () => view.querySelectorAll('video').forEach(v => v.pause()));
view.addEventListener('click', e => { if (e.target === view) view.close(); });

// Image viewer: zoom, drag to move, full screen
const zoom = $('zoom'), zs = $('z-stage'), zi = $('z-img');
document.querySelectorAll('.layer img').forEach(i => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'grow'; b.title = 'Enlarge image';
  b.setAttribute('aria-label', 'Enlarge image: ' + i.alt);
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  i.after(b);
});
let scale = 1, base = 1;
const fit = () => { base = Math.min((zs.clientWidth - 32) / zi.naturalWidth, (zs.clientHeight - 32) / zi.naturalHeight); };
function setScale(next, x = zs.clientWidth / 2, y = zs.clientHeight / 2) {
  next = Math.min(8, Math.max(1, next));
  // keep the point under the pointer in place
  const a = zi.getBoundingClientRect(), s = zs.getBoundingClientRect();
  const fx = (s.left + x - a.left) / (a.width || 1), fy = (s.top + y - a.top) / (a.height || 1);
  scale = next;
  zi.style.width = zi.naturalWidth * base * scale + 'px';
  const n = zi.getBoundingClientRect();
  zs.scrollLeft += n.left + fx * n.width - s.left - x;
  zs.scrollTop += n.top + fy * n.height - s.top - y;
  $('z-fit').textContent = Math.round(scale * 100) + '%';
  $('z-out').disabled = scale <= 1; $('z-in').disabled = scale >= 8;
  zs.classList.toggle('big', scale > 1);
}
document.addEventListener('click', async e => {
  const t = e.target.closest('.grow, .layer img, .block img');
  if (!t) return;
  const src = t.matches('img') ? t : t.previousElementSibling;
  zi.src = src.getAttribute('src'); zi.alt = src.alt;
  $('zoom-t').textContent = src.alt; $('z-tab').href = zi.src;
  zoom.showModal();
  try { await zi.decode(); } catch {}
  fit(); setScale(1); zs.focus();
});
$('z-in').addEventListener('click', () => setScale(scale * 1.4));
$('z-out').addEventListener('click', () => setScale(scale / 1.4));
$('z-fit').addEventListener('click', () => { fit(); setScale(1); });
$('z-close').addEventListener('click', () => zoom.close());
zoom.addEventListener('close', () => { if (document.fullscreenElement) document.exitFullscreen(); });
if (document.fullscreenEnabled) $('z-full').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : $('z-wrap').requestFullscreen());
else $('z-full').hidden = true;
zs.addEventListener('wheel', e => {
  e.preventDefault();
  const s = zs.getBoundingClientRect();
  setScale(scale * Math.exp(-e.deltaY * .0015), e.clientX - s.left, e.clientY - s.top);
}, { passive: false });
zs.addEventListener('dblclick', e => {
  const s = zs.getBoundingClientRect();
  setScale(scale > 1 ? 1 : 2.5, e.clientX - s.left, e.clientY - s.top);
});
zoom.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=') setScale(scale * 1.4);
  else if (e.key === '-') setScale(scale / 1.4);
  else if (e.key === '0') setScale(1);
});
new ResizeObserver(() => { if (zoom.open && zi.naturalWidth) { fit(); setScale(scale); } }).observe(zs);

// Drag with the mouse; touch screens already scroll by themselves
function drag(box, end) {
  let from = null;
  box.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button || e.target.closest('button, a')) return;
    from = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop };
    box.setPointerCapture(e.pointerId);
    e.preventDefault();
    box.classList.add('drag');
  });
  box.addEventListener('pointermove', e => {
    if (!from) return;
    box.scrollLeft = from.l - (e.clientX - from.x); box.scrollTop = from.t - (e.clientY - from.y);
  });
  const stop = e => { if (!from) return; const dx = e.clientX - from.x; from = null; if (end) end(dx); box.classList.remove('drag'); };
  box.addEventListener('pointerup', stop); box.addEventListener('pointercancel', stop);
}
drag(zs);

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Case studies: arrows, names, swipe or drag
const track = $('track'), slides = [...track.children], names = [...document.querySelectorAll('.names button')];
let now = 0, goal = null;
const mark = i => {
  now = i;
  names.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  const row = names[i].parentElement;
  row.scrollLeft = names[i].offsetLeft - row.offsetLeft - (row.clientWidth - names[i].offsetWidth) / 2;
  $('at').textContent = `${i + 1} of ${slides.length}`;
  $('prev').disabled = i === 0; $('next').disabled = i === slides.length - 1;
};
const go = i => {
  i = Math.min(slides.length - 1, Math.max(0, i));
  goal = i; mark(i);
  track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
};
mark(0);
$('prev').addEventListener('click', () => go(now - 1));
$('next').addEventListener('click', () => go(now + 1));
names.forEach((b, i) => b.addEventListener('click', () => go(i)));
track.addEventListener('scroll', () => {
  const at = track.scrollLeft / (slides[1].offsetLeft - slides[0].offsetLeft), i = Math.round(at);
  if (goal !== null) { if (Math.abs(at - goal) < .01) goal = null; return; }
  if (i !== now) mark(i);
}, { passive: true });
for (const t of ['pointerdown', 'wheel']) track.addEventListener(t, () => { goal = null; }, { passive: true, capture: true });
track.addEventListener('keydown', e => {
  if (e.target !== track) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); go(now + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(now - 1); }
});
let dragFrom = 0;
track.addEventListener('pointerdown', () => { dragFrom = now; }, true);
drag(track, dx => go(Math.abs(dx) > 60 ? dragFrom - Math.sign(dx) : dragFrom));
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
  document.querySelector(`.file[data-title="${b.dataset.open}"] .open`).click();
}));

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
