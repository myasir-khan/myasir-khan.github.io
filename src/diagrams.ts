/**
 * Animated architecture diagrams for the project showcases.
 * Each diagram is a small spec (stages of nodes + edges) using only components the
 * resumes name for that project. The same spec is laid out left-to-right on wide
 * screens and top-to-bottom on phones, drawn as SVG, and built only when it nears
 * the viewport. Request "packets" travel the edges while the diagram is on screen.
 */
import type { LayerId } from './data';

interface DNode { id: string; t: string; s?: string; l: LayerId }
interface DSpec {
  stages: DNode[][]; edges: [string, string][]; base?: string; label: string;
  /** Simpler grouping for narrow screens, where parallel nodes cannot sit side by side. */
  narrow?: { stages: DNode[][]; edges: [string, string][] };
}

const COLOR: Record<LayerId, string> = {
  frontend: '#38BDF8', backend: '#A78BFA', data: '#34D399', ai: '#F472B6', cloud: '#FBBF24',
};

export const DIAGRAMS: Record<string, DSpec> = {
  disearch: {
    label: 'diSearch architecture: a signed-in user asks a question in the React app; the API gateway applies RBAC data domains; governed search retrieves permitted enterprise data; a RAG pipeline grounds the LLM; data provenance links the answer to its sources. Runs on Google Cloud.',
    stages: [
      [{ id: 'user', t: 'Signed-in user', s: 'SSO', l: 'frontend' }],
      [{ id: 'app', t: 'React app', s: 'ask · read', l: 'frontend' }],
      [{ id: 'gw', t: 'API gateway', s: 'RBAC domains', l: 'backend' }],
      [{ id: 'search', t: 'Governed search', s: 'permitted data', l: 'data' }, { id: 'docs', t: 'Enterprise data', s: 'structured + unstructured', l: 'data' }],
      [{ id: 'rag', t: 'RAG pipeline', s: 'grounding', l: 'ai' }, { id: 'llm', t: 'LLM', s: 'persona prompts', l: 'ai' }],
      [{ id: 'prov', t: 'Sourced answer', s: 'data provenance', l: 'backend' }],
    ],
    edges: [['user', 'app'], ['app', 'gw'], ['gw', 'search'], ['docs', 'search'], ['search', 'rag'], ['rag', 'llm'], ['llm', 'prov']],
    base: 'Google Cloud · published on Marketplace',
  },
  pensdown: {
    label: 'PensDown architecture: a solicitation is broken down and outlined by OpenAI LLMs, which write a first draft; the team edits it together in real time, then it passes multi-user review and approval to become the final proposal, contract or SOP.',
    stages: [
      [{ id: 'brief', t: 'Solicitation', s: 'or brief', l: 'data' }],
      [{ id: 'brk', t: 'Breakdown', s: 'OpenAI LLM', l: 'ai' }, { id: 'out', t: 'Outline', s: 'OpenAI LLM', l: 'ai' }],
      [{ id: 'draft', t: 'First draft', s: 'OpenAI LLM', l: 'ai' }],
      [{ id: 'edit', t: 'Live editor', s: 'real-time collab', l: 'frontend' }],
      [{ id: 'rev', t: 'Review', s: 'multi-user', l: 'backend' }, { id: 'appr', t: 'Approval', s: 'workflow', l: 'backend' }],
      [{ id: 'final', t: 'Final document', s: 'proposal · SOP', l: 'frontend' }],
    ],
    edges: [['brief', 'brk'], ['brief', 'out'], ['brk', 'draft'], ['out', 'draft'], ['draft', 'edit'], ['edit', 'rev'], ['rev', 'appr'], ['appr', 'final']],
  },
  context: {
    label: 'Context architecture: video, documents, images and speech go to Google Video AI, Document AI, Vision AI and Speech-to-Text for OCR, classification and structured extraction, stored in MongoDB and PostgreSQL behind a multi-tenant SaaS with RBAC and audit logging.',
    stages: [
      [{ id: 'v', t: 'Video', l: 'data' }, { id: 'd', t: 'Documents', l: 'data' }, { id: 'i', t: 'Images', l: 'data' }, { id: 'a', t: 'Speech', l: 'data' }],
      [{ id: 'vai', t: 'Video AI', l: 'ai' }, { id: 'dai', t: 'Document AI', l: 'ai' }, { id: 'vis', t: 'Vision AI', l: 'ai' }, { id: 'stt', t: 'Speech-to-Text', l: 'ai' }],
      [{ id: 'ext', t: 'Extraction', s: 'OCR · classify', l: 'ai' }],
      [{ id: 'mongo', t: 'MongoDB', l: 'data' }, { id: 'pg', t: 'PostgreSQL', l: 'data' }],
      [{ id: 'saas', t: 'Multi-tenant SaaS', s: 'RBAC · audit log', l: 'backend' }],
    ],
    edges: [['v', 'vai'], ['d', 'dai'], ['i', 'vis'], ['a', 'stt'], ['vai', 'ext'], ['dai', 'ext'], ['vis', 'ext'], ['stt', 'ext'], ['ext', 'mongo'], ['ext', 'pg'], ['mongo', 'saas'], ['pg', 'saas']],
    base: 'Google Cloud',
    narrow: {
      stages: [
        [{ id: 'in', t: 'Video, documents, images, speech', l: 'data' }],
        [{ id: 'gai', t: 'Google AI services', s: 'Video AI · Document AI · Vision AI · Speech-to-Text', l: 'ai' }],
        [{ id: 'ext', t: 'Extraction', s: 'OCR · classify', l: 'ai' }],
        [{ id: 'mongo', t: 'MongoDB', l: 'data' }, { id: 'pg', t: 'PostgreSQL', l: 'data' }],
        [{ id: 'saas', t: 'Multi-tenant SaaS', s: 'RBAC · audit log', l: 'backend' }],
      ],
      edges: [['in', 'gai'], ['gai', 'ext'], ['ext', 'mongo'], ['ext', 'pg'], ['mongo', 'saas'], ['pg', 'saas']],
    },
  },
  evalai: {
    label: 'EvalAI architecture: proposals go through document comparison and weighted scoring rubrics, then multi-stage approval workflows; every decision is written to an audit log that feeds audit-trail reports for US federal agencies.',
    stages: [
      [{ id: 'prop', t: 'Proposals', s: 'submitted', l: 'data' }],
      [{ id: 'cmp', t: 'Document', s: 'comparison', l: 'backend' }],
      [{ id: 'rub', t: 'Weighted scoring', s: 'rubrics', l: 'backend' }],
      [{ id: 'appr', t: 'Approvals', s: 'multi-stage', l: 'frontend' }, { id: 'log', t: 'Audit log', s: 'every decision', l: 'data' }],
      [{ id: 'rep', t: 'Audit-trail', s: 'reports', l: 'cloud' }],
    ],
    edges: [['prop', 'cmp'], ['cmp', 'rub'], ['rub', 'appr'], ['appr', 'log'], ['appr', 'rep'], ['log', 'rep']],
    base: 'Built for federal data-governance requirements',
  },
  wfp: {
    label: 'WFP evidence retrieval: evaluation reports from the WFP evaluation office are searched with NLP evidence retrieval, findings are synthesised across evaluations, and WFP and WHO users work with the results through the pilot phase.',
    stages: [
      [{ id: 'rep', t: 'Evaluation reports', s: 'WFP evaluation office', l: 'data' }],
      [{ id: 'nlp', t: 'Evidence retrieval', s: 'NLP', l: 'ai' }],
      [{ id: 'syn', t: 'Synthesis', s: 'across evaluations', l: 'ai' }],
      [{ id: 'users', t: 'WFP & WHO users', s: 'pilot phase', l: 'frontend' }],
    ],
    edges: [['rep', 'nlp'], ['nlp', 'syn'], ['syn', 'users']],
  },
  jakmet: {
    label: 'Jakmet AI architecture: teams on a multi-tenant React and TypeScript app call a Node.js API with RBAC, which handles Stripe subscriptions and LLM chat over uploaded files. It runs in Docker on Google Cloud Run.',
    stages: [
      [{ id: 'team', t: 'Teams', s: 'multi-tenant', l: 'frontend' }],
      [{ id: 'app', t: 'React app', s: 'TypeScript', l: 'frontend' }],
      [{ id: 'api', t: 'Node.js API', s: 'RBAC', l: 'backend' }],
      [{ id: 'chat', t: 'File chat', s: 'LLM', l: 'ai' }, { id: 'stripe', t: 'Stripe', s: 'subscriptions', l: 'backend' }],
      [{ id: 'files', t: 'Uploaded files', s: 'per tenant', l: 'data' }],
    ],
    edges: [['team', 'app'], ['app', 'api'], ['api', 'chat'], ['api', 'stripe'], ['chat', 'files']],
    base: 'Docker on Google Cloud Run',
  },
};

