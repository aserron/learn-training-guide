import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { canonicalizeUrl, parseFrontmatter } from './validate-resources.mjs';

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatResourceMarkdown(entry, verifiedDate) {
  const why = entry.why || 'Add why this resource stands out for your workflow.';
  const starts =
    Array.isArray(entry.starts) && entry.starts.length > 0
      ? entry.starts
      : ['Add favorite tracks, guides, or specific drills here.'];
  const notes =
    Array.isArray(entry.notes) && entry.notes.length > 0
      ? entry.notes
      : ['Add personal reminders or takeaways here.'];

  const lines = [
    '---',
    `title: ${JSON.stringify(entry.title)}`,
    `url: ${JSON.stringify(entry.url)}`,
    `summary: ${JSON.stringify(entry.summary)}`,
    `domain: ${JSON.stringify(entry.domain)}`,
    `resourceType: ${JSON.stringify(entry.resourceType)}`,
    `difficulty: ${JSON.stringify(entry.difficulty)}`,
    `pricing: ${JSON.stringify(entry.pricing)}`,
    `topics: ${JSON.stringify(entry.topics)}`,
    `languages: ${JSON.stringify(entry.languages ?? [])}`,
    `bestFor: ${JSON.stringify(entry.bestFor)}`,
    `featured: ${entry.featured ? 'true' : 'false'}`,
    `lastVerified: ${JSON.stringify(entry.lastVerified || verifiedDate)}`,
    '---',
    '',
    "## Why It's Useful",
    '',
    why,
    '',
    '## Best Starting Points',
    '',
    ...starts.map((item) => `- ${item}`),
    '',
    '## Personal Notes',
    '',
    ...notes.map((item) => `- ${item}`),
    '',
  ];

  return lines.join('\r\n');
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const inputArg = args.find((arg) => !arg.startsWith('--'));

  if (!inputArg) {
    console.error('Usage: node scripts/ingest-resources.mjs <path-to-json> [--dry-run]');
    process.exit(1);
  }

  const inputPath = resolve(process.cwd(), inputArg);
  const raw = JSON.parse(await readFile(inputPath, 'utf8'));
  const entries = Array.isArray(raw) ? raw : raw.items;

  if (!Array.isArray(entries)) {
    console.error('Input JSON must be an array of resource objects or an object with an "items" array.');
    process.exit(1);
  }

  const resourcesDir = join(process.cwd(), 'src', 'content', 'resources');
  const existingFiles = (await readdir(resourcesDir)).filter((f) => f.endsWith('.md'));
  const existingUrls = new Map();
  const existingSlugs = new Set(existingFiles.map((f) => f.replace(/\.md$/, '')));

  for (const file of existingFiles) {
    const { data } = parseFrontmatter(await readFile(join(resourcesDir, file), 'utf8'));
    if (data?.url) {
      existingUrls.set(canonicalizeUrl(data.url), file);
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  let created = 0;
  let skippedDuplicates = 0;
  let invalid = 0;

  for (const entry of entries) {
    if (!entry.title || !entry.url) {
      console.error(`INVALID (missing title/url): ${JSON.stringify(entry)}`);
      invalid++;
      continue;
    }

    const canon = canonicalizeUrl(entry.url);
    if (existingUrls.has(canon)) {
      console.log(`SKIP (duplicate URL): ${entry.title} -> matches ${existingUrls.get(canon)}`);
      skippedDuplicates++;
      continue;
    }

    const requiredProps = ['summary', 'domain', 'resourceType', 'difficulty', 'pricing', 'topics', 'bestFor'];
    const missing = requiredProps.filter((prop) => entry[prop] === undefined || entry[prop] === null);
    if (missing.length > 0) {
      console.error(`INVALID (${entry.title}): missing required enriched properties: ${missing.join(', ')}`);
      invalid++;
      continue;
    }

    let slug = entry.slug ? slugify(entry.slug) : slugify(entry.title);
    if (existingSlugs.has(slug)) {
      let counter = 2;
      while (existingSlugs.has(`${slug}-${counter}`)) {
        counter++;
      }
      slug = `${slug}-${counter}`;
    }

    const outFile = `${slug}.md`;
    if (dryRun) {
      console.log(`WOULD CREATE: ${outFile} (${entry.url})`);
    } else {
      const markdown = formatResourceMarkdown(entry, today);
      await writeFile(join(resourcesDir, outFile), markdown, 'utf8');
    }

    existingUrls.set(canon, outFile);
    existingSlugs.add(slug);
    created++;
  }

  console.log(
    `\nSummary (${dryRun ? 'dry-run' : 'write'}): created=${created}, skippedDuplicates=${skippedDuplicates}, invalid=${invalid}, inputTotal=${entries.length}`,
  );

  if (invalid > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
