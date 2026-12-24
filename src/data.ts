/**
 * Single content source for the skill map. Everything here is taken from the four
 * resumes (the source of truth). No percentages, no invented metrics.
 */

export type LayerId = 'frontend' | 'backend' | 'data' | 'ai' | 'cloud';

export interface Skill {
  name: string;
  how: string;          // how I used it, in one line
  projects: string[];   // project ids from PROJECTS
}

export interface Layer {
  id: LayerId;
  label: string;
  short: string;
  blurb: string;
  color: string;        // concept files may override
  skills: Skill[];
}

export interface Project {
  id: string;
  name: string;
  where: string;
  line: string;
}

export const PROJECTS: Record<string, Project> = {
  disearch: { id: 'disearch', name: 'diSearch', where: 'Aretec Inc', line: 'Enterprise RAG search on Google Cloud Marketplace, 1,000+ active users, RBAC data domains and SSO.' },
  pensdown: { id: 'pensdown', name: 'PensDown', where: 'Aretec Inc', line: 'AI document generation with OpenAI LLMs; cut drafting time by 80%.' },
  context:  { id: 'context',  name: 'Context',  where: 'Aretec Inc', line: 'Multi-modal extraction with Google Video, Document, Vision AI and Speech-to-Text.' },
  evalai:   { id: 'evalai',   name: 'EvalAI',   where: 'Aretec Inc', line: 'Compliance-driven proposal evaluation for US federal agencies, full audit trail.' },
  wfp:      { id: 'wfp',      name: 'WFP evidence retrieval', where: 'Aretec Inc · UN WFP', line: 'NLP evidence-retrieval and evaluation-synthesis app for the UN World Food Programme.' },
  platform: { id: 'platform', name: 'Aretec platform', where: 'Aretec Inc', line: 'React + Node.js microservices migration (+40% scalability), 60% faster APIs, 99.9% uptime.' },
  jakmet:   { id: 'jakmet',   name: 'Jakmet AI', where: 'Freelance · Upwork', line: 'Multi-tenant file-chat AI app with RBAC and Stripe billing; 30% lower infra cost on Cloud Run.' },
  docai:    { id: 'docai',    name: 'Doc AI', where: 'Entrollics LLC', line: 'Document-ingestion pipeline for PDF, Word and scanned files: OCR, classification, extraction.' },
  mobility: { id: 'mobility', name: 'AI Agent for Fleet Monitoring', where: 'Private client · Italy', line: 'Full stack, AI agent and cloud deployments; users ask the agent from the web app, Telegram or WhatsApp.' },
  mach3bi:  { id: 'mach3bi',  name: 'Analytics dashboards', where: 'Mach3BI', line: 'Multi-tenant SaaS dashboards for 5,000+ users; 55% faster through bundle optimisation.' },
};

