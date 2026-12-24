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

/** One node: box plus title and subtitle, centred as a block, every line starting PAD_X in. */
function nodeSvg(bx: Box, delay: number): string {
  const x = (bx.x + PAD_X).toFixed(1);
  const content = bx.lines.length * T_LH + (bx.subs.length ? TS_GAP + bx.subs.length * S_LH : 0);
  let y = bx.y + (bx.h - content) / 2; // equal top and bottom padding
  const tl = bx.lines.map(ln => { const c = y + T_LH / 2; y += T_LH; return `<tspan x="${x}" y="${c.toFixed(1)}">${esc(ln)}</tspan>`; }).join('');
  y += TS_GAP;
  const sl = bx.subs.map(ln => { const c = y + S_LH / 2; y += S_LH; return `<tspan x="${x}" y="${c.toFixed(1)}">${esc(ln)}</tspan>`; }).join('');
  return `<g class="dn" style="--c:${COLOR[bx.n.l]};--d:${delay}ms">`
    + `<rect x="${bx.x.toFixed(1)}" y="${bx.y.toFixed(1)}" width="${bx.w.toFixed(1)}" height="${bx.h.toFixed(1)}" rx="12" />`
    + `<text class="dn__t" dominant-baseline="central">${tl}</text>`
    + (sl ? `<text class="dn__s" dominant-baseline="central">${sl}</text>` : '')
    + `</g>`;
}

/** An arrowhead marker; auto-start-reverse lets the same marker sit on either end of a path. */
const markerSvg = (id: string, cls: string) =>
  `<marker id="${id}" class="${cls}" viewBox="0 0 ${ARROW} ${ARROW}" refX="${ARROW}" refY="${ARROW / 2}" markerWidth="${ARROW}" markerHeight="${ARROW}" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L${ARROW} ${ARROW / 2}L0 ${ARROW}z" /></marker>`;

/** A travelling dot that keeps clear of both ends of a path (see DOT_CLEAR_*); reverse runs it end to start. */
function packetSvg(d: string, len: number, color: string, begin: number, reverse = false): string {
  const from0 = DOT_CLEAR_START / len, to0 = 1 - DOT_CLEAR_END / len;
  if ((to0 - from0) * len < DOT_MIN_RUN) return '';
  const [a, b] = reverse ? [1 - from0, 1 - to0] : [from0, to0];
  const p0 = a.toFixed(3), p1 = b.toFixed(3), t = `${begin.toFixed(2)}s`;
  return `<circle class="dp" r="3" opacity="0" style="--c:${color}">`
    + `<animateMotion dur="2.6s" begin="${t}" repeatCount="indefinite" path="${d}" keyPoints="${p0};${p1};${p1}" keyTimes="0;.62;1" calcMode="linear" />`
    + `<animate attributeName="opacity" dur="2.6s" begin="${t}" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.08;.54;.62;1" />`
    + `</circle>`;
}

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
  for (const bx of boxes.values()) nodes += nodeSvg(bx, bx.stage * 120 + (i++ % 3) * 40);
  let base = '';
  if (band) {
    const bh = bandH(band.length), by = H - 12 - bh;
    const lines = band.map((t, j) => `<tspan x="${W / 2}" y="${(by + BAND_PAD_Y + S_LH * (j + 0.5)).toFixed(1)}">${esc(t)}</tspan>`).join('');
    base = `<g class="db" style="--d:${g.stages.length * 120 + 200}ms"><rect x="14" y="${by.toFixed(1)}" width="${W - 28}" height="${bh}" rx="10" /><text text-anchor="middle" dominant-baseline="central">${lines}</text></g>`;
  }
  const defs = `<defs>${markerSvg(arrow, 'da')}</defs>`;
  return `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" width="${W}" height="${H.toFixed(0)}" aria-hidden="true" focusable="false">${defs}${base}<g class="dg__edges">${edges}</g><g class="dg__packets">${packets}</g>${nodes}</svg>`;
}

