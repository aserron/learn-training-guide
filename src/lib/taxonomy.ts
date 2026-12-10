export type DomainId =
  | 'algorithms-assessments'
  | 'frontend'
  | 'backend-databases'
  | 'system-design'
  | 'devops-cloud-security'
  | 'architecture-craft';

export type ResourceTypeId =
  | 'assessment-platform'
  | 'interactive-drill'
  | 'project-challenge'
  | 'sandbox-lab'
  | 'guide-reference';

export type DifficultyId = 'beginner' | 'intermediate' | 'advanced' | 'all-levels';

export type PricingId = 'free' | 'freemium' | 'paid';

export type BestForId =
  | 'coding-interview'
  | 'frontend-machine-coding'
  | 'system-design-prep'
  | 'sql-db-drills'
  | 'ops-debugging'
  | 'daily-sharpening'
  | 'deep-study';

export const DOMAIN_META: Record<DomainId, { label: string; shortLabel: string; description: string }> = {
  'algorithms-assessments': {
    label: 'Algorithms & Assessments',
    shortLabel: 'Algorithms',
    description: 'Timed coding tests, DSA drills, and multi-language problem solving.',
  },
  frontend: {
    label: 'Frontend & UI',
    shortLabel: 'Frontend',
    description: 'Machine coding, browser internals, CSS precision, and TypeScript.',
  },
  'backend-databases': {
    label: 'Backend & Databases',
    shortLabel: 'Backend & DB',
    description: 'SQL mastery, indexing, systems implementation, and server craft.',
  },
  'system-design': {
    label: 'System Design',
    shortLabel: 'System Design',
    description: 'Distributed architecture, scaling tradeoffs, and interview frameworks.',
  },
  'devops-cloud-security': {
    label: 'DevOps, Cloud & Security',
    shortLabel: 'DevOps & Sec',
    description: 'Linux debugging, Kubernetes labs, networking, and web security.',
  },
  'architecture-craft': {
    label: 'Testing & Craft',
    shortLabel: 'Testing & Craft',
    description: 'Design patterns, refactoring, E2E testing, and fullstack fundamentals.',
  },
};

export const RESOURCE_TYPE_LABELS: Record<ResourceTypeId, string> = {
  'assessment-platform': 'Assessment & Competition',
  'interactive-drill': 'Interactive Drill',
  'project-challenge': 'Project Challenge',
  'sandbox-lab': 'Sandbox Lab',
  'guide-reference': 'Guide / Reference',
};

export const RESOURCE_TYPE_META: Record<
  ResourceTypeId,
  { label: string; groupTitle: string; description: string }
> = {
  'assessment-platform': {
    label: 'Assessment & Competition',
    groupTitle: 'Assessments & Competitions',
    description: 'Timed coding tests, company screening platforms, and competitive problem sets.',
  },
  'interactive-drill': {
    label: 'Interactive Drill',
    groupTitle: 'Interactive Drills',
    description: 'Browser-based exercises, SQL/Git/CSS drills, and daily pattern practice.',
  },
  'project-challenge': {
    label: 'Project Challenge',
    groupTitle: 'Project Challenges',
    description: 'End-to-end builds, UI specs, and systems-from-scratch courses.',
  },
  'sandbox-lab': {
    label: 'Sandbox Lab',
    groupTitle: 'Sandbox Labs',
    description: 'Live Linux, Kubernetes, cloud, and security environments for real debugging.',
  },
  'guide-reference': {
    label: 'Guide / Reference',
    groupTitle: 'Guides & References',
    description: 'Official documentation, deep handbooks, architecture patterns, and standards.',
  },
};

export const DIFFICULTY_LABELS: Record<DifficultyId, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  'all-levels': 'All Levels',
};

export const PRICING_LABELS: Record<PricingId, string> = {
  free: 'Free',
  freemium: 'Freemium',
  paid: 'Paid',
};

export const BEST_FOR_LABELS: Record<BestForId, string> = {
  'coding-interview': 'Coding Interview',
  'frontend-machine-coding': 'Frontend Machine Coding',
  'system-design-prep': 'System Design Prep',
  'sql-db-drills': 'SQL & DB Drills',
  'ops-debugging': 'Ops & Debugging',
  'daily-sharpening': 'Daily Sharpening',
  'deep-study': 'Deep Study',
};

export interface PrepPreset {
  id: string;
  label: string;
  description: string;
  filters: {
    domain?: DomainId | '';
    bestFor?: BestForId | '';
    pricing?: PricingId | '';
    resourceType?: ResourceTypeId | '';
  };
}

export const PREP_PRESETS: PrepPreset[] = [
  {
    id: 'coding-assessment',
    label: 'Coding Assessment',
    description: 'Timed tests & algorithm drills',
    filters: { bestFor: 'coding-interview' },
  },
  {
    id: 'frontend-round',
    label: 'Frontend Machine Coding',
    description: 'UI components, JS, CSS & TS',
    filters: { bestFor: 'frontend-machine-coding' },
  },
  {
    id: 'system-design',
    label: 'System Design',
    description: 'Architecture & distributed systems',
    filters: { bestFor: 'system-design-prep' },
  },
  {
    id: 'sql-db',
    label: 'SQL & DB Drills',
    description: 'Queries, indexes & schema tuning',
    filters: { bestFor: 'sql-db-drills' },
  },
  {
    id: 'ops-debug',
    label: 'Ops & Security Labs',
    description: 'Linux, K8s & AppSec sandboxes',
    filters: { bestFor: 'ops-debugging' },
  },
  {
    id: 'free-only',
    label: '100% Free',
    description: 'Zero paywall resources',
    filters: { pricing: 'free' },
  },
];

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}