/* ---------------- layout ----------------
   The SVG is drawn at 1:1 with its container (viewBox width = rendered width), so the
   sizes below are real on-screen pixels. Text is measured with the page's own fonts. */
const T_SIZE = 14, S_SIZE = 12;          // title / subtitle font size (px)
const T_LH = 19, S_LH = 16, TS_GAP = 4;  // line heights and title→subtitle gap
const PAD_X = 14, PAD_Y = 14;            // inner padding of a node
const ARROW = 7;                         // arrowhead length
const T_FONT = `600 ${T_SIZE}px "Geist Variable", system-ui, sans-serif`;
const S_FONT = `500 ${S_SIZE}px "Geist Mono Variable", ui-monospace, monospace`;

interface Box { x: number; y: number; w: number; h: number; n: DNode; stage: number; lines: string[]; subs: string[] }

let ctx: CanvasRenderingContext2D | null = null;
function textW(text: string, font: string) {
  ctx ??= document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * (font === T_FONT ? 7.8 : 7.3);
  ctx.font = font;
  return ctx.measureText(text).width;
}
/** Word-wraps to the given width; a single word that is still too wide is broken by characters. */
function wrap(text: string, max: number, font: string): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (textW(next, font) <= max) { line = next; continue; }
    if (line) out.push(line);
    if (textW(word, font) <= max) { line = word; continue; }
    let part = '';
    for (const ch of word) {
      if (textW(part + ch, font) > max && part) { out.push(part); part = ch; } else part += ch;
    }
    line = part;
  }
  if (line) out.push(line);
  return out;
}
function measureNode(nd: DNode, w: number) {
  const inner = w - PAD_X * 2 - 2; // 2px safety margin for anti-aliasing and font rounding
  const lines = wrap(nd.t, inner, T_FONT);
  const subs = nd.s ? wrap(nd.s, inner, S_FONT) : [];
  const content = lines.length * T_LH + (subs.length ? TS_GAP + subs.length * S_LH : 0);
  return { nd, lines, subs, h: content + PAD_Y * 2 };
}

