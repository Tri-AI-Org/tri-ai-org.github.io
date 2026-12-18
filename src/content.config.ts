import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { sectionsSchema } from './content/sections';

const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    authors: z.array(z.string()),
    venue: z.string().optional(),
    division: z.enum(['research', 'teaching', 'innovation']).default('research'),
    project: z.string().optional(),
    abstract: z.string(),
    pdfUrl: z.string().optional(),         // accepts /uploads/... or full URL
    externalUrl: z.string().url().optional(),
    datasetUrl: z.string().url().optional(),  // e.g. Zenodo
    codeUrl: z.string().url().optional(),     // e.g. GitHub
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    // How this publication relates to TRI AI. Drives the small tag shown
    // on the publications list so visitors don't mistake co-authored or
    // community work for TRI AI's own initiatives.
    //   tri-led        — Originated at TRI AI, led by TRI AI members.
    //                    Tagged "TRI AI initiative" in gold.
    //   tri-affiliated — TRI AI members contributed as co-authors but the
    //                    work happened elsewhere or as part of a broader
    //                    collaboration. Tagged "Co-authored" in neutral.
    //   community      — Work by people in the TRI AI community whose
    //                    research we're amplifying. No tag — listed
    //                    without implicit ownership claim.
    attribution: z.enum(['tri-led', 'tri-affiliated', 'community']).default('tri-affiliated'),
  }),
});

/**
 * `programmes` is the master entity for any divisional activity:
 *  - kind: 'cohort'        - multi-week structured cohorts (e.g. AI Saturdays)
 *  - kind: 'course'        - partner-delivered curricula (e.g. AI Foundations w/ DeepMind)
 *  - kind: 'watch-party'   - group viewings of conference talks / discussions
 *  - kind: 'colloquium'    - invited speaker series, expert talks
 *  - kind: 'research-init' - long-running research projects (e.g. Sauti, ChowNet)
 *  - kind: 'lab'           - applied / innovation labs (future)
 */
const programmes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/programmes' }),
  schema: z.object({
    title: z.string(),
    division: z.enum(['teaching', 'research', 'innovation']),
    kind: z.enum(['cohort', 'course', 'watch-party', 'colloquium', 'research-init', 'lab']).default('cohort'),
    tagline: z.string(),
    description: z.string(),
    status: z.enum(['active', 'upcoming', 'archived']).default('active'),
    cover: z.string().optional(),
    location: z.string().optional(),
    cohortInfo: z.string().optional(),  // e.g. "Cohort 9 - applications open"
    cadence: z.string().optional(),     // e.g. "Quarterly", "Monthly", "Weekly"
    partner: z.string().optional(),     // e.g. "Google DeepMind" for courses
    applyUrl: z.string().optional(),       // url, mailto:, or internal /apply path
    githubUrl: z.string().url().optional(),
    websiteUrl: z.string().url().optional(),
    // Luma calendar ID (e.g. "cal-XH40mIejswsUOLU"). When set, the detail page
    // embeds the calendar's upcoming sessions and links to it for registration.
    lumaCalendar: z.string().regex(/^cal-[A-Za-z0-9]+$/).optional(),
    order: z.number().default(0),
    sections: sectionsSchema,
  }),
});

/**
 * `cohorts` - historical record of completed cohorts.
 * Used by AI Saturdays Lagos archive page.
 */
const cohorts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cohorts' }),
  schema: z.object({
    programme: z.string(),  // matches programmes.id slug, e.g. "tri-ai-saturdays"
    number: z.number(),     // cohort number, e.g. 7
    year: z.number(),
    title: z.string().optional(),  // optional theme/name
    learners: z.number().optional(),
    teamsCount: z.number().optional(),
    duration: z.string().optional(),  // e.g. "16 weeks"
    format: z.string().optional(),    // e.g. "Flipped classroom" / "In-person + online"
    startDate: z.string().optional(), // e.g. "Jul 26, 2025" - kept as string; not always precise
    endDate: z.string().optional(),
    partner: z.string().optional(),   // e.g. "Google DeepMind"
    projectsUrl: z.string().url().optional(),
    blogUrl: z.string().url().optional(),
    githubUrl: z.string().url().optional(),     // dedicated cohort repo
    youtubePlaylist: z.string().url().optional(),
    photoUrl: z.string().optional(),       // internal /uploads/... or external Google Photos link
    cover: z.string().optional(),          // hero image for the cohort page
    instructors: z.array(z.string()).optional(),
    practicalInstructors: z.array(z.string()).optional(),
    mentors: z.array(z.string()).optional(),
    organizingLead: z.string().optional(),
    organizingCoLead: z.string().optional(),
    organizingSupports: z.array(z.string()).optional(),
    summary: z.string(),
    status: z.enum(['completed', 'running', 'upcoming']).default('completed'),
    sections: sectionsSchema,
  }),
});

