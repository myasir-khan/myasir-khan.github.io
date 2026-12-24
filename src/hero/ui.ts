/**
 * Hero interaction: layer panel + diSearch walkthrough. Works with either view:
 * the CSS-3D stack (instant, and the no-WebGL fallback) or the WebGL scene.
 */
import { DISEARCH_FLOW, FLOW_NOTE, LAYERS, PROJECTS, type Layer, type LayerId } from '../data';

export interface HeroView {
  focus(id: LayerId | null): void;
  flow(id: LayerId | null): void;
  hover(id: LayerId | null): void;
  /** Scroll-scene progress, 0 (stack together) to 1 (taken apart). */
  scroll?(e: number): void;
}

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const layerById = (id: LayerId) => LAYERS.find(l => l.id === id)!;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** CSS-3D view: highlights slabs in the static stack. */
export function cssView(hero: HTMLElement): HeroView {
  const slabs = new Map<LayerId, HTMLElement>();
  hero.querySelectorAll<HTMLElement>('.fslab').forEach(s => slabs.set(s.dataset.layer as LayerId, s));
  let focused: LayerId | null = null, flowL: LayerId | null = null, hov: LayerId | null = null;
  const paint = () => {
    const active = flowL ?? focused;
    slabs.forEach((el, id) => { el.dataset.state = active ? (id === active ? 'active' : 'dim') : id === hov ? 'hover' : 'idle'; });
  };
  return {
    focus(id) { focused = id; paint(); },
    flow(id) { flowL = id; paint(); },
    hover(id) { hov = id; paint(); },
  };
}