const STAGE_GAP_Y = 30;  // between stacked nodes in the wide layout
const ROW_GAP_Y = 46;    // between rows on phones: room for an arrowhead and a travelling dot
const ROW_GAP_X = 34;    // between nodes side by side on phones
const MIN_COL = 150;     // narrowest column a left-to-right layout may use

/** The footer band: its label wraps to fit, centred, with the same side padding as a node. */
const BAND_PAD_Y = 10, BAND_GAP = 16, BAND_TRACK = 0.04 * S_SIZE; // .db text letter-spacing
function bandLines(text: string, W: number): string[] {
  const max = W - 28 - PAD_X * 2;
  const fits = (t: string) => textW(t, S_FONT) + BAND_TRACK * t.length <= max;
  if (fits(text)) return [text];
  // break at the "·" separators first, then between words
  const greedy = (parts: string[], sep: string) => {
    const out: string[] = []; let cur = '';
    for (const w of parts) {
      const next = cur ? `${cur}${sep}${w}` : w;
      if (cur && !fits(next)) { out.push(cur); cur = w; } else cur = next;
    }
    return cur ? [...out, cur] : out;
  };
  const bySep = greedy(text.split(' · '), ' · ');
  return bySep.every(fits) ? bySep : greedy(text.split(' '), ' ');
}
const bandH = (lines: number) => lines * S_LH + BAND_PAD_Y * 2;