export const LAYERS: Layer[] = [
  {
    id: 'frontend', label: 'Frontend', short: 'FE', color: '#38BDF8',
    blurb: 'Interfaces people use every day: dashboards, editors and chat.',
    skills: [
      { name: 'React', how: 'Led the move to React + Node.js microservices; built real-time analytics dashboards.', projects: ['platform', 'jakmet', 'docai', 'mach3bi', 'mobility'] },
      { name: 'TypeScript', how: 'Typed front ends and services end to end.', projects: ['jakmet', 'mobility'] },
      { name: 'Next.js', how: 'Server-rendered React apps.', projects: [] },
      { name: 'Performance', how: 'Code-splitting, lazy loading and bundle work: 55% faster app.', projects: ['mach3bi'] },
      { name: 'Accessibility (WCAG)', how: 'Multi-tenant dashboards built to WCAG standards.', projects: ['mach3bi'] },
      { name: 'Real-time collaboration', how: 'Collaborative editing with multi-user review and approval.', projects: ['pensdown'] },
      { name: 'Tailwind CSS', how: 'Design systems and fast UI iteration.', projects: [] },
    ],
  },
  {
    id: 'backend', label: 'Backend', short: 'BE', color: '#A78BFA',
    blurb: 'APIs, gateways and services that hold the product together.',
    skills: [
      { name: 'Node.js', how: 'Core services, AI chatbot back ends and ingestion pipelines.', projects: ['platform', 'docai', 'jakmet', 'mobility'] },
      { name: 'Python', how: 'Backend services and LLM agents.', projects: ['mobility'] },
      { name: 'API gateways (REST / GraphQL)', how: 'Connected internal microservices with 100+ third-party APIs.', projects: ['platform'] },
      { name: 'Microservices', how: 'Architected the migration that improved scalability by 40%.', projects: ['platform'] },
      { name: 'RBAC & SSO', how: 'Role-based data domains and single sign-on for multi-tenant SaaS.', projects: ['disearch', 'context', 'jakmet'] },
      { name: 'Stripe billing', how: 'Subscription billing and tiered plans.', projects: ['jakmet', 'disearch'] },
      { name: 'Audit logging', how: 'Full audit trails meeting federal data-governance needs.', projects: ['evalai', 'context'] },
    ],
  },
  {
    id: 'data', label: 'Data', short: 'DB', color: '#34D399',
    blurb: 'Fast, governed storage and search.',
    skills: [
      { name: 'PostgreSQL', how: 'Query and API-layer tuning that cut average response time by 60%.', projects: ['platform', 'docai', 'context'] },
      { name: 'MongoDB', how: 'Hybrid MongoDB / PostgreSQL storage for multi-tenant SaaS.', projects: ['context'] },
      { name: 'Governed search', how: 'Search over structured and unstructured enterprise data with provenance.', projects: ['disearch'] },
      { name: 'Elasticsearch', how: 'Search and indexing.', projects: [] },
      { name: 'Redis', how: 'Caching and fast state.', projects: [] },
      { name: 'BigQuery', how: 'Analytics at warehouse scale.', projects: [] },
    ],
  },
  {
    id: 'ai', label: 'AI / LLM', short: 'AI', color: '#F472B6',
    blurb: 'LLM products shipped to production, not demos.',
    skills: [
      { name: 'RAG pipelines', how: 'LLMs combined with governed search, RBAC and data provenance.', projects: ['disearch'] },
      { name: 'OpenAI API', how: 'Outline generation, solicitation breakdown and first drafts.', projects: ['pensdown', 'jakmet'] },
      { name: 'AI agents', how: 'LLM-powered agents wired into a client\'s systems and data.', projects: ['mobility'] },
      { name: 'Claude', how: 'LLM behind the fleet-monitoring AI agent.', projects: ['mobility'] },
      { name: 'Gemini', how: 'LLM behind the fleet-monitoring AI agent.', projects: ['mobility'] },
      { name: 'LangGraph / LangChain', how: 'Agent orchestration.', projects: [] },
      { name: 'NLP', how: 'Evidence retrieval and evaluation synthesis for UN users.', projects: ['wfp'] },
      { name: 'Google Document AI', how: 'OCR, classification and structured extraction.', projects: ['docai', 'context'] },
      { name: 'Vision, Video & Speech AI', how: 'Multi-modal extraction from images, video and audio.', projects: ['context'] },
      { name: 'Prompt engineering', how: 'Persona-based instructions and drafting prompts.', projects: ['disearch', 'pensdown'] },
    ],
  },
  {
    id: 'cloud', label: 'Cloud / DevOps', short: 'OPS', color: '#FBBF24',
    blurb: 'Infrastructure and delivery that keep it all running.',
    skills: [
      { name: 'GCP', how: 'Production workloads, Cloud Run and Marketplace publishing.', projects: ['disearch', 'context', 'mobility', 'platform'] },
      { name: 'Docker & Kubernetes', how: 'Operated production workloads at a 99.9% uptime SLA.', projects: ['platform'] },
      { name: 'CI/CD (Jenkins, GitHub Actions)', how: 'Pipelines that cut deploys from 2 hours to 20 minutes.', projects: ['platform'] },
      { name: 'Cloud Run', how: 'Container deploys: cut infra cost 30% vs VMs; hosts the fleet-monitoring AI agent.', projects: ['jakmet', 'mobility'] },
      { name: 'Terraform', how: 'Infrastructure as code for GCP.', projects: ['mobility'] },
      { name: 'AWS', how: 'Cloud infrastructure alongside GCP.', projects: [] },
    ],
  },
];

/**
 * diSearch request walkthrough. A simplified illustration of the flow, using only
 * capabilities and tools the resumes attribute to diSearch and the Aretec platform.
 */
export interface FlowStep { layer: LayerId; title: string; text: string; }

export const DISEARCH_FLOW: FlowStep[] = [
  { layer: 'frontend', title: '1 · Ask',          text: 'A signed-in user (SSO) asks a question in the React app.' },
  { layer: 'backend',  title: '2 · Authorise',    text: 'The API gateway checks identity and applies RBAC data domains and persona-based instructions.' },
  { layer: 'data',     title: '3 · Retrieve',     text: 'Governed search pulls only the structured and unstructured data this user is allowed to see.' },
  { layer: 'ai',       title: '4 · Generate',     text: 'The RAG pipeline grounds the LLM in those results and drafts an answer.' },
  { layer: 'backend',  title: '5 · Trace',        text: 'Data-provenance tracking keeps every answer linked to its sources.' },
  { layer: 'frontend', title: '6 · Answer',       text: 'The user reads a grounded, sourced answer in the app.' },
  { layer: 'cloud',    title: 'Underneath',       text: 'The platform runs in Docker and Kubernetes on GCP, shipped through Jenkins and GitHub Actions.' },
];

export const FLOW_NOTE = 'Simplified illustration of diSearch (Aretec Inc), built from my own role on the product.';
