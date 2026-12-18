import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({
  label: z.string(),
  url: z.string(),
});

const alignment = z.enum(['left', 'center', 'justify']);

const CMS_TZ_OFFSET = '-04:00';

/**
 * Sveltia saves datetimes without a timezone, e.g. "2026-12-19 09:00".
 * Treat those values as Puerto Rico time so events and posts do not shift four hours.
 */
const normalizeCmsDate = (value: unknown): unknown => {
  if (value === '' || value === null || value === undefined) return undefined;
  if (value instanceof Date) return value;
  if (typeof value !== 'string') return value;

  const text = value.trim();
  if (!text) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return `${text}T00:00:00${CMS_TZ_OFFSET}`;
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(text)) {
    return `${text.replace(' ', 'T')}${CMS_TZ_OFFSET}`;
  }
  return text.replace(' ', 'T');
};

const cmsDate = z.preprocess(normalizeCmsDate, z.coerce.date());
const cmsOptionalDate = z.preprocess(normalizeCmsDate, z.coerce.date().optional());
const optionalCapacity = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.coerce.number().int().positive().optional(),
);
const optionalMenuOrder = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.coerce.number().int().min(0).optional(),
);
const optionalText = z.preprocess(
  (value) => (value === null || value === undefined ? undefined : value),
  z.string().optional(),
);

const seo = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  noindex: z.boolean().default(false),
});

const galleryImage = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
});

const card = z.object({
  title: z.string(),
  text: z.string().optional(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  linkLabel: z.string().optional(),
  linkUrl: z.string().optional(),
});

const listText = z.preprocess(
  (value) => {
    if (typeof value === 'string') return value.replace(/^\s*\d+\s+/, '');
    if (value && typeof value === 'object' && 'text' in value) {
      return String((value as { text: unknown }).text).replace(/^\s*\d+\s+/, '');
    }
    return value;
  },
  z.string(),
);

const section = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('hero'),
    eyebrow: optionalText,
    title: z.string(),
    text: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    primaryCta: link.nullish(),
    secondaryCta: link.nullish(),
    variant: z.enum(['dark', 'light', 'fade']).default('dark'),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('richText'),
    title: z.string().optional(),
    body: z.string(),
    align: alignment.default('left'),
  }),
  z.object({
    type: z.literal('imageText'),
    title: z.string(),
    body: z.string(),
    image: z.string(),
    imageAlt: z.string(),
    imagePosition: z.enum(['left', 'right']).default('right'),
    align: alignment.default('left'),
  }),
  z.object({
    type: z.literal('cards'),
    title: z.string().optional(),
    text: z.string().optional(),
    items: z.array(card).default([]),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('gallery'),
    title: z.string(),
    text: z.string().optional(),
    images: z.array(galleryImage).default([]),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('quote'),
    quote: z.string(),
    author: z.string().optional(),
    role: z.string().optional(),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('cta'),
    title: z.string(),
    text: z.string().optional(),
    ctaLabel: z.string(),
    ctaUrl: z.string(),
    variant: z.enum(['dark', 'light']).default('dark'),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('upcomingEvents'),
    title: z.string(),
    text: z.string().optional(),
    limit: z.number().int().min(1).max(12).default(3),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('recentPosts'),
    title: z.string(),
    text: z.string().optional(),
    limit: z.number().int().min(1).max(12).default(3),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('teamGrid'),
    title: z.string(),
    text: z.string().optional(),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('splitFeature'),
    eyebrow: optionalText,
    title: z.string(),
    body: optionalText,
    image: optionalText,
    imageAlt: optionalText,
    imagePosition: z.enum(['left', 'right']).default('right'),
    variant: z.enum(['light', 'dark']).default('light'),
    listTitle: optionalText,
    items: z.array(listText).default([]),
    primaryCta: link.nullish(),
    secondaryCta: link.nullish(),
    align: alignment.default('left'),
  }),
  z.object({
    type: z.literal('aboutSplit'),
    eyebrow: optionalText,
    title: z.string(),
    text: z.string(),
    linkLabel: optionalText,
    linkUrl: optionalText,
    align: alignment.default('left'),
  }),
  z.object({
    type: z.literal('contactForm'),
    title: z.string(),
    text: z.string().optional(),
    layout: z.enum(['photo', 'contact']).default('photo'),
    eyebrow: optionalText,
    heading: optionalText,
    buttonLabel: z.string().default('Enviar'),
    privacyNote: z.string().optional(),
    interestOptions: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageCaption: z.string().optional(),
  }),
  z.object({
    type: z.literal('areas'),
    title: z.string(),
    text: z.string().optional(),
    items: z.array(card).default([]),
    align: alignment.default('center'),
  }),
]);

