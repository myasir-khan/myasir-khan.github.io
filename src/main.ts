import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles.css';
import { cssView, initHero } from './hero/ui';
import { initContact } from './contact';
import { initDiagrams } from './diagrams';
import { initWhatsApp } from './whatsapp';

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

/* ---------- theme ---------- */
const toggle = document.getElementById('themeToggle')!;
const syncToggle = () => toggle.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`);
syncToggle();
toggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private mode */ }
  syncToggle();
});

/* ---------- nav: active link per section ---------- */
const nav = document.querySelector('.nav')!;
const bar = document.querySelector<HTMLElement>('.progress');
const links = new Map<string, HTMLAnchorElement>();
document.querySelectorAll<HTMLAnchorElement>('.nav__links a').forEach(a => links.set(a.hash.slice(1), a));
const sectionObs = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) {
    links.forEach(a => a.removeAttribute('aria-current'));
    const id = e.target.id === 'independent' ? 'projects' : e.target.id;
    links.get(id)?.setAttribute('aria-current', 'true');
  }
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section[id]').forEach(s => sectionObs.observe(s));

/* ---------- entrance motion ---------- */
if (!reduced && 'IntersectionObserver' in window) {
  const revealObs = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); revealObs.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  // Siblings that enter together are staggered; the delay restarts in every group.
  const order = new Map<Element, number>();
  document.querySelectorAll<HTMLElement>('.reveal').forEach(el => {
    const p = el.parentElement!;
    const k = order.get(p) ?? 0;
    order.set(p, k + 1);
    el.style.setProperty('--rd', `${Math.min(k, 6) * 80}ms`);
    revealObs.observe(el);
  });
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
}

/* ---------- numbers count up once, when first seen ---------- */
if (!reduced) {
  const countObs = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) {
      countObs.unobserve(e.target);
      const el = e.target as HTMLElement;
      const final = el.textContent!;
      const to = parseFloat(el.dataset.count!);
      const dec = String(el.dataset.count).includes('.') ? 1 : 0;
      const suffix = final.replace(/^[\d.,]+/, '');
      const t0 = performance.now(), dur = 1400;
      el.setAttribute('aria-label', final); // screen readers get the final value at once
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - t, 4);
        el.textContent = (to * k).toFixed(dec) + suffix;
        if (t < 1) requestAnimationFrame(tick); else { el.textContent = final; el.removeAttribute('aria-label'); }
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.6 });
  document.querySelectorAll<HTMLElement>('[data-count]').forEach(el => countObs.observe(el));
}

/* ---------- magnetic buttons (mouse only) ---------- */
if (finePointer && !reduced) {
  document.querySelectorAll<HTMLElement>('.btn--main, .btn--glass').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx-btn', `${((e.clientX - r.left) / r.width - 0.5) * 8}px`);
      btn.style.setProperty('--my-btn', `${((e.clientY - r.top) / r.height - 0.5) * 6}px`);
    });
    btn.addEventListener('pointerleave', () => { btn.style.removeProperty('--mx-btn'); btn.style.removeProperty('--my-btn'); });
  });
}

/* ---------- project detail dialog ---------- */
const dialog = document.getElementById('projectDialog') as HTMLDialogElement;
const pdContent = document.getElementById('pdContent')!;
let opener: HTMLElement | null = null;
document.querySelectorAll<HTMLButtonElement>('.show__open').forEach(btn => {
  btn.addEventListener('click', () => {
    const tpl = document.getElementById(btn.dataset.detail!) as HTMLTemplateElement;
    const card = btn.closest<HTMLElement>('.show')!;
    pdContent.replaceChildren(tpl.content.cloneNode(true));
    pdContent.querySelector('.pd__name')?.setAttribute('id', 'pdTitle');
    dialog.style.setProperty('--c', card.style.getPropertyValue('--c'));
    opener = btn;
    dialog.showModal();
  });
});
document.getElementById('pdClose')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); }); // click on backdrop
dialog.addEventListener('close', () => opener?.focus());

/* ---------- contact + diagrams ---------- */
initContact();
initWhatsApp();
initDiagrams(reduced);

/* ---------- hero: CSS stack now, WebGL when the browser is ready ---------- */
const hero = document.getElementById('top')!;
const heroUI = initHero(hero);
const copy = hero.querySelector<HTMLElement>('.hero__copy')!;
const next = hero.querySelector<HTMLElement>('.hero__next')!;

/* ---------- scroll: nav state, progress bar, and the hero's scroll scene ----------
   The hero is taller than the screen and its inner pin sticks; progress through that
   extra height (0 → 1) takes the stack apart. Layout is read only on resize. */
let heroTop = 0, heroRun = 1, docRun = 1, ticking = false, lastE = -1;
const measure = () => {
  const pin = hero.querySelector<HTMLElement>('.hero__pin')!;
  heroTop = hero.offsetTop;
  heroRun = Math.max(1, hero.offsetHeight - pin.offsetHeight);
  docRun = Math.max(1, root.scrollHeight - innerHeight);
};
const ease = (t: number) => t * t * (3 - 2 * t);
function onScroll() {
  ticking = false;
  const y = window.scrollY;
  nav.classList.toggle('is-scrolled', y > 24);
  if (bar) bar.style.transform = `scaleX(${Math.min(1, y / docRun).toFixed(4)})`;
  if (reduced) return;
  const e = ease(Math.min(1, Math.max(0, (y - heroTop) / heroRun)));
  if (Math.abs(e - lastE) < 0.001) return;
  lastE = e;
  hero.style.setProperty('--e', e.toFixed(4));
  hero.classList.toggle('is-past', e > 0.3);
  heroUI.setProgress(e);
}
const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
requestAnimationFrame(() => { measure(); onScroll(); }); // reading layout during startup would force a layout
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', () => { measure(); queue(); });
addEventListener('load', () => { measure(); queue(); });

/** WebGL with a real GPU. Software renderers (no GPU) get the CSS stack: they cannot animate this smoothly. */
function webglOK() {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch { return false; }
}
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

if (!saveData) {
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 2000 }) : setTimeout(cb, 600));
  const load = () => idle(async () => {
    try {
      const { mountGL } = await import('./hero/gl');
      const view = mountGL({
        stage: document.getElementById('stage')!,
        labelsEl: document.getElementById('labels')!,
        labels: heroUI.labels,
        reduced,
        onPick: id => heroUI.pick(id),
        onHover: id => heroUI.hover(id),
        // labels keep clear of whichever hero text is showing
        avoid: () => (hero.classList.contains('is-past') ? next : copy),
        onReady: () => { heroUI.useView(view); hero.classList.add('is-gl'); },
        onSlow: () => {
          // Too slow on this device: go back to the CSS-3D stack, keeping the current state.
          view.destroy();
          hero.classList.remove('is-gl');
          hero.classList.add('no-gl');
          heroUI.useView(cssView(hero));
        },
      });
    } catch (err) {
      console.warn('3D view unavailable, keeping the CSS stack.', err);
      hero.dataset.glError = String((err as Error)?.stack ?? err).slice(0, 400);
      hero.classList.add('no-gl');
    }
  });
  let started = false;
  const events = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'wheel', 'keydown'] as const;
  const begin = () => {
    if (started) return;
    started = true;
    events.forEach(ev => removeEventListener(ev, begin));
    if (!webglOK()) { hero.classList.add('no-gl'); return; }
    if (document.readyState === 'complete') load(); else addEventListener('load', load, { once: true });
  };
  // Desktops with a mouse get the WebGL stack as soon as the page has loaded. On phones,
  // WebGL (Three.js parse, shader compile) costs seconds of main-thread time, so it waits
  // for the first touch or scroll; the CSS-3D stack is already on screen until then.
  if (window.matchMedia('(pointer: fine) and (min-width: 900px)').matches) {
    const auto = () => setTimeout(begin, 4000); // fallback for a visitor who has not moved the mouse yet
    if (document.readyState === 'complete') auto(); else addEventListener('load', auto, { once: true });
  }
  events.forEach(ev => addEventListener(ev, begin, { passive: true }));
} else {
  hero.classList.add('no-gl');
}