export function initHero(hero: HTMLElement) {
  const panel = $('#panel', hero);
  const flowCard = $('#flow', hero);
  const flowBtn = $<HTMLButtonElement>('#flowBtn', hero);
  const labels = new Map<LayerId, HTMLButtonElement>();
  hero.querySelectorAll<HTMLButtonElement>('.lbl').forEach(b => labels.set(b.dataset.layer as LayerId, b));

  let view: HeroView = cssView(hero);
  let focused: LayerId | null = null;
  let lastTrigger: HTMLElement | null = null;
  let progress = 0, openedAt = 0;

  /* ---------- labels ---------- */
  const paintLabels = (active: LayerId | null, hov: LayerId | null = null) => {
    labels.forEach((b, id) => {
      b.dataset.state = active ? (id === active ? 'active' : 'dim') : id === hov ? 'hover' : 'idle';
      b.setAttribute('aria-pressed', String(id === focused));
    });
  };
  labels.forEach((b, id) => {
    b.addEventListener('click', () => { lastTrigger = b; focusLayer(id); });
    b.addEventListener('pointerenter', () => hover(id));
    b.addEventListener('pointerleave', () => hover(null));
    b.addEventListener('focus', () => hover(id));
    b.addEventListener('blur', () => hover(null));
  });
  function hover(id: LayerId | null) {
    if (focused || flowActive) return;
    view.hover(id);
    paintLabels(null, id);
  }

  /* ---------- panel ---------- */
  function renderPanel(layer: Layer) {
    panel.style.setProperty('--c', layer.color);
    const projIds = [...new Set(layer.skills.flatMap(s => s.projects))];
    $('#panelBody', panel).innerHTML = `
      <p class="panel__kicker">Layer ${LAYERS.indexOf(layer) + 1} of ${LAYERS.length}</p>
      <h2 class="panel__title" id="panelTitle">${esc(layer.label)}</h2>
      <p class="panel__blurb">${esc(layer.blurb)}</p>
      <h3 class="panel__h">Skills <span>· tap one to see how I used it</span></h3>
      <ul class="skills">
        ${layer.skills.map((s, i) => `
          <li>
            <button class="skill" type="button" aria-expanded="false" aria-controls="sk-${layer.id}-${i}">
              <span>${esc(s.name)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <div class="skill__more" id="sk-${layer.id}-${i}" hidden>
              <p>${esc(s.how)}</p>
              ${s.projects.length ? `<p class="skill__used">Used in ${s.projects.map(p => `<span>${esc(PROJECTS[p].name)}</span>`).join('')}</p>` : ''}
            </div>
          </li>`).join('')}
      </ul>
      ${projIds.length ? `<h3 class="panel__h">Where I used this layer</h3>
      <ul class="pprojects">
        ${projIds.map(p => `<li><strong>${esc(PROJECTS[p].name)}</strong><em>${esc(PROJECTS[p].where)}</em><span>${esc(PROJECTS[p].line)}</span></li>`).join('')}
      </ul>` : ''}`;
    panel.querySelectorAll<HTMLButtonElement>('.skill').forEach(b => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      (document.getElementById(b.getAttribute('aria-controls')!) as HTMLElement).hidden = open;
    }));
  }
  function openPanel(layer: Layer) {
    renderPanel(layer);
    panel.hidden = false;
    panel.setAttribute('aria-labelledby', 'panelTitle');
    requestAnimationFrame(() => panel.classList.add('is-open'));
    $('#panelBody', panel).scrollTop = 0;
    $<HTMLElement>('#panelBack', panel).focus({ preventScroll: true });
  }
  function closePanel() {
    panel.classList.remove('is-open');
    setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 450);
  }
  $('#panelBack', panel).addEventListener('click', () => backToOverview());

  function focusLayer(id: LayerId) {
    if (flowActive) stopFlow(false);
    focused = id;
    openedAt = progress;
    hero.classList.add('is-focused');
    openPanel(layerById(id));
    paintLabels(id);
    view.focus(id);
  }
  function backToOverview(restoreFocus = true) {
    if (!focused) return;
    const inside = panel.contains(document.activeElement);
    const was = focused;
    focused = null;
    hero.classList.remove('is-focused');
    closePanel();
    paintLabels(null);
    view.focus(null);
    // Keep keyboard focus somewhere sensible when the panel it was in goes away.
    if (restoreFocus || inside) (lastTrigger ?? labels.get(was))?.focus({ preventScroll: true });
  }

  /* ---------- diSearch walkthrough ---------- */
  let flowActive = false, flowStep = 0, playing = true;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  flowCard.innerHTML = `
    <div class="flow__top">
      <p class="flow__kicker">diSearch · request walkthrough</p>
      <button class="flow__x" type="button" id="flowClose" aria-label="Close walkthrough">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <h3 class="flow__title" id="flowTitle"></h3>
      <p class="flow__text" id="flowText"></p>
    </div>
    <div class="flow__bar">
      <ol class="flow__dots" aria-hidden="true">${DISEARCH_FLOW.map(() => '<li></li>').join('')}</ol>
      <div class="flow__ctl">
        <button type="button" id="flowPrev" aria-label="Previous step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
        <button type="button" id="flowPlay" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pp" d="M8 5v14M16 5v14"/></svg></button>
        <button type="button" id="flowNext" aria-label="Next step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
      </div>
    </div>
    <p class="flow__note">${esc(FLOW_NOTE)}</p>`;

  function renderStep() {
    const s = DISEARCH_FLOW[flowStep];
    const layer = layerById(s.layer);
    flowCard.style.setProperty('--c', layer.color);
    $('#flowTitle', flowCard).innerHTML = `${esc(s.title)} <span>${esc(layer.label)}</span>`;
    $('#flowText', flowCard).textContent = s.text;
    flowCard.querySelectorAll('.flow__dots li').forEach((d, k) => d.classList.toggle('on', k <= flowStep));
    const pb = $('#flowPlay', flowCard);
    pb.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    pb.querySelector('.pp')!.setAttribute('d', playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z');
    paintLabels(s.layer);
  }
  function go(i: number) {
    if (timer) clearTimeout(timer);
    flowStep = (i + DISEARCH_FLOW.length) % DISEARCH_FLOW.length;
    renderStep();
    view.flow(DISEARCH_FLOW[flowStep].layer);
    if (playing) timer = setTimeout(() => {
      if (flowStep < DISEARCH_FLOW.length - 1) go(flowStep + 1);
      else { playing = false; renderStep(); }
    }, reduced ? 6500 : 3800);
  }
  function startFlow() {
    if (focused) { focused = null; hero.classList.remove('is-focused'); closePanel(); view.focus(null); }
    flowActive = true; playing = true;
    openedAt = progress;
    hero.classList.add('is-flow');
    flowCard.hidden = false;
    go(0);
    $<HTMLElement>('#flowNext', flowCard).focus({ preventScroll: true });
  }
  function stopFlow(restoreFocus = true) {
    if (!flowActive) return;
    flowActive = false;
    if (timer) clearTimeout(timer);
    const inside = flowCard.contains(document.activeElement);
    flowCard.hidden = true;
    hero.classList.remove('is-flow');
    paintLabels(null);
    view.flow(null);
    if (restoreFocus || inside) {
      if (hero.classList.contains('is-past')) labels.get('frontend')?.focus({ preventScroll: true });
      else flowBtn.focus({ preventScroll: true });
    }
  }
  flowBtn.addEventListener('click', startFlow);
  $('#flowClose', flowCard).addEventListener('click', () => stopFlow());
  $('#flowNext', flowCard).addEventListener('click', () => { playing = false; go(flowStep + 1); });
  $('#flowPrev', flowCard).addEventListener('click', () => { playing = false; go(flowStep - 1); });
  $('#flowPlay', flowCard).addEventListener('click', () => {
    playing = !playing;
    if (playing) go(flowStep + 1); else { if (timer) clearTimeout(timer); renderStep(); }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (flowActive) stopFlow(); else if (focused) backToOverview();
  });
  // Pause the walkthrough when the hero scrolls away.
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && flowActive && playing) { playing = false; if (timer) clearTimeout(timer); renderStep(); } }).observe(hero);

  paintLabels(null);

  return {
    labels,
    /** Swap in the WebGL view once it is ready, carrying the current state across. */
    useView(next: HeroView) {
      view = next;
      view.scroll?.(progress);
      if (focused) view.focus(focused);
      if (flowActive) view.flow(DISEARCH_FLOW[flowStep].layer);
    },
    pick: (id: LayerId) => { lastTrigger = labels.get(id) ?? null; focusLayer(id); },
    /** Scroll progress from main.ts. Scrolling well away from an open layer or walkthrough closes it. */
    setProgress(e: number) {
      progress = e;
      if ((focused || flowActive) && Math.abs(e - openedAt) > 0.12) {
        if (flowActive) stopFlow(false); else backToOverview(false);
      }
      view.scroll?.(e);
    },
    hover,
  };
}