const pageSections = z.preprocess(
  (value) => (value === null || value === undefined ? [] : value),
  z.array(section),
);

const pageHero = z.object({
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  imagePosition: z.enum(['center', 'top', 'bottom']).default('center'),
});

const listingHeader = z.object({
  eyebrow: z.string().optional(),
  title: z.string(),
  text: z.string().optional(),
  align: alignment.default('left'),
});

const listings = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/listings' }),
  schema: listingHeader,
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    showInNav: z.preprocess(
      (value) => (value === null || value === undefined ? undefined : value),
      z.boolean().default(false),
    ),
    navLabel: optionalText,
    navOrder: optionalMenuOrder,
    seo: seo.default({ noindex: false }),
    hero: pageHero.nullish(),
    sections: pageSections,
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: cmsDate,
    updatedDate: cmsOptionalDate,
    author: z.string().default('Práctica Colectiva El Refugio'),
    category: z.enum(['Historia', 'Noticias', 'Comunidad']).default('Noticias'),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    textAlign: alignment.default('left'),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    description: z.string().optional(),
    start: cmsDate,
    end: cmsOptionalDate,
    allDay: z.boolean().default(false),
    venue: z.string(),
    address: z.string().optional(),
    municipality: z.string().default('Vega Alta, Puerto Rico'),
    mode: z.enum(['presencial', 'virtual', 'hibrido']).default('presencial'),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    registration: z.enum(['none', 'internal', 'external']).default('none'),
    registrationUrl: z.string().optional(),
    capacity: optionalCapacity,
    price: z.string().optional(),
    textAlign: alignment.default('left'),
    status: z.enum(['scheduled', 'cancelled', 'postponed']).default('scheduled'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

const workshops = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/workshops' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    description: z.string().optional(),
    facilitator: z.string().optional(),
    start: cmsOptionalDate,
    end: cmsOptionalDate,
    duration: z.string().optional(),
    mode: z.enum(['presencial', 'virtual', 'hibrido']).default('presencial'),
    venue: z.string().optional(),
    address: z.string().optional(),
    requirements: z.string().optional(),
    capacity: optionalCapacity,
    price: z.string().optional(),
    materials: z.string().optional(),
    registration: z.enum(['none', 'internal', 'external']).default('none'),
    registrationUrl: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    noteTitle: optionalText,
    noteText: optionalText,
    textAlign: alignment.default('left'),
    status: z.enum(['open', 'closed', 'cancelled', 'upcoming']).default('upcoming'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/team' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string().optional(),
    photo: z.string().optional(),
    photoAlt: z.string().optional(),
    order: z.number().int().default(0),
    draft: z.boolean().default(false),
  }),
});

const settings = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/settings' }),
  schema: z.object({
    siteName: z.string(),
    shortName: z.string(),
    description: z.string(),
    email: z.string().optional(),
    phonePrimary: z
      .object({ name: z.string(), number: z.string() })
      .optional(),
    phoneSecondary: z
      .object({ name: z.string(), number: z.string() })
      .optional(),
    address: z.string().optional(),
    branding: z
      .object({
        logo: z.string().optional(),
        logoAlt: z.string().optional(),
        brandName: z.string().optional(),
        brandKicker: z.string().optional(),
        favicon: z.string().optional(),
        appleTouchIcon: z.string().optional(),
        ogImage: z.string().optional(),
        ogImageAlt: z.string().optional(),
        colors: z
          .object({
            background: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            text: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            brand: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            link: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            detail: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
          })
          .optional(),
      })
      .optional(),
    social: z
      .object({
        facebook: z.string().optional(),
        instagram: z.string().optional(),
        tiktok: z.string().optional(),
        youtube: z.string().optional(),
        whatsapp: z.string().optional(),
      })
      .default({}),
    footerText: z.string().optional(),
    ctaLabel: z.string().optional(),
    ctaUrl: z.string().optional(),
  }),
});

export const collections = { pages, posts, events, workshops, team, settings, listings };
