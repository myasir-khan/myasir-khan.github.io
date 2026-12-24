/**
 * Animated architecture diagrams for the project showcases.
 * Each diagram is a small spec (stages of nodes + edges) using only components the
 * resumes name for that project. The same spec is laid out left-to-right on wide
 * screens and top-to-bottom on phones, drawn as SVG, and built only when it nears
 * the viewport. Request "packets" travel the edges while the diagram is on screen.
 */
import type { LayerId } from './data';

interface DNode { id: string; t: string; s?: string; l: LayerId }
interface DSpec { stages: DNode[][]; edges: [string, string][]; base?: string; label: string }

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

/* ---------------- layout ---------------- */
interface Box { x: number; y: number; w: number; h: number; n: DNode; stage: number; lines: string[]; subs: string[] }
const CW_T = 7.4; // approx. title glyph width at 13.5px

function wrap(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const words = text.split(' ');
  let a = '';
  for (let k = 0; k < words.length; k++) {
    const next = a ? `${a} ${words[k]}` : words[k];
    if (next.length > max && a) return [a, words.slice(k).join(' ')];
    a = next;
  }
  return [a];
}
const CW_S = 6.4; // approx. mono glyph width at 10.5px
function nodeH(lines: number, subs: number) { return 18 + lines * 17 + subs * 14; }
function measureNode(nd: DNode, nw: number) {
  const lines = wrap(nd.t, Math.floor((nw - 30) / CW_T));
  const subs = nd.s ? wrap(nd.s, Math.floor((nw - 22) / CW_S)) : [];
  return { nd, lines, subs, h: nodeH(lines.length, subs.length) };
}

function layout(spec: DSpec, W: number, vertical: boolean) {
  const pad = 14, gap = 12;
  const boxes = new Map<string, Box>();
  let H = 0;
  if (!vertical) {
    const n = spec.stages.length, colW = (W - pad * 2) / n;
    const nw = Math.min(190, colW - 26);
    const tall: number[] = [];
    const cols = spec.stages.map(st => st.map(nd => measureNode(nd, nw)));
    cols.forEach(c => tall.push(c.reduce((s, b) => s + b.h, 0) + gap * 2 * (c.length - 1)));
    const inner = Math.max(...tall);
    H = inner + pad * 2 + 10;
    cols.forEach((c, i) => {
      let y = pad + 5 + (inner - tall[i]) / 2;
      const cx = pad + colW * (i + 0.5);
      for (const b of c) { boxes.set(b.nd.id, { x: cx - nw / 2, y, w: nw, h: b.h, n: b.nd, stage: i, lines: b.lines, subs: b.subs }); y += b.h + gap * 2; }
    });
  } else {
    let y = pad;
    spec.stages.forEach((st, i) => {
      const per = Math.min(st.length, 2);
      const nw = Math.min(250, (W - pad * 2 - gap * (per - 1)) / per);
      for (let r = 0; r < st.length; r += per) {
        const row = st.slice(r, r + per).map(nd => measureNode(nd, nw));
        const rh = Math.max(...row.map(b => b.h));
        const rowW = row.length * nw + (row.length - 1) * gap;
        row.forEach((b, k) => boxes.set(b.nd.id, { x: (W - rowW) / 2 + k * (nw + gap), y: y + (rh - b.h) / 2, w: nw, h: b.h, n: b.nd, stage: i, lines: b.lines, subs: b.subs }));
        y += rh + gap;
      }
      y += 26;
    });
    H = y - 26 - gap + pad;
  }
  if (spec.base) H += 50;
  return { boxes, H };
}

