(() => {
const racine = document.documentElement;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let fige = calme;
const TEXTE = racine.lang === 'en' ? ['Stop the animation', 'Resume the animation'] : ["Arrêter l'animation", "Reprendre l'animation"];

/* ---------- Particules : elles s'assemblent en mots, éclatent, puis en forment d'autres ---------- */
const toile = $('#particules'), ctx = toile.getContext('2d'), scene = $('#scene');
const MOTS = ['IoT', 'Langelot', '</>', 'Laravel', 'Java', 'Flutter'];
let L, H, zone, points = [], cibles = [], mot = calme ? 1 : 0, couleurs = [], dernier = 0, visible = true;
const curseur = { x: -9999, y: -9999 };

const lireCouleurs = () => {
  const s = getComputedStyle(racine);
  couleurs = ['--encre', '--accent', '--bleu'].map(c => s.getPropertyValue(c).trim());
};

function echantillon(texte) {
  const c = document.createElement('canvas'), w = c.width = Math.max(1, Math.round(zone.w)), h = c.height = Math.max(1, Math.round(zone.h));
  const x = c.getContext('2d', { willReadFrequently: true });
  const police = t => `700 ${t}px "Familjen Grotesk", sans-serif`;
  x.font = police(100);
  const taille = Math.min(100 * w * .96 / x.measureText(texte).width, h * .78);
  x.font = police(taille); x.textBaseline = 'middle'; x.textAlign = 'center';
  x.fillText(texte, w / 2, h / 2);
  const d = x.getImageData(0, 0, w, h).data, r = [];
  for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (d[(j * w + i) * 4 + 3] > 128) r.push([zone.x + i, zone.y + j]);
  for (let i = r.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [r[i], r[k]] = [r[k], r[i]]; }
  return r;
}

function viser(i) {
  cibles = echantillon(MOTS[i]);
  if (!cibles.length) return;
  points.forEach((p, k) => {
    if (p.libre) return;
    const c = cibles[k % cibles.length];
    p.cx = c[0] + Math.random() * 1.6; p.cy = c[1] + Math.random() * 1.6;
    p.attente = Math.random() * 26;
  });
}

function eclater() {
  const mx = zone.x + zone.w / 2, my = zone.y + zone.h / 2;
  for (const p of points) {
    if (p.libre) continue;
    const a = Math.atan2(p.y - my, p.x - mx) + 1.1, f = 5 + Math.random() * 15;
    p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f;
  }
}

function dimensionner() {
  const r = scene.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  zone = { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height - 30 };
  L = racine.clientWidth; H = Math.max(innerHeight, zone.y + r.height + 40);
  toile.width = L * dpr; toile.height = H * dpr;
  toile.style.width = L + 'px'; toile.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = L < 700 ? 2600 : 7000, libres = L < 700 ? 40 : 110;
  points = Array.from({ length: n + libres }, (_, i) => ({
    x: Math.random() * L, y: Math.random() * H, vx: 0, vy: 0, cx: 0, cy: 0, attente: 0,
    t: Math.random() * 1.2 + (L < 700 ? 1.1 : 1.7), c: i % 5 === 0 ? 2 : i % 2, libre: i >= n,
    dx: (Math.random() - .5) * .35, dy: (Math.random() - .5) * .35
  }));
  viser(mot);
  if (fige) { for (const p of points) if (!p.libre) { p.x = p.cx; p.y = p.cy; } dessiner(); }
}

function avancer(k) {
  const frein = Math.pow(.86, k);
  for (const p of points) {
    if (p.libre) {
      p.x = (p.x + p.dx * k + L) % L; p.y = (p.y + p.dy * k + H) % H; continue;
    }
    if (p.attente > 0) p.attente -= k;
    else { p.vx += (p.cx - p.x) * .014 * k; p.vy += (p.cy - p.y) * .014 * k; }
    const ex = p.x - curseur.x, ey = p.y - curseur.y, d2 = ex * ex + ey * ey;
    if (d2 < 8100) { const d = Math.sqrt(d2) || 1, f = (90 - d) / 90 * 3.2 * k; p.vx += ex / d * f; p.vy += ey / d * f; }
    p.vx *= frein; p.vy *= frein; p.x += p.vx * k; p.y += p.vy * k;
  }
}

function dessiner() {
  ctx.clearRect(0, 0, L, H);
  for (let c = 0; c < 3; c++) {
    ctx.fillStyle = couleurs[c];
    for (const p of points) if (p.c === c) { ctx.globalAlpha = p.libre ? .35 : 1; ctx.fillRect(p.x, p.y, p.t, p.t); }
  }
}

/* ---------- Sphère des technologies : tourne seule, se lance au doigt ou à la souris ---------- */
const sphere = $('#sphere');
const TECHNOS = ['Laravel', 'PHP', 'Livewire', 'MySQL', 'Tailwind CSS', 'React Native', 'MariaDB', 'Java SE', 'Flutter', 'Java EE', 'Tauri', 'React', 'Dart', 'Java Swing', 'Reverb', 'Sanctum', 'PWA', racine.lang === 'en' ? 'REST API' : 'API REST', 'Pest', 'Git', 'IoT', 'Arduino', 'ESP32', racine.lang === 'en' ? 'Electronics' : 'Électronique', 'Photoshop', 'JavaScript'];
const boules = TECHNOS.map((t, i) => {
  const e = document.createElement('span'); e.textContent = t; sphere.append(e);
  const y = 1 - 2 * (i + .5) / TECHNOS.length, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return { e, x: Math.cos(a) * r, y, z: Math.sin(a) * r };
});
let va = .0045, vb = .0015, prise = null, sphereVisible = false;
function tourner(k) {
  const ca = Math.cos(va * k), sa = Math.sin(va * k), cb = Math.cos(vb * k), sb = Math.sin(vb * k);
  const rx = Math.min(sphere.clientWidth * .38, 340), ry = sphere.clientHeight * .41;
  for (const b of boules) {
    let x = b.x * ca + b.z * sa, z = b.z * ca - b.x * sa, y = b.y * cb - z * sb; z = z * cb + b.y * sb;
    b.x = x; b.y = y; b.z = z;
    const s = .62 + (z + 1) * .32;
    b.e.style.transform = `translate(-50%,-50%) translate(${(x * rx).toFixed(1)}px,${(y * ry).toFixed(1)}px) scale(${s.toFixed(3)})`;
    b.e.style.opacity = (.25 + (z + 1) * .375).toFixed(2);
    b.e.style.zIndex = Math.round(z * 50) + 50;
  }
  if (!prise) { va += ((va < 0 ? -.0045 : .0045) - va) * .02 * k; vb += (.0015 - vb) * .02 * k; }
}
sphere.addEventListener('pointerdown', e => { prise = [e.clientX, e.clientY]; sphere.setPointerCapture(e.pointerId); });
sphere.addEventListener('pointermove', e => {
  if (!prise) return;
  va = borne((e.clientX - prise[0]) * .006, -.12, .12); vb = borne((prise[1] - e.clientY) * -.006, -.12, .12);
  prise = [e.clientX, e.clientY];
  if (fige) tourner(1);
});
for (const n of ['pointerup', 'pointercancel']) sphere.addEventListener(n, () => { prise = null; });

/* ---------- Défilement : cartes qui se redressent en 3D, ligne du parcours, barre d'avancement ---------- */
const cartes = $$('.projet').map(e => [e, e.firstElementChild]), listes = $$('.liste');
const liens = $$('.liens a'), sections = liens.map(a => $(a.getAttribute('href')));
let aDefile = true;
function defiler() {
  const vh = innerHeight, max = racine.scrollHeight - vh;
  $('.avance').style.setProperty('--p', max > 0 ? scrollY / max : 0);
  visible = scrollY < H;
  let actif = -1;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .4) actif = i; });
  if (max - scrollY < 4) actif = sections.length - 1;
  liens.forEach((a, i) => i === actif ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (calme) return;
  for (const [e, c] of cartes) {
    const p = borne((vh - e.getBoundingClientRect().top) / (vh * .5)), q = 1 - Math.pow(1 - p, 2), r = 1 - q;
    c.style.transform = p === 1 ? 'none' : `translateY(${r * 110}px) rotateX(${-r * 48}deg) scale(${.8 + .2 * q})`;
    c.style.opacity = .15 + .85 * q;
  }
  for (const l of listes) {
    const r = l.getBoundingClientRect();
    l.style.setProperty('--p', borne((vh * .82 - r.top) / r.height));
  }
}
addEventListener('scroll', () => { aDefile = true; }, { passive: true });

