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
  (value) => (value === null || value === undefined || value === '' ? undefined : value),
  z.string().optional(),
);
const optionalColor = z.preprocess(
  (value) => (value === null || value === undefined || value === '' ? undefined : value),
  z.string().regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional(),
);

const nullishArray = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((value) => (value === null || value === undefined ? [] : value), z.array(schema));

const booleanDefault = (fallback: boolean) =>
  z.preprocess(
    (value) => (value === null || value === undefined || value === '' ? undefined : value),
    z.boolean().default(fallback),
  );


const seo = z.object({
  title: optionalText,
  description: optionalText,
  image: optionalText,
  noindex: booleanDefault(false),
});

const pageSeo = z.preprocess(
  (value) => (value === null || value === undefined ? { noindex: false } : value),
  seo,
);

const galleryImage = z.object({
  src: z.string(),
  alt: z.string(),
  caption: optionalText,
});

const card = z.object({
  title: z.string(),
  text: optionalText,
  image: optionalText,
  imageAlt: optionalText,
  linkLabel: optionalText,
  linkUrl: optionalText,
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
    text: optionalText,
    image: optionalText,
    imageAlt: optionalText,
    primaryCta: link.nullish(),
    secondaryCta: link.nullish(),
    variant: z.enum(['dark', 'light', 'fade']).default('dark'),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('richText'),
    title: optionalText,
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
    title: optionalText,
    text: optionalText,
    items: nullishArray(card),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('gallery'),
    title: z.string(),
    text: optionalText,
    images: nullishArray(galleryImage),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('quote'),
    quote: z.string(),
    author: optionalText,
    role: optionalText,
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('cta'),
    title: z.string(),
    text: optionalText,
    ctaLabel: z.string(),
    ctaUrl: z.string(),
    variant: z.enum(['dark', 'light']).default('dark'),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('upcomingEvents'),
    title: z.string(),
    text: optionalText,
    limit: z.preprocess((value) => (value === null || value === '' || value === undefined ? undefined : value), z.coerce.number().int().min(1).max(12).default(3)),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('recentPosts'),
    title: z.string(),
    text: optionalText,
    limit: z.preprocess((value) => (value === null || value === '' || value === undefined ? undefined : value), z.coerce.number().int().min(1).max(12).default(3)),
    align: alignment.default('center'),
  }),
  z.object({
    type: z.literal('teamGrid'),
    title: z.string(),
    text: optionalText,
    group: z.enum(['all', 'fundadores', 'semillero']).default('all'),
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
    items: nullishArray(listText),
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
    text: optionalText,
    layout: z.enum(['photo', 'contact']).default('photo'),
    eyebrow: optionalText,
    heading: optionalText,
    buttonLabel: z.string().default('Enviar'),
    privacyNote: optionalText,
    interestOptions: nullishArray(z.string()),
    image: optionalText,
    imageAlt: optionalText,
    imageCaption: optionalText,
  }),
  z.object({
    type: z.literal('areas'),
    title: z.string(),
    text: optionalText,
    items: nullishArray(card),
    align: alignment.default('center'),
  }),
]);

const pageSections = z.preprocess(
  (value) => (value === null || value === undefined ? [] : value),
  z.array(section),
);

const pageHero = z.object({
  image: optionalText,
  imageAlt: optionalText,
  imagePosition: z.enum(['center', 'top', 'bottom']).default('center'),
});

const listingHeader = z.object({
  eyebrow: optionalText,
  title: z.string(),
  text: optionalText,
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
      booleanDefault(false),
    ),
    navLabel: optionalText,
    navOrder: optionalMenuOrder,
    seo: pageSeo,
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
    tags: nullishArray(z.string()),
    cover: optionalText,
    coverAlt: optionalText,
    draft: booleanDefault(false),
    featured: booleanDefault(false),
    textAlign: alignment.default('left'),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    description: optionalText,
    start: cmsDate,
    end: cmsOptionalDate,
    allDay: booleanDefault(false),
    venue: z.string(),
    address: optionalText,
    municipality: z.string().default('Vega Alta, Puerto Rico'),
    mode: z.enum(['presencial', 'virtual', 'hibrido']).default('presencial'),
    image: optionalText,
    imageAlt: optionalText,
    registration: z.enum(['none', 'internal', 'external']).default('none'),
    registrationUrl: optionalText,
    capacity: optionalCapacity,
    price: optionalText,
    textAlign: alignment.default('left'),
    status: z.enum(['scheduled', 'cancelled', 'postponed']).default('scheduled'),
    featured: booleanDefault(false),
    draft: booleanDefault(false),
  }),
});

const workshops = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/workshops' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    description: optionalText,
    facilitator: optionalText,
    start: cmsOptionalDate,
    end: cmsOptionalDate,
    duration: optionalText,
    mode: z.enum(['presencial', 'virtual', 'hibrido']).default('presencial'),
    venue: optionalText,
    address: optionalText,
    requirements: optionalText,
    capacity: optionalCapacity,
    price: optionalText,
    materials: optionalText,
    registration: z.enum(['none', 'internal', 'external']).default('none'),
    registrationUrl: optionalText,
    registrationLabel: optionalText,
    image: optionalText,
    imageAlt: optionalText,
    noteTitle: optionalText,
    noteText: optionalText,
    textAlign: alignment.default('left'),
    status: z.enum(['open', 'closed', 'cancelled', 'upcoming']).default('upcoming'),
    featured: booleanDefault(false),
    draft: booleanDefault(false),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/team' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    group: z.enum(['fundadores', 'semillero']).default('semillero'),
    bio: optionalText,
    photo: optionalText,
    photoAlt: optionalText,
    order: z.preprocess((value) => (value === null || value === '' || value === undefined ? undefined : value), z.coerce.number().int().default(0)),
    draft: booleanDefault(false),
  }),
});

const footer = z.object({
  enabled: booleanDefault(true),
  eyebrow: optionalText,
  heading: optionalText,
  ctaLabel: optionalText,
  ctaUrl: optionalText,
  showBrand: booleanDefault(true),
  showEmail: booleanDefault(true),
  showSocial: booleanDefault(true),
  copyright: optionalText,
  legalLinks: nullishArray(link),
}).nullish();

const settings = defineCollection({
  loader: glob({ pattern: '**/*.yml', base: './src/content/settings' }),
  schema: z.object({
    siteName: z.string(),
    shortName: z.string(),
    description: z.string(),
    email: optionalText,
    phonePrimary: z
      .object({ name: z.string(), number: z.string() })
      .nullish(),
    phoneSecondary: z
      .object({ name: z.string(), number: z.string() })
      .nullish(),
    address: optionalText,
    branding: z
      .object({
        logo: optionalText,
        logoAlt: optionalText,
        brandName: optionalText,
        brandKicker: optionalText,
        favicon: optionalText,
        appleTouchIcon: optionalText,
        ogImage: optionalText,
        ogImageAlt: optionalText,
        colors: z
          .object({
            background: optionalColor,
            text: optionalColor,
            brand: optionalColor,
            accent: optionalColor,
            link: optionalColor,
            detail: optionalColor,
          })
          .nullish(),
      })
      .nullish(),
    social: z.preprocess(
      (value) => (value === null || value === undefined ? {} : value),
      z.object({
        facebook: optionalText,
        instagram: optionalText,
        tiktok: optionalText,
        youtube: optionalText,
        whatsapp: optionalText,
      }),
    ),
    footer,
    ctaLabel: optionalText,
    ctaUrl: optionalText,
  }),
});

export const collections = { pages, posts, events, workshops, team, settings, listings };
