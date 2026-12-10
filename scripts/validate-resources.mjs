import { readdir, readFile } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DOMAINS = new Set([
  'algorithms-assessments',
  'frontend',
  'backend-databases',
  'system-design',
  'devops-cloud-security',
  'architecture-craft',
]);

export const RESOURCE_TYPES = new Set([
  'assessment-platform',
  'interactive-drill',
  'project-challenge',
  'sandbox-lab',
  'guide-reference',
]);

export const DIFFICULTIES = new Set(['beginner', 'intermediate', 'advanced', 'all-levels']);
export const PRICING = new Set(['free', 'freemium', 'paid']);
export const BEST_FOR = new Set([
  'coding-interview',
  'frontend-machine-coding',
  'system-design-prep',
  'sql-db-drills',
  'ops-debugging',
  'daily-sharpening',
  'deep-study',
]);

const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
  'fbclid',
  'gclid',
]);

const REQUIRED_HEADINGS = [
  "## Why It's Useful",
  '## Best Starting Points',
  '## Personal Notes',
];

/**
 * Canonicalizes a URL for duplicate detection.
 * Preserves the pathname so distinct pages on the same host remain individual entries.
 */
export function canonicalizeUrl(rawUrl) {
  const parsed = new URL(rawUrl.trim());
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const pathname = parsed.pathname.replace(/\/+$/, '') || '';

  const keptParams = [...parsed.searchParams.entries()]
    .filter(([key]) => !TRACKING_PARAMS.has(key.toLowerCase()))
    .sort(([a], [b]) => a.localeCompare(b));

  const query = keptParams.length > 0 ? `?${new URLSearchParams(keptParams).toString()}` : '';
  return `${host}${pathname}${query}`;
}

export function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: null, body: content };
  }

  const [, rawYaml, body] = match;
  const data = {};
  for (const line of rawYaml.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawVal = trimmed.slice(colonIdx + 1).trim();

    if (rawVal === 'true') {
      data[key] = true;
    } else if (rawVal === 'false') {
      data[key] = false;
    } else if (rawVal.startsWith('[') || rawVal.startsWith('"')) {
      try {
        data[key] = JSON.parse(rawVal);
      } catch {
        data[key] = rawVal.replace(/^["']|["']$/g, '');
      }
    } else {
      data[key] = rawVal.replace(/^["']|["']$/g, '');
    }
  }

  return { data, body };
}

export async function validateResources(resourcesDir = join(process.cwd(), 'src', 'content', 'resources')) {
  const files = (await readdir(resourcesDir)).filter((f) => f.endsWith('.md')).sort();
  const errors = [];
  const seenUrls = new Map();
  const domainCounts = {};

  for (const file of files) {
    const fullPath = join(resourcesDir, file);
    const content = await readFile(fullPath, 'utf8');
    const { data, body } = parseFrontmatter(content);

    if (!data) {
      errors.push(`${file}: Missing or malformed YAML frontmatter.`);
      continue;
    }

    // Required fields & types
    if (typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push(`${file}: "title" must be a non-empty string.`);
    }

    if (typeof data.url !== 'string' || !/^https?:\/\//i.test(data.url)) {
      errors.push(`${file}: "url" must be a valid http(s) URL.`);
    } else {
      try {
        const canonical = canonicalizeUrl(data.url);
        if (seenUrls.has(canonical)) {
          errors.push(
            `${file}: Duplicate canonical URL "${canonical}" (already defined in ${seenUrls.get(canonical)}).`,
          );
        } else {
          seenUrls.set(canonical, file);
        }
      } catch {
        errors.push(`${file}: Unable to parse URL "${data.url}".`);
      }
    }

    if (typeof data.summary !== 'string' || data.summary.length < 10 || data.summary.length > 240) {
      errors.push(`${file}: "summary" must be between 10 and 240 characters (got ${data.summary?.length ?? 0}).`);
    }

    if (!DOMAINS.has(data.domain)) {
      errors.push(`${file}: Invalid "domain" "${data.domain}".`);
    } else {
      domainCounts[data.domain] = (domainCounts[data.domain] ?? 0) + 1;
    }

    if (!RESOURCE_TYPES.has(data.resourceType)) {
      errors.push(`${file}: Invalid "resourceType" "${data.resourceType}".`);
    }

    if (!DIFFICULTIES.has(data.difficulty)) {
      errors.push(`${file}: Invalid "difficulty" "${data.difficulty}".`);
    }

    if (!PRICING.has(data.pricing)) {
      errors.push(`${file}: Invalid "pricing" "${data.pricing}".`);
    }

    if (!Array.isArray(data.topics) || data.topics.length === 0) {
      errors.push(`${file}: "topics" must be a non-empty array.`);
    }

    if (!Array.isArray(data.languages)) {
      errors.push(`${file}: "languages" must be an array.`);
    }

    if (!Array.isArray(data.bestFor) || data.bestFor.length === 0) {
      errors.push(`${file}: "bestFor" must be a non-empty array.`);
    } else {
      for (const item of data.bestFor) {
        if (!BEST_FOR.has(item)) {
          errors.push(`${file}: Invalid "bestFor" value "${item}".`);
        }
      }
    }

    if (typeof data.featured !== 'boolean') {
      errors.push(`${file}: "featured" must be a boolean.`);
    }

    if (typeof data.lastVerified !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.lastVerified)) {
      errors.push(`${file}: "lastVerified" must match YYYY-MM-DD.`);
    }

    for (const heading of REQUIRED_HEADINGS) {
      if (!body.includes(heading)) {
        errors.push(`${file}: Missing required Markdown section "${heading}".`);
      }
    }
  }

  return {
    total: files.length,
    uniqueUrls: seenUrls.size,
    domainCounts,
    errors,
  };
}

const isMain = process.argv[1] && basename(fileURLToPath(import.meta.url)) === basename(process.argv[1]);

if (isMain) {
  const result = await validateResources();
  if (result.errors.length > 0) {
    console.error(`Resource validation failed with ${result.errors.length} error(s):\n`);
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`Validated ${result.total} resources (${result.uniqueUrls} unique canonical URLs).`);
  console.log('Domain breakdown:');
  for (const [domain, count] of Object.entries(result.domainCounts).sort()) {
    console.log(`  - ${domain}: ${count}`);
  }
}
