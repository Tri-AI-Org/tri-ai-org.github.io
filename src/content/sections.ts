import { z } from 'astro:content';

/**
 * Page sections - the building blocks the team stacks in /admin to make
 * programme, cohort and event pages without writing HTML or relying on
 * flyers. Each entry has a `type` (Decap's list-with-types writes it) and
 * the fields for that type. Keep this file and the `sections` field in
 * public/admin/config.yml in step.
 */

const heading = z.string().optional();
const intro = z.string().optional();

const text = z.object({
  type: z.literal('text'),
  heading,
  body: z.string(),                       // markdown
});

const facts = z.object({
  type: z.literal('facts'),
  heading,
  items: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
});

const timeline = z.object({
  type: z.literal('timeline'),
  heading,
  intro,
  items: z.array(z.object({
    date: z.string(),                     // free text, e.g. "17 May 2026"
    label: z.string(),
    note: z.string().optional(),
  })).default([]),
});

const modules = z.object({
  type: z.literal('modules'),
  heading,
  intro,
  items: z.array(z.object({
    label: z.string().optional(),         // e.g. "Weeks 1 to 4"
    title: z.string(),
    text: z.string().optional(),
  })).default([]),
});

const cards = z.object({
  type: z.literal('cards'),
  heading,
  intro,
  highlightFirst: z.boolean().default(false),
  items: z.array(z.object({
    eyebrow: z.string().optional(),       // e.g. "First place"
    title: z.string(),
    text: z.string().optional(),
    url: z.string().optional(),
    // Several links on one card, e.g. Slides / Video / Code for a project.
    links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    color: z.enum(['none', 'gold', 'teaching', 'research', 'innovation', 'ink']).default('none'),
  })).default([]),
});

const people = z.object({
  type: z.literal('people'),
  heading,
  intro,
  items: z.array(z.object({
    name: z.string(),
    role: z.string().optional(),
    photo: z.string().optional(),         // falls back to the Team collection photo
    url: z.string().optional(),
  })).default([]),
});

const sessions = z.object({
  type: z.literal('sessions'),
  heading: z.string().default('Coming up'),
  pastHeading: z.string().default('Watch past sessions'),
  allUrl: z.string().optional(),          // e.g. the Luma calendar
  allLabel: z.string().optional(),
  recordingsUrl: z.string().optional(),   // e.g. YouTube playlist
  featureNext: z.boolean().default(true), // show the next session in the page hero
  items: z.array(z.object({
    title: z.string(),
    speaker: z.string().optional(),
    affiliation: z.string().optional(),
    date: z.coerce.date(),
    time: z.string().optional(),          // e.g. "11:00 to 13:00 WAT"
    theme: z.string().optional(),
    summary: z.string().optional(),
    photo: z.string().optional(),
    registerUrl: z.string().optional(),
    recordingUrl: z.string().optional(),
  })).default([]),
});

const gallery = z.object({
  type: z.literal('gallery'),
  heading,
  items: z.array(z.object({ src: z.string(), caption: z.string().optional() })).default([]),
});

const video = z.object({
  type: z.literal('video'),
  heading,
  url: z.string(),
  caption: z.string().optional(),
});

const faq = z.object({
  type: z.literal('faq'),
  heading: z.string().default('Questions'),
  items: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
});

const cta = z.object({
  type: z.literal('cta'),
  heading: z.string(),
  text: z.string().optional(),
  buttonLabel: z.string(),
  buttonUrl: z.string(),
  tone: z.enum(['ink', 'gold', 'teaching', 'research', 'innovation']).default('ink'),
});

export const sectionsSchema = z
  .array(z.discriminatedUnion('type', [
    text, facts, timeline, modules, cards, people, sessions, gallery, video, faq, cta,
  ]))
  .default([]);

export type Section = z.infer<typeof sectionsSchema>[number];
export type SessionsSection = Extract<Section, { type: 'sessions' }>;

/** Split a sessions section into upcoming (soonest first) and past (latest first). */
export function splitSessions(s: SessionsSection, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = s.items.filter(i => i.date >= today).sort((a, b) => +a.date - +b.date);
  const past = s.items.filter(i => i.date < today).sort((a, b) => +b.date - +a.date);
  return { upcoming, past };
}

/** YouTube id from watch, live, youtu.be or embed URLs. */
export function youTubeId(url?: string) {
  if (!url) return undefined;
  const m = url.match(/(?:youtu\.be\/|v=|\/live\/|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
  return m?.[1];
}
