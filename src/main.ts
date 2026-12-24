import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles.css';
import { cssView, initHero } from './hero/ui';
import { initContact } from './contact';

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

/* ---------- nav: solid after the hero, active link per section ---------- */
const nav = document.querySelector('.nav')!;
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
requestAnimationFrame(onScroll); // reading scrollY during startup would force a layout
window.addEventListener('scroll', onScroll, { passive: true });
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

/* ---------- reveal on scroll ---------- */
if (!reduced && 'IntersectionObserver' in window) {
  const revealObs = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); revealObs.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    (el as HTMLElement).style.setProperty('--rd', `${(i % 4) * 70}ms`);
    revealObs.observe(el);
  });
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
}

/* ---------- 3D tilt cards (mouse only, never with reduced motion) ---------- */
if (finePointer && !reduced) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach(card => {
    let raf = 0;
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.setProperty('--rx', `${(0.5 - py) * 8}deg`);
        card.style.setProperty('--ry', `${(px - 0.5) * 10}deg`);
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------- project detail dialog ---------- */
const dialog = document.getElementById('projectDialog') as HTMLDialogElement;
const pdContent = document.getElementById('pdContent')!;
let opener: HTMLElement | null = null;
document.querySelectorAll<HTMLButtonElement>('.pcard__open').forEach(btn => {
  btn.addEventListener('click', () => {
    const tpl = document.getElementById(btn.dataset.detail!) as HTMLTemplateElement;
    const card = btn.closest<HTMLElement>('.pcard')!;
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

/* ---------- contact ---------- */
initContact();

/* ---------- hero: CSS stack now, WebGL when the browser is ready ---------- */
const hero = document.getElementById('top')!;
const heroUI = initHero(hero);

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

// Creating a WebGL context starts the GPU process (hundreds of ms on a phone), so even the
// capability check waits for the visitor's first interaction.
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
        avoid: document.querySelector<HTMLElement>('.hero__copy') ?? undefined,
        onSlow: () => {
          // Too slow on this device: go back to the CSS-3D stack, keeping the current state.
          view.destroy();
          hero.classList.remove('is-gl');
          hero.classList.add('no-gl');
          heroUI.useView(cssView(hero));
        },
      });
      heroUI.useView(view);
      hero.classList.add('is-gl');
    } catch (err) {
      console.warn('3D view unavailable, keeping the CSS stack.', err);
      hero.dataset.glError = String((err as Error)?.stack ?? err).slice(0, 400);
      hero.classList.add('no-gl');
    }
  });
  // The animated CSS-3D stack paints immediately. WebGL (Three.js parse, shader compile, render
  // loop) costs seconds of main-thread time on a mid-range phone, so it starts on the visitor's
  // first interaction instead of competing with page load. On desktop any mouse move triggers it.
  const events = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'wheel', 'keydown'] as const;
  let started = false;
  const begin = () => {
    if (started) return;
    started = true;
    events.forEach(ev => removeEventListener(ev, begin));
    if (!webglOK()) { hero.classList.add('no-gl'); return; }
    if (document.readyState === 'complete') load(); else addEventListener('load', load, { once: true });
  };
  events.forEach(ev => addEventListener(ev, begin, { passive: true }));
} else {
  hero.classList.add('no-gl');
}