function edgePath(a: Box, b: Box): string {
  const acx = a.x + a.w / 2, acy = a.y + a.h / 2, bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;
  if (Math.abs(bcx - acx) > (a.w + b.w) / 2 - 4) {
    const dir = bcx > acx ? 1 : -1;
    const x1 = acx + dir * a.w / 2, x2 = bcx - dir * b.w / 2, k = (x2 - x1) / 2;
    return `M${x1.toFixed(1)} ${acy.toFixed(1)}C${(x1 + k).toFixed(1)} ${acy.toFixed(1)} ${(x2 - k).toFixed(1)} ${bcy.toFixed(1)} ${x2.toFixed(1)} ${bcy.toFixed(1)}`;
  }
  const dir = bcy > acy ? 1 : -1;
  const y1 = acy + dir * a.h / 2, y2 = bcy - dir * b.h / 2, k = (y2 - y1) / 2;
  return `M${acx.toFixed(1)} ${y1.toFixed(1)}C${acx.toFixed(1)} ${(y1 + k).toFixed(1)} ${bcx.toFixed(1)} ${(y2 - k).toFixed(1)} ${bcx.toFixed(1)} ${y2.toFixed(1)}`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

function render(spec: DSpec, W: number, vertical: boolean, motion: boolean): string {
  const { boxes, H } = layout(spec, W, vertical);
  let edges = '', packets = '', nodes = '';
  spec.edges.forEach(([f, t], k) => {
    const a = boxes.get(f)!, b = boxes.get(t)!;
    const d = edgePath(a, b);
    edges += `<path class="de" d="${d}" pathLength="1" style="--d:${(b.stage * 120 + 200)}ms" />`;
    if (motion) {
      const dur = 2.6;
      const begin = (a.stage * 0.55 + (k % 2) * 0.2).toFixed(2);
      packets += `<circle class="dp" r="3.4" style="--c:${COLOR[b.n.l]}"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${d}" keyPoints="0;1;1" keyTimes="0;.62;1" calcMode="linear" /></circle>`;
    }
  });
  let i = 0;
  for (const bx of boxes.values()) {
    const ty = bx.y + 19 + 12;
    const title = bx.lines.map((ln, k) => `<tspan x="${(bx.x + 12).toFixed(1)}" y="${(ty + k * 17).toFixed(1)}">${esc(ln)}</tspan>`).join('');
    const sub = bx.subs.length ? `<text class="dn__s">${bx.subs.map((ln, k) => `<tspan x="${(bx.x + 12).toFixed(1)}" y="${(ty + bx.lines.length * 17 + 1 + k * 14).toFixed(1)}">${esc(ln)}</tspan>`).join('')}</text>` : '';
    nodes += `<g class="dn" style="--c:${COLOR[bx.n.l]};--d:${bx.stage * 120 + (i++ % 3) * 40}ms">
      <rect x="${bx.x.toFixed(1)}" y="${bx.y.toFixed(1)}" width="${bx.w.toFixed(1)}" height="${bx.h.toFixed(1)}" rx="12" />
      <circle class="dn__dot" cx="${(bx.x + bx.w - 13).toFixed(1)}" cy="${(bx.y + 13).toFixed(1)}" r="3" />
      <text class="dn__t">${title}</text>${sub}</g>`;
  }
  const base = spec.base
    ? `<g class="db" style="--d:${spec.stages.length * 120 + 200}ms"><rect x="14" y="${H - 44}" width="${W - 28}" height="32" rx="10" /><text x="${W / 2}" y="${H - 23.5}" text-anchor="middle">${esc(spec.base)}</text></g>`
    : '';
  return `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" width="${W}" height="${H.toFixed(0)}" aria-hidden="true" focusable="false">${base}<g class="dg__edges">${edges}</g><g>${packets}</g>${nodes}</svg>`;
}

/** Builds each diagram as it approaches the viewport and plays it only while visible. */
export function initDiagrams(reduced: boolean) {
  const figs = document.querySelectorAll<HTMLElement>('[data-diagram]');
  if (!figs.length) return;
  const state = new WeakMap<HTMLElement, { w: number; vertical: boolean }>();
  const build = (fig: HTMLElement) => {
    const spec = DIAGRAMS[fig.dataset.diagram!];
    const canvas = fig.querySelector<HTMLElement>('.dg__canvas')!;
    const w = Math.round(canvas.clientWidth);
    if (!spec || w < 120) return;
    const vertical = w < 560;
    const prev = state.get(fig);
    if (prev && prev.vertical === vertical && Math.abs(prev.w - w) < 24) return;
    state.set(fig, { w, vertical });
    canvas.innerHTML = render(spec, w, vertical, !reduced);
    const svg = canvas.querySelector('svg')!;
    if (!fig.classList.contains('is-live')) svg.pauseAnimations?.();
  };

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

  let t = 0;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(() => figs.forEach(f => { if (f.querySelector('svg')) build(f); }), 200);
  });
}