/* ---------------- AI Agent for Fleet Monitoring: a hand-placed diagram ----------------
   Two services in containers (the Fleet platform and the AI agent), joined by signed
   requests, with the agent reading the fleet database read-only. Wide screens use two
   columns; phones stack everything and run the two cross-service lines down side lanes,
   so no line ever passes over a title or a label. */
const F_NODES: Record<string, DNode> = {
  web: { id: 'web', t: 'Web browser', s: 'fleet users', l: 'frontend' },
  chat: { id: 'chat', t: 'Telegram / WhatsApp', s: 'same users, on phone', l: 'frontend' },
  fe: { id: 'fe', t: 'Frontend (React)', s: 'AI agent screen, settings', l: 'frontend' },
  be: { id: 'be', t: 'Backend (Node.js)', s: 'login, roles, agent API', l: 'backend' },
  fdb: { id: 'fdb', t: 'Fleet database', s: 'fleet, users, devices', l: 'data' },
  bus: { id: 'bus', t: 'Buses and routers', s: 'send GPS, status', l: 'cloud' },
  ch: { id: 'ch', t: 'Channels', s: 'Telegram, WhatsApp webhooks', l: 'backend' },
  ag: { id: 'ag', t: 'Agent', s: 'understands, answers', l: 'ai' },
  adb: { id: 'adb', t: 'Agent DB', s: 'chats, links', l: 'data' },
  llm: { id: 'llm', t: 'LLM', s: 'Claude, Gemini', l: 'ai' },
};
const SIGNED = '#A78BFA', READONLY = '#34D399';
const G_PAD = 16, G_HEAD_GAP = 12, G_IN_GAP = 40, F_GAP = 46, CORNER = 10;
const PILL_H = 26, PILL_PX = 11;
const L_FONT = `450 13px "Geist Variable", system-ui, sans-serif`, L_LH = 18; // legend text
const MONO_TRACK = 0.04 * S_SIZE;

type Pt = [number, number];
interface Rect { x: number; y: number; w: number; h: number }

