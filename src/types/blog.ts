export type BlogCategoryName =
  | 'AI Tools'
  | 'Technology'
  | 'Online Earning'
  | 'Software Tutorials'
  | 'Web Development';

export type BlogCategorySlug =
  | 'ai-tools'
  | 'technology'
  | 'online-earning'
  | 'software-tutorials'
  | 'web-development';

export interface BlogCategoryDef {
  name: BlogCategoryName;
  slug: BlogCategorySlug;
  description: string;
}

export const BLOG_CATEGORIES: BlogCategoryDef[] = [
  {
    name: 'AI Tools',
    slug: 'ai-tools',
    description: 'Practical guides on productivity assistants, prompt workflows, and browser-based AI utilities.',
  },
  {
    name: 'Technology',
    slug: 'technology',
    description: 'Clear breakdowns of hardware, browser security, privacy standards, and everyday tech trends.',
  },
  {
    name: 'Online Earning',
    slug: 'online-earning',
    description: 'Realistic strategies for freelancing, digital products, display ads, and sustainable web monetization.',
  },
  {
    name: 'Software Tutorials',
    slug: 'software-tutorials',
    description: 'Step-by-step walkthroughs for PDFs, image optimization, spreadsheets, and desktop workflows.',
  },
  {
    name: 'Web Development',
    slug: 'web-development',
    description: 'Actionable tutorials on HTML, CSS, JavaScript, JSON APIs, technical SEO, and fast front-end builds.',
  },
];

export type ArticleStatus = 'draft' | 'published';

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: BlogCategoryName;
  categorySlug: BlogCategorySlug;
  featuredImage: string;
  authorName: string;
  authorUid: string;
  status: ArticleStatus;
  metaTitle: string;
  metaDescription: string;
  tags: string[];
  readTimeMinutes: number;
  publishedDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isStarter?: boolean;
}

export interface ArticleInput {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: BlogCategoryName;
  featuredImage: string;
  authorName: string;
  status: ArticleStatus;
  metaTitle: string;
  metaDescription: string;
  tags: string[];
  publishedDate?: string;
}

export interface AdSettingsDoc {
  adsenseEnabled: boolean;
  adsensePublisherId: string;
  showPlaceholders: boolean;
  networkLabel: string;
  headerEnabled: boolean;
  homepageEnabled: boolean;
  blogSidebarEnabled: boolean;
  inArticleEnabled: boolean;
  belowArticleEnabled: boolean;
  footerEnabled: boolean;
  headerSlotId: string;
  homepageSlotId: string;
  blogSidebarSlotId: string;
  inArticleSlotId: string;
  belowArticleSlotId: string;
  footerSlotId: string;
  inArticleAfterParagraph: number;
  nativeBannerEnabled: boolean;
  nativeBannerPlacement:
    | 'headerBanner'
    | 'homepageMiddle'
    | 'blogSidebar'
    | 'inArticle'
    | 'belowArticle'
    | 'footerBanner';
  nativeBannerScriptUrl: string;
  nativeBannerContainerId: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface AdminUserDoc {
  uid: string;
  email: string;
  addedBy: string;
  createdAt?: unknown;
}

export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const IMAGE_URL_REGEX = /^(https:\/\/|\/src\/assets\/images\/).+/;
export const PUB_ID_REGEX = /^(ca-pub-[0-9]{10,20})?$/;
export const SLOT_ID_REGEX = /^[0-9]{0,40}$/;
export const HTTPS_OPTIONAL_REGEX = /^(https:\/\/.+)?$/;
export const DATE_OPTIONAL_REGEX = /^([0-9]{4}-[0-9]{2}-[0-9]{2})?$/;

export function getBlogCategoryByName(name: string): BlogCategoryDef | undefined {
  return BLOG_CATEGORIES.find((c) => c.name === name);
}

export function getBlogCategoryBySlug(slug: string): BlogCategoryDef | undefined {
  return BLOG_CATEGORIES.find((c) => c.slug === slug);
}

export function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export function estimateReadTimeMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(120, Math.ceil(words / 200)));
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return 'Draft';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidImageSrc(url: string): boolean {
  return IMAGE_URL_REGEX.test(url.trim());
}

export function validateArticleInput(input: ArticleInput): string | null {
  const slug = input.slug.trim();
  const title = input.title.trim();
  const excerpt = input.excerpt.trim();
  const content = input.content.trim();
  const authorName = input.authorName.trim();
  const featuredImage = input.featuredImage.trim();

  if (slug.length < 2 || slug.length > 128 || !SLUG_REGEX.test(slug)) {
    return 'Slug must be 2–128 characters using lowercase letters, numbers, and hyphens only.';
  }
  if (title.length < 3 || title.length > 180) {
    return 'Title must be between 3 and 180 characters.';
  }
  if (excerpt.length < 10 || excerpt.length > 420) {
    return 'Excerpt must be between 10 and 420 characters.';
  }
  if (content.length < 20 || content.length > 60000) {
    return 'Article content must be between 20 and 60,000 characters.';
  }
  if (!getBlogCategoryByName(input.category)) {
    return 'Please select a valid blog category.';
  }
  if (!isValidImageSrc(featuredImage) || featuredImage.length > 500) {
    return 'Featured image must start with https:// or /src/assets/images/ (max 500 chars).';
  }
  if (authorName.length < 2 || authorName.length > 100) {
    return 'Author name must be between 2 and 100 characters.';
  }
  if (input.metaTitle.trim().length > 160) {
    return 'Meta title cannot exceed 160 characters.';
  }
  if (input.metaDescription.trim().length > 320) {
    return 'Meta description cannot exceed 320 characters.';
  }
  if (input.tags.length > 8) {
    return 'You can add up to 8 tags per article.';
  }
  return null;
}