function layout(stages: DNode[][], W: number, vertical: boolean, band: string[] | null) {
  const pad = 14;
  const boxes = new Map<string, Box>();
  let H = 0;
  if (!vertical) {
    const n = stages.length, colW = (W - pad * 2) / n;
    const nw = Math.min(210, colW - 44); // ≥ 44px between columns for the connectors
    const cols = stages.map(st => st.map(nd => measureNode(nd, nw)));
    const tall = cols.map(c => c.reduce((s, b) => s + b.h, 0) + STAGE_GAP_Y * (c.length - 1));
    const inner = Math.max(...tall);
    H = inner + pad * 2;
    cols.forEach((c, i) => {
      let y = pad + (inner - tall[i]) / 2;
      const cx = pad + colW * (i + 0.5);
      for (const b of c) { boxes.set(b.nd.id, { x: cx - nw / 2, y, w: nw, h: b.h, n: b.nd, stage: i, lines: b.lines, subs: b.subs }); y += b.h + STAGE_GAP_Y; }
    });
  } else {
    let y = pad;
    stages.forEach((st, i) => {
      const per = Math.min(st.length, 2);
      const nw = Math.min(per === 1 ? 300 : 240, (W - pad * 2 - ROW_GAP_X * (per - 1)) / per);
      for (let r = 0; r < st.length; r += per) {
        const row = st.slice(r, r + per).map(nd => measureNode(nd, nw));
        const rh = Math.max(...row.map(b => b.h));
        const rowW = row.length * nw + (row.length - 1) * ROW_GAP_X;
        row.forEach((b, k) => boxes.set(b.nd.id, { x: (W - rowW) / 2 + k * (nw + ROW_GAP_X), y: y + (rh - b.h) / 2, w: nw, h: b.h, n: b.nd, stage: i, lines: b.lines, subs: b.subs }));
        y += rh + ROW_GAP_Y;
      }
    });
    H = y - ROW_GAP_Y + pad;
  }
  if (band) H += bandH(band.length) + BAND_GAP;
  return { boxes, H };
}

/** A cubic from p0 to p3, measured by sampling; straight runs are added by the caller. */
function cubicLen(p: number[]): number {
  let len = 0, px = p[0], py = p[1];
  for (let i = 1; i <= 24; i++) {
    const t = i / 24, u = 1 - t;
    const x = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6];
    const y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7];
    len += Math.hypot(x - px, y - py); px = x; py = y;
  }
  return len;
}