/** An orthogonal polyline with rounded corners, and its exact length. */
function polyPath(pts: Pt[]): { d: string; len: number } {
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`, len = 0;
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
    len += Math.hypot(x1 - x0, y1 - y0);
    if (k === pts.length - 1) { d += `L${f(x1)} ${f(y1)}`; break; }
    const [x2, y2] = pts[k + 1];
    const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1);
    const r = Math.min(CORNER, l1 / 2, l2 / 2);
    const u1: Pt = [(x1 - x0) / l1, (y1 - y0) / l1], u2: Pt = [(x2 - x1) / l2, (y2 - y1) / l2];
    const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
    d += `L${f(x1 - u1[0] * r)} ${f(y1 - u1[1] * r)}A${f(r)} ${f(r)} 0 0 ${sweep} ${f(x1 + u2[0] * r)} ${f(y1 + u2[1] * r)}`;
    len -= r * (2 - Math.PI / 2);
  }
  return { d, len };
}

function renderFleet(key: string, W: number, motion: boolean): string {
  const vertical = W < 720;
  const boxes = new Map<string, Box>();
  const groups: (Rect & { t: string; c: string; stage: number })[] = [];
  /** Places nodes in one row at equal height (the tallest one's), so side-by-side boxes line up. */
  const row = (items: [string, number, number][], y: number, stage: number) => {
    const m = items.map(([id, , w]) => measureNode(F_NODES[id], w));
    const h = Math.max(64, ...m.map(b => b.h));
    items.forEach(([id, x, w], k) => boxes.set(id, { x, y, w, h, n: F_NODES[id], stage, lines: m[k].lines, subs: m[k].subs }));
    return h;
  };
  const B = (id: string) => boxes.get(id)!;
  const headH = PAD_Y + T_LH + G_HEAD_GAP;
  /** A container holding two stacked nodes; returns its height. */
  const group = (t: string, c: string, x: number, w: number, y: number, a: string, b: string, stage: number) => {
    const nx = x + G_PAD, nw = w - G_PAD * 2;
    const ha = row([[a, nx, nw]], y + headH, stage);
    const hb = row([[b, nx, nw]], y + headH + ha + G_IN_GAP, stage + 1);
    const h = headH + ha + G_IN_GAP + hb + G_PAD;
    groups.push({ x, y, w, h, t, c, stage });
    return h;
  };
  const pillW = (t: string) => textW(t, S_FONT) + MONO_TRACK * t.length + PILL_PX * 2;
  const pills: { t: string; c: string; x: number; y: number; w: number }[] = [];
  const pillSigned = 'signed requests', pillRO = 'read-only';

  let H = 0, legend: Rect, lanes: [number, number] = [0, 0];
  if (!vertical) {
    const pad = 20;
    const colW = Math.min(400, (W - pad * 2 - 200) / 2);
    const gap = Math.min(260, W - pad * 2 - colW * 2);
    const L = (W - colW * 2 - gap) / 2, R = L + colW + gap, nw = colW - G_PAD * 2;
    let y = pad;
    y += row([['web', L + G_PAD, nw], ['chat', R + G_PAD, nw]], y, 0) + F_GAP;
    const gh = Math.max(
      group('Fleet platform', READONLY, L, colW, y, 'fe', 'be', 1),
      group('AI agent · Cloud Run', COLOR.ai, R, colW, y, 'ch', 'ag', 1),
    );
    groups.forEach(g => (g.h = gh));
    y += gh + F_GAP;
    const half = (nw - 20) / 2;
    y += row([['fdb', L + G_PAD, nw], ['adb', R + G_PAD, half], ['llm', R + G_PAD + half + 20, half]], y, 3) + F_GAP;
    const hb = row([['bus', L + G_PAD, nw]], y, 4);
    legend = { x: R + G_PAD, y, w: nw, h: 0 };
    H = y + hb;
  } else {
    const pad = 6, laneL = pad + 6, laneR = W - pad - 6;
    const gx = laneL + 14, gw = laneR - 14 - gx, nx = gx + G_PAD, nw = gw - G_PAD * 2;
    let y = pad + 8;
    y += row([['web', nx, nw]], y, 0) + F_GAP;
    y += group('Fleet platform', READONLY, gx, gw, y, 'fe', 'be', 1) + F_GAP;
    y += row([['fdb', nx, nw]], y, 3) + F_GAP;
    y += row([['bus', nx, nw]], y, 4);
    // the two cross-service lines run down the side lanes; their labels sit in this gap, beside their lane
    const ws = pillW(pillSigned), wr = pillW(pillRO);
    const sideBySide = ws + wr + 16 + 24 <= laneR - laneL;
    const py = y + 18;
    pills.push({ t: pillSigned, c: SIGNED, x: laneR - 8 - ws, y: py, w: ws });
    pills.push({ t: pillRO, c: READONLY, x: laneL + 8, y: sideBySide ? py : py + PILL_H + 10, w: wr });
    y = (sideBySide ? py + PILL_H : py + PILL_H * 2 + 10) + 18;
    y += row([['chat', nx, nw]], y, 5) + F_GAP;
    y += group('AI agent · Cloud Run', COLOR.ai, gx, gw, y, 'ch', 'ag', 6) + F_GAP;
    // the side lanes end at the agent, so this last row can use the container's full width
    const half = (gw - 14) / 2;
    y += row([['adb', gx, half], ['llm', gx + half + 14, half]], y, 8) + 30;
    legend = { x: gx, y, w: gw, h: 0 };
    H = y;
    lanes = [laneL, laneR];
  }

  // ---- edges
  type Kind = 'plain' | 'signed' | 'ro';
  const edges: { pts: Pt[]; kind: Kind; color: string; stage: number }[] = [];
  const cx = (b: Box) => b.x + b.w / 2, cy = (b: Box) => b.y + b.h / 2, bot = (b: Box) => b.y + b.h, right = (b: Box) => b.x + b.w;
  /** A line entering a container from above keeps clear of the container's title. */
  const entryX = (g: { x: number; t: string }, a: Box, b: Box) => {
    const clear = g.x + G_PAD + textW(g.t, T_FONT) + 16;
    return Math.min(Math.max(cx(b), clear), Math.min(right(a), right(b)) - 20);
  };
  const down = (a: string, b: string, x?: number) => { const A = B(a), Bb = B(b), X = x ?? cx(Bb); edges.push({ pts: [[X, bot(A)], [X, Bb.y]], kind: 'plain', color: COLOR[Bb.n.l], stage: Bb.stage }); };
  const [gFleet, gAgent] = groups;
  down('web', 'fe', entryX(gFleet, B('web'), B('fe')));
  down('fe', 'be');
  down('be', 'fdb');
  edges.push({ pts: [[cx(B('fdb')), B('bus').y], [cx(B('fdb')), bot(B('fdb'))]], kind: 'plain', color: COLOR.data, stage: 4 });
  down('chat', 'ch', entryX(gAgent, B('chat'), B('ch')));
  down('ch', 'ag');
  down('ag', 'adb', cx(B('adb')));
  down('ag', 'llm', cx(B('llm')));
  const be = B('be'), ag = B('ag'), fdb = B('fdb');
  if (!vertical) {
    const xm = (gFleet.x + gFleet.w + gAgent.x) / 2;
    const ys = ag.y + ag.h * 0.36, yd = ag.y + ag.h * 0.74;
    edges.push({ pts: [[right(be), ys], [ag.x, ys]], kind: 'signed', color: SIGNED, stage: 2 });
    edges.push({ pts: [[right(fdb), cy(fdb)], [xm, cy(fdb)], [xm, yd], [ag.x, yd]], kind: 'ro', color: READONLY, stage: 3 });
    const ws = pillW(pillSigned), wr = pillW(pillRO);
    pills.push({ t: pillSigned, c: SIGNED, x: xm - ws / 2, y: ys - 10 - PILL_H, w: ws });
    pills.push({ t: pillRO, c: READONLY, x: (right(fdb) + xm) / 2 - wr / 2, y: cy(fdb) + 10, w: wr });
  } else {
    const [laneL, laneR] = lanes;
    edges.push({ pts: [[right(be), cy(be)], [laneR, cy(be)], [laneR, cy(ag)], [right(ag), cy(ag)]], kind: 'signed', color: SIGNED, stage: 2 });
    edges.push({ pts: [[fdb.x, cy(fdb)], [laneL, cy(fdb)], [laneL, cy(ag)], [ag.x, cy(ag)]], kind: 'ro', color: READONLY, stage: 3 });
  }

  // ---- legend: the two design decisions, wrapped to the space left for it
  const glyphW = 34, textX = legend.x + glyphW + 12, maxW = legend.x + legend.w - textX;
  const items: [Kind, string][] = [
    ['signed', 'Signed service-to-service requests between the backend and the agent'],
    ['ro', 'Read-only: the agent reads the fleet database, never writes'],
  ];
  let ly = legend.y + 6;
  let lg = `<text class="dlg__h" x="${legend.x.toFixed(1)}" y="${(ly + 8).toFixed(1)}" dominant-baseline="central">Design decisions</text>`;
  ly += 16 + 12;
  for (const [kind, text] of items) {
    const lines = wrap(text, maxW, L_FONT);
    const gy = ly + L_LH / 2, gx0 = legend.x, gx1 = legend.x + glyphW;
    lg += kind === 'signed'
      ? `<path class="dlg__g dlg__g--s" d="M${gx0 + ARROW} ${gy.toFixed(1)}H${gx1 - ARROW}" /><path class="dlg__a dlg__a--s" d="M${gx0} ${gy.toFixed(1)}l${ARROW} -3.5v7zM${gx1} ${gy.toFixed(1)}l-${ARROW} -3.5v7z" />`
      : `<path class="dlg__g dlg__g--r" d="M${gx0} ${gy.toFixed(1)}H${gx1 - ARROW}" /><path class="dlg__a dlg__a--r" d="M${gx1} ${gy.toFixed(1)}l-${ARROW} -3.5v7z" />`;
    lg += `<text class="dlg__t">${lines.map((ln, j) => `<tspan x="${textX.toFixed(1)}" y="${(ly + L_LH * (j + 0.5)).toFixed(1)}" dominant-baseline="central">${esc(ln)}</tspan>`).join('')}</text>`;
    ly += lines.length * L_LH + 12;
  }
  legend.h = ly - 12 - legend.y;
  H = Math.max(H, legend.y + legend.h) + (vertical ? 16 : 20);

  // ---- draw
  const mk = { plain: `dg-arrow-${key}`, signed: `dg-arrow-${key}-s`, ro: `dg-arrow-${key}-r` };
  const defs = `<defs>${markerSvg(mk.plain, 'da')}${markerSvg(mk.signed, 'da da--s')}${markerSvg(mk.ro, 'da da--r')}</defs>`;
  let gsvg = '', esvg = '', psvg = '', nsvg = '', lsvg = '';
  for (const g of groups) {
    gsvg += `<g class="dgg" style="--c:${g.c};--d:${g.stage * 120}ms"><rect x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.w.toFixed(1)}" height="${g.h.toFixed(1)}" rx="18" />`
      + `<text class="dgg__t" x="${(g.x + G_PAD).toFixed(1)}" y="${(g.y + PAD_Y + T_LH / 2).toFixed(1)}" dominant-baseline="central">${esc(g.t)}</text></g>`;
  }
  edges.forEach((e, k) => {
    const { d, len } = polyPath(e.pts);
    const delay = `--d:${e.stage * 120 + 200}ms`;
    if (e.kind === 'ro') esvg += `<path class="de de--ro" d="${d}" marker-end="url(#${mk.ro})" style="${delay}" />`;
    else esvg += `<path class="de${e.kind === 'signed' ? ' de--signed' : ''}" d="${d}" pathLength="1" ${e.kind === 'signed' ? `marker-start="url(#${mk.signed})" ` : ''}marker-end="url(#${mk[e.kind]})" style="${delay}" />`;
    if (!motion) return;
    const begin = e.stage * 0.45 + (k % 2) * 0.2;
    psvg += packetSvg(d, len, e.color, begin);
    if (e.kind === 'signed') psvg += packetSvg(d, len, e.color, begin + 1.3, true);
  });
  for (const p of pills) {
    lsvg += `<g class="dpill" style="--c:${p.c}"><rect x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" width="${p.w.toFixed(1)}" height="${PILL_H}" rx="${PILL_H / 2}" />`
      + `<text x="${(p.x + p.w / 2).toFixed(1)}" y="${(p.y + PILL_H / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central">${esc(p.t)}</text></g>`;
  }
  let i = 0;
  for (const bx of boxes.values()) nsvg += nodeSvg(bx, bx.stage * 120 + (i++ % 2) * 40);
  return `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" width="${W}" height="${H.toFixed(0)}" aria-hidden="true" focusable="false">${defs}${gsvg}<g class="dg__edges">${esvg}</g><g class="dg__packets">${psvg}</g>${nsvg}${lsvg}<g class="dlg">${lg}</g></svg>`;
}

/** Diagrams drawn by their own layout instead of the stage layout. */
const CUSTOM: Record<string, (key: string, W: number, motion: boolean) => string> = { fleet: renderFleet };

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
    const spec = DIAGRAMS[key], custom = CUSTOM[key];
    const canvas = fig.querySelector<HTMLElement>('.dg__canvas')!;
    const w = Math.floor(canvas.clientWidth);
    if ((!spec && !custom) || w < 120 || state.get(fig) === w) return;
    state.set(fig, w);
    canvas.innerHTML = custom ? custom(key, w, !reduced) : render(key, spec, w, w < spec.stages.length * MIN_COL + 28, !reduced);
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