const courses = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/courses' }),
  schema: z.object({
    title: z.string(),
    track: z.string(),
    partner: z.string().optional(),
    cover: z.string().optional(),
    summary: z.string(),
    duration: z.string().optional(),
    level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
    enrollUrl: z.string().optional(),
    order: z.number().default(0),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/team' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    affiliation: z.string().optional(),
    photo: z.string().optional(),
    linkedin: z.string().url().optional(),
    twitter: z.string().url().optional(),
    division: z.enum(['parent', 'teaching', 'research', 'innovation']).default('parent'),
    group: z.enum(['board', 'leadership', 'team']).default('team'),
    order: z.number().default(0),
  }),
});

const partners = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/partners' }),
  schema: z.object({
    name: z.string(),
    logo: z.string(),
    url: z.string().url().optional(),
    tier: z.enum(['lead', 'partner', 'supporter']).default('partner'),
    order: z.number().default(0),
    // True when the supplied logo file has a baked-in background (typically
    // a JPG with a white rectangle around the mark). Such files can't be
    // inverted on dark backgrounds because the filter would turn the
    // background into a bright tile. Set true to opt out of dark-mode
    // inversion for this partner — the logo will render as-is with only
    // a small opacity reduction. Defaults to false (transparent SVG/PNG).
    hasBackground: z.boolean().default(false),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    division: z.enum(['parent', 'teaching', 'research', 'innovation']).default('parent'),
    excerpt: z.string(),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

/**
 * `press` - third-party mentions, articles, talks, podcasts.
 * Lives on a /press page; pure outbound links.
 */
const press = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/press' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    outlet: z.string(),               // e.g. "Fast Company", "Deep Learning Indaba"
    kind: z.enum(['article', 'talk', 'podcast', 'paper-citation', 'mention']).default('article'),
    url: z.string().url(),
    excerpt: z.string().optional(),
    division: z.enum(['parent', 'teaching', 'research', 'innovation']).default('parent'),
    project: z.string().optional(),   // e.g. "Sauti Project", "ChowNet"
    order: z.number().default(0),
  }),
});

/**
 * `events` - past (and upcoming) events TRI AI hosted or took part in:
 * workshops, conference appearances, meetups, talks, hackathons.
 * Each event has a write-up (markdown body) and a photo gallery.
 * Images are uploaded through the CMS into /uploads/events/.
 */
const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    endDate: z.coerce.date().optional(),   // for multi-day events
    location: z.string(),                   // e.g. "Lagos, Nigeria" or "Kigali · Deep Learning Indaba"
    kind: z.enum(['workshop', 'conference', 'meetup', 'talk', 'hackathon', 'graduation']).default('workshop'),
    division: z.enum(['parent', 'teaching', 'research', 'innovation']).default('parent'),
    excerpt: z.string(),                     // one-line summary for cards
    cover: z.string(),                       // hero / card image
    // Photo gallery: each image has a src and optional caption. Uploaded
    // through the CMS. Kept small per-event to avoid bloating the repo —
    // pick the best handful rather than every photo taken.
    gallery: z.array(z.object({
      src: z.string(),
      caption: z.string().optional(),
    })).default([]),
    partner: z.string().optional(),          // co-host / partner org
    externalUrl: z.string().url().optional(),// event page, recording, etc.
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    sections: sectionsSchema,
  }),
});

export const collections = { publications, programmes, cohorts, courses, team, partners, news, press, events };