/** A connector from edge to edge, and its length. The path ends exactly on the target's border, where the arrowhead's tip sits. */
function edgePath(a: Box, b: Box, vertical: boolean): { d: string; len: number } {
  const xApart = b.x >= a.x + a.w || a.x >= b.x + b.w;
  const yApart = b.y >= a.y + a.h || a.y >= b.y + b.h;
  const across = vertical ? !yApart && xApart : xApart;
  const f = (v: number) => v.toFixed(1);
  if (across) {
    const dir = b.x > a.x ? 1 : -1;
    const x1 = dir > 0 ? a.x + a.w : a.x, x2 = dir > 0 ? b.x : b.x + b.w;
    const y1 = a.y + a.h / 2, y2 = b.y + b.h / 2;
    if (Math.abs(y2 - y1) < 0.5) return { d: `M${f(x1)} ${f(y1)}H${f(x2)}`, len: Math.abs(x2 - x1) };
    // the last stretch runs straight into the target, so the arrowhead points along the edge
    const xs = x2 - dir * ARROW, k = (xs - x1) / 2;
    return {
      d: `M${f(x1)} ${f(y1)}C${f(x1 + k)} ${f(y1)} ${f(xs - k)} ${f(y2)} ${f(xs)} ${f(y2)}H${f(x2)}`,
      len: cubicLen([x1, y1, x1 + k, y1, xs - k, y2, xs, y2]) + ARROW,
    };
  }
  const dir = b.y > a.y ? 1 : -1;
  const y1 = dir > 0 ? a.y + a.h : a.y, y2 = dir > 0 ? b.y : b.y + b.h;
  const x1 = a.x + a.w / 2, x2 = b.x + b.w / 2;
  if (Math.abs(x2 - x1) < 0.5) return { d: `M${f(x1)} ${f(y1)}V${f(y2)}`, len: Math.abs(y2 - y1) };
  const ys = y2 - dir * ARROW, k = (ys - y1) / 2;
  return {
    d: `M${f(x1)} ${f(y1)}C${f(x1)} ${f(y1 + k)} ${f(x2)} ${f(ys - k)} ${f(x2)} ${f(ys)}V${f(y2)}`,
    len: cubicLen([x1, y1, x1, y1 + k, x2, ys - k, x2, ys]) + ARROW,
  };
}

/** How far a dot's centre stays from the source border, and from the target border (past the arrowhead). */
const DOT_CLEAR_START = 12, DOT_CLEAR_END = ARROW + 11, DOT_MIN_RUN = 10;

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

function render(key: string, spec: DSpec, W: number, vertical: boolean, motion: boolean): string {
  const g = vertical && spec.narrow ? spec.narrow : spec;
  const band = spec.base ? bandLines(spec.base, W) : null;
  const { boxes, H } = layout(g.stages, W, vertical, band);
  const arrow = `dg-arrow-${key}`;
  let edges = '', packets = '', nodes = '';
  g.edges.forEach(([from, to], k) => {
    const a = boxes.get(from)!, b = boxes.get(to)!;
    const { d, len } = edgePath(a, b, vertical);
    edges += `<path class="de" d="${d}" pathLength="1" marker-end="url(#${arrow})" style="--d:${b.stage * 120 + 200}ms" />`;
    // The dot only travels the middle of the edge: it appears clear of one node and vanishes before
    // the arrowhead, so it never sits on a border. Edges too short for that get no dot.
    const from0 = DOT_CLEAR_START / len, to0 = 1 - DOT_CLEAR_END / len;
    if (motion && (to0 - from0) * len >= DOT_MIN_RUN) {
      const begin = `${(a.stage * 0.55 + (k % 2) * 0.2).toFixed(2)}s`;
      const p0 = from0.toFixed(3), p1 = to0.toFixed(3);
      packets += `<circle class="dp" r="3" opacity="0" style="--c:${COLOR[b.n.l]}">`
        + `<animateMotion dur="2.6s" begin="${begin}" repeatCount="indefinite" path="${d}" keyPoints="${p0};${p1};${p1}" keyTimes="0;.62;1" calcMode="linear" />`
        + `<animate attributeName="opacity" dur="2.6s" begin="${begin}" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.08;.54;.62;1" />`
        + `</circle>`;
    }
  });
  let i = 0;
  for (const bx of boxes.values()) {
    const x = (bx.x + PAD_X).toFixed(1);
    const content = bx.lines.length * T_LH + (bx.subs.length ? TS_GAP + bx.subs.length * S_LH : 0);
    let y = bx.y + (bx.h - content) / 2; // title + subtitle block centred, equal top and bottom padding
    const tl = bx.lines.map(ln => { const c = y + T_LH / 2; y += T_LH; return `<tspan x="${x}" y="${c.toFixed(1)}">${esc(ln)}</tspan>`; }).join('');
    y += TS_GAP;
    const sl = bx.subs.map(ln => { const c = y + S_LH / 2; y += S_LH; return `<tspan x="${x}" y="${c.toFixed(1)}">${esc(ln)}</tspan>`; }).join('');
    nodes += `<g class="dn" style="--c:${COLOR[bx.n.l]};--d:${bx.stage * 120 + (i++ % 3) * 40}ms">`
      + `<rect x="${bx.x.toFixed(1)}" y="${bx.y.toFixed(1)}" width="${bx.w.toFixed(1)}" height="${bx.h.toFixed(1)}" rx="12" />`
      + `<text class="dn__t" dominant-baseline="central">${tl}</text>`
      + (sl ? `<text class="dn__s" dominant-baseline="central">${sl}</text>` : '')
      + `</g>`;
  }
  let base = '';
  if (band) {
    const bh = bandH(band.length), by = H - 12 - bh;
    const lines = band.map((t, j) => `<tspan x="${W / 2}" y="${(by + BAND_PAD_Y + S_LH * (j + 0.5)).toFixed(1)}">${esc(t)}</tspan>`).join('');
    base = `<g class="db" style="--d:${g.stages.length * 120 + 200}ms"><rect x="14" y="${by.toFixed(1)}" width="${W - 28}" height="${bh}" rx="10" /><text text-anchor="middle" dominant-baseline="central">${lines}</text></g>`;
  }
  const defs = `<defs><marker id="${arrow}" class="da" viewBox="0 0 ${ARROW} ${ARROW}" refX="${ARROW}" refY="${ARROW / 2}" markerWidth="${ARROW}" markerHeight="${ARROW}" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L${ARROW} ${ARROW / 2}L0 ${ARROW}z" /></marker></defs>`;
  return `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" width="${W}" height="${H.toFixed(0)}" aria-hidden="true" focusable="false">${defs}${base}<g class="dg__edges">${edges}</g><g class="dg__packets">${packets}</g>${nodes}</svg>`;
}

