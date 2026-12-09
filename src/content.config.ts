import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const DOMAINS = [
  'algorithms-assessments',
  'frontend',
  'backend-databases',
  'system-design',
  'devops-cloud-security',
  'architecture-craft',
] as const;

export const RESOURCE_TYPES = [
  'assessment-platform',
  'interactive-drill',
  'project-challenge',
  'sandbox-lab',
  'guide-reference',
] as const;

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced', 'all-levels'] as const;

export const PRICING = ['free', 'freemium', 'paid'] as const;

export const BEST_FOR = [
  'coding-interview',
  'frontend-machine-coding',
  'system-design-prep',
  'sql-db-drills',
  'ops-debugging',
  'daily-sharpening',
  'deep-study',
] as const;

const resources = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/resources' }),
  schema: z.object({
    title: z.string().min(1),
    url: z.string().url(),
    summary: z.string().min(10).max(240),
    domain: z.enum(DOMAINS),
    resourceType: z.enum(RESOURCE_TYPES),
    difficulty: z.enum(DIFFICULTIES),
    pricing: z.enum(PRICING),
    topics: z.array(z.string().min(1)).min(1),
    languages: z.array(z.string().min(1)).default([]),
    bestFor: z.array(z.enum(BEST_FOR)).min(1),
    featured: z.boolean().default(false),
    lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  }),
});

export const collections = { resources };
