import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const DOMAINS = [
  'algorithms-assessments',
  'frontend',
  'backend-databases',
  'system-design',
  'devops-cloud-security',
  'architecture-craft',
];

const TYPES = [
  'assessment-platform',
  'interactive-drill',
  'project-challenge',
  'sandbox-lab',
  'guide-reference',
];

const DIFFICULTIES = ['beginner', 'intermediate', 'advanced', 'all-levels'];
const PRICING = ['free', 'freemium', 'paid'];
const BEST_FOR = [
  'coding-interview',
  'frontend-machine-coding',
  'system-design-prep',
  'sql-db-drills',
  'ops-debugging',
  'daily-sharpening',
  'deep-study',
];

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  const rl = createInterface({ input, output });
  try {
    const title = (await rl.question('Resource title: ')).trim();
    if (!title) throw new Error('Title is required.');

    const url = (await rl.question('Resource URL (https://...): ')).trim();
    if (!url.startsWith('http')) throw new Error('Valid URL is required.');

    const summary = (await rl.question('One-line summary (max 240 chars): ')).trim();

    console.log('\nDomains:', DOMAINS.join(', '));
    const domain = (await rl.question('Domain [algorithms-assessments]: ')).trim() || 'algorithms-assessments';

    console.log('\nTypes:', TYPES.join(', '));
    const resourceType = (await rl.question('Resource type [interactive-drill]: ')).trim() || 'interactive-drill';

    console.log('\nDifficulties:', DIFFICULTIES.join(', '));
    const difficulty = (await rl.question('Difficulty [all-levels]: ')).trim() || 'all-levels';

    console.log('\nPricing:', PRICING.join(', '));
    const pricing = (await rl.question('Pricing [free]: ')).trim() || 'free';

    const topicsRaw = (await rl.question('Topics (comma-separated, e.g. sql, algorithms): ')).trim();
    const topics = topicsRaw ? topicsRaw.split(',').map((s) => s.trim()).filter(Boolean) : ['fullstack'];

    const langsRaw = (await rl.question('Languages (comma-separated, optional): ')).trim();
    const languages = langsRaw ? langsRaw.split(',').map((s) => s.trim()).filter(Boolean) : [];

    console.log('\nBest for:', BEST_FOR.join(', '));
    const bestForRaw = (await rl.question('Best for (comma-separated) [daily-sharpening]: ')).trim();
    const bestFor = bestForRaw
      ? bestForRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : ['daily-sharpening'];

    const slug = slugify(title);
    const filePath = join(process.cwd(), 'src', 'content', 'resources', `${slug}.md`);
    if (existsSync(filePath)) {
      throw new Error(`File already exists: ${filePath}`);
    }

    const today = new Date().toISOString().slice(0, 10);
    const content = `---
title: "${title.replaceAll('"', '\\"')}"
url: "${url}"
summary: "${summary.replaceAll('"', '\\"')}"
domain: "${domain}"
resourceType: "${resourceType}"
difficulty: "${difficulty}"
pricing: "${pricing}"
topics: ${JSON.stringify(topics)}
languages: ${JSON.stringify(languages)}
bestFor: ${JSON.stringify(bestFor)}
featured: false
lastVerified: "${today}"
---

## Why It's Useful

Add why this resource stands out for your workflow.

## Best Starting Points

- Add favorite tracks, kits, or specific drills here.

## Personal Notes

- Add personal reminders or takeaways here.
`;

    await writeFile(filePath, content, 'utf8');
    console.log(`\nCreated ${filePath}`);
    console.log('Run "pnpm check" to validate frontmatter.');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