/* ---------- Inclinaison 3D au passage de la souris ---------- */
if (souris && !calme) {
  const incliner = (zone, cible, force, zoom) => {
    zone.addEventListener('pointermove', e => {
      const r = zone.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cible.style.setProperty('--ry', x * force + 'deg'); cible.style.setProperty('--rx', -y * force + 'deg'); cible.style.setProperty('--z', zoom);
    });
    zone.addEventListener('pointerleave', () => { for (const v of ['--rx', '--ry', '--z']) cible.style.removeProperty(v); });
  };
  $$('.vue').forEach(v => incliner(v, v.querySelector('img'), 22, 1.05));
  incliner($('.portrait'), $('.portrait'), 40, 1);
  addEventListener('pointermove', e => { curseur.x = e.pageX; curseur.y = e.pageY; }, { passive: true });
  racine.addEventListener('pointerleave', () => { curseur.x = curseur.y = -9999; });
}

/* ---------- Boucle unique ---------- */
let avant = 0;
function boucle(t) {
  const k = borne((t - avant) / 16.67, .2, 3); avant = t;
  if (aDefile) { aDefile = false; defiler(); }
  if (!fige) {
    if (visible) {
      if (!dernier) dernier = t;
      if (t - dernier > 4000) { mot = (mot + 1) % MOTS.length; eclater(); viser(mot); dernier = t; }
      avancer(k); dessiner();
    }
    if (sphereVisible) tourner(k);
  }
  requestAnimationFrame(boucle);
}

