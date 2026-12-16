import type { CollectionEntry } from 'astro:content';

export type Page = CollectionEntry<'pages'>;
export type Section = Page['data']['sections'][number];
export type HeroBlock = Extract<Section, { type: 'hero' }>;
export type RichTextBlock = Extract<Section, { type: 'richText' }>;
export type ImageTextBlock = Extract<Section, { type: 'imageText' }>;
export type CardsBlock = Extract<Section, { type: 'cards' }>;
export type GalleryBlock = Extract<Section, { type: 'gallery' }>;
export type QuoteBlock = Extract<Section, { type: 'quote' }>;
export type CtaBlock = Extract<Section, { type: 'cta' }>;
export type UpcomingEventsBlock = Extract<Section, { type: 'upcomingEvents' }>;
export type RecentPostsBlock = Extract<Section, { type: 'recentPosts' }>;
export type TeamGridBlock = Extract<Section, { type: 'teamGrid' }>;
export type SplitFeatureBlock = Extract<Section, { type: 'splitFeature' }>;
export type AboutSplitBlock = Extract<Section, { type: 'aboutSplit' }>;
export type ContactFormBlock = Extract<Section, { type: 'contactForm' }>;
export type AreasBlock = Extract<Section, { type: 'areas' }>;

export type Post = CollectionEntry<'posts'>;
export type Event = CollectionEntry<'events'>;
export type Workshop = CollectionEntry<'workshops'>;
export type TeamMember = CollectionEntry<'team'>;