/** Builds each diagram as it approaches the viewport and plays it only while visible. */
export function initDiagrams(reduced: boolean) {
  const figs = document.querySelectorAll<HTMLElement>('[data-diagram]');
  if (!figs.length) return;
  const state = new WeakMap<HTMLElement, number>();
  let fontsReady = false;
  const pending = new Set<HTMLElement>();
  const build = (fig: HTMLElement) => {
    if (!fontsReady) { pending.add(fig); return; } // measuring before the fonts load would mis-size the nodes
    const key = fig.dataset.diagram!;
    const spec = DIAGRAMS[key];
    const canvas = fig.querySelector<HTMLElement>('.dg__canvas')!;
    const w = Math.floor(canvas.clientWidth);
    if (!spec || w < 120 || state.get(fig) === w) return;
    state.set(fig, w);
    const vertical = w < spec.stages.length * MIN_COL + 28;
    canvas.innerHTML = render(key, spec, w, vertical, !reduced);
    const svg = canvas.querySelector('svg')!;
    if (!fig.classList.contains('is-live')) svg.pauseAnimations?.();
  };
  Promise.all([document.fonts.load(T_FONT), document.fonts.load(S_FONT)]).catch(() => {}).then(() => {
    fontsReady = true;
    pending.forEach(build);
    pending.clear();
  });

  const near = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { build(e.target as HTMLElement); near.unobserve(e.target); }
  }, { rootMargin: '600px 0px' });
  const live = new IntersectionObserver(entries => {
    for (const e of entries) {
      const fig = e.target as HTMLElement;
      if (e.isIntersecting && !fig.querySelector('svg')) build(fig);
      const svg = fig.querySelector('svg');
      fig.classList.toggle('is-live', e.isIntersecting);
      if (e.isIntersecting) { fig.classList.add('is-in'); svg?.unpauseAnimations?.(); }
      else svg?.pauseAnimations?.();
    }
  }, { threshold: 0.2 });
  figs.forEach(f => { near.observe(f); live.observe(f); });

  // Rebuild on any width change, so the drawing stays at 1:1 and text keeps its real size.
  let t = 0;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(() => figs.forEach(f => { if (f.querySelector('svg')) build(f); }), 150);
  });
}