/* ---------- Commandes ---------- */
const pause = $('#pause');
pause.addEventListener('click', () => {
  fige = !fige; racine.classList.toggle('fige', fige);
  pause.setAttribute('aria-pressed', fige); pause.textContent = TEXTE[+fige];
});
const theme = $('#theme');
theme.addEventListener('click', () => {
  const changer = () => {
    racine.dataset.theme = racine.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.theme = racine.dataset.theme; } catch (e) {}
    lireCouleurs(); $('meta[name=theme-color]').content = getComputedStyle(racine).getPropertyValue('--fond').trim();
    if (fige) dessiner();
  };
  if (!document.startViewTransition || calme) return changer();
  const r = theme.getBoundingClientRect(), x = r.left + 22, y = r.top + 22, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(changer).ready.then(() => racine.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
    { duration: 700, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
});

const vueSphere = new IntersectionObserver(e => { sphereVisible = e[e.length - 1].isIntersecting; });
vueSphere.observe(sphere);
let largeur = innerWidth, minuterie;
addEventListener('resize', () => {
  aDefile = true;
  if (innerWidth === largeur) return;
  largeur = innerWidth; clearTimeout(minuterie); minuterie = setTimeout(() => { dimensionner(); tourner(0); }, 150);
});
lireCouleurs(); tourner(0);
const demarrer = () => { dimensionner(); aDefile = true; requestAnimationFrame(boucle); };
document.fonts.load('700 100px "Familjen Grotesk"').then(demarrer, demarrer);
})();
