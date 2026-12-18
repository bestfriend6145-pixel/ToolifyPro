import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { STARTER_ARTICLES } from '../data/seedArticles';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AdminUserDoc,
  ArticleInput,
  BlogArticle,
  estimateReadTimeMinutes,
  getBlogCategoryByName,
  getTodayIsoDate,
  validateArticleInput,
} from '../types/blog';

const ARTICLES_COLLECTION = 'articles';
const ADMINS_COLLECTION = 'admins';

function sanitizeTags(tags: string[]): string[] {
  return tags
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 8);
}

function mapDocToArticle(data: Record<string, unknown>): BlogArticle {
  return {
    slug: String(data.slug || ''),
    title: String(data.title || ''),
    excerpt: String(data.excerpt || ''),
    content: String(data.content || ''),
    category: data.category as BlogArticle['category'],
    categorySlug: data.categorySlug as BlogArticle['categorySlug'],
    featuredImage: String(data.featuredImage || ''),
    authorName: String(data.authorName || 'ToolifyPro Editorial'),
    authorUid: String(data.authorUid || ''),
    status: data.status === 'published' ? 'published' : 'draft',
    metaTitle: String(data.metaTitle || ''),
    metaDescription: String(data.metaDescription || ''),
    tags: Array.isArray(data.tags) ? data.tags.map((t) => String(t)) : [],
    readTimeMinutes: typeof data.readTimeMinutes === 'number' ? data.readTimeMinutes : 1,
    publishedDate: String(data.publishedDate || ''),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    isStarter: false,
  };
}

function sortByDateDesc(list: BlogArticle[]): BlogArticle[] {
  return [...list].sort((a, b) => {
    const dateA = a.publishedDate || '0000-00-00';
    const dateB = b.publishedDate || '0000-00-00';
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return a.title.localeCompare(b.title);
  });
}

/**
 * Fetches published articles for public pages (Blog homepage, Homepage Latest Articles, Article detail).
 * Falls back cleanly to built-in starter articles ONLY if Firestore has zero published articles yet.
 */
export async function fetchPublishedArticles(maxItems = 50): Promise<{
  articles: BlogArticle[];
  usingStarterFallback: boolean;
}> {
  try {
    const q = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
      limit(Math.min(100, Math.max(1, maxItems)))
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return {
        articles: sortByDateDesc(STARTER_ARTICLES).slice(0, maxItems),
        usingStarterFallback: true,
      };
    }
    const items = snap.docs.map((d) => mapDocToArticle(d.data() as Record<string, unknown>));
    return {
      articles: sortByDateDesc(items),
      usingStarterFallback: false,
    };
  } catch {
    return {
      articles: sortByDateDesc(STARTER_ARTICLES).slice(0, maxItems),
      usingStarterFallback: true,
    };
  }
}

export async function fetchPublishedArticleBySlug(slug: string): Promise<BlogArticle | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(cleanSlug)) return null;

  try {
    const snap = await getDoc(doc(db, ARTICLES_COLLECTION, cleanSlug));
    if (snap.exists()) {
      const article = mapDocToArticle(snap.data() as Record<string, unknown>);
      if (article.status === 'published') return article;
      return null;
    }
  } catch {
    // Fallback check below if starter article
  }

  return STARTER_ARTICLES.find((a) => a.slug === cleanSlug) || null;
}

/**
 * Admin: fetches all articles (both published and drafts).
 */
export async function fetchAllArticlesForAdmin(): Promise<BlogArticle[]> {
  try {
    const q = query(collection(db, ARTICLES_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => mapDocToArticle(d.data() as Record<string, unknown>));
    return sortByDateDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ARTICLES_COLLECTION);
  }
}

export async function createArticle(input: ArticleInput): Promise<BlogArticle> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must be signed in as an admin to create articles.');

  const validationError = validateArticleInput(input);
  if (validationError) throw new Error(validationError);

  const cat = getBlogCategoryByName(input.category);
  if (!cat) throw new Error('Invalid category.');

  const cleanSlug = input.slug.trim();
  const cleanTags = sanitizeTags(input.tags);
  const content = input.content.trim();
  const publishedDate =
    input.status === 'published'
      ? input.publishedDate && /^\d{4}-\d{2}-\d{2}$/.test(input.publishedDate)
        ? input.publishedDate
        : getTodayIsoDate()
      : '';

  const payload = {
    slug: cleanSlug,
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    content,
    category: cat.name,
    categorySlug: cat.slug,
    featuredImage: input.featuredImage.trim(),
    authorName: input.authorName.trim(),
    authorUid: uid,
    status: input.status,
    metaTitle: input.metaTitle.trim(),
    metaDescription: input.metaDescription.trim(),
    tags: cleanTags,
    readTimeMinutes: estimateReadTimeMinutes(content),
    publishedDate,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docPath = `${ARTICLES_COLLECTION}/${cleanSlug}`;
  try {
    const existing = await getDoc(doc(db, ARTICLES_COLLECTION, cleanSlug));
    if (existing.exists()) {
      throw new Error(`An article with slug "${cleanSlug}" already exists.`);
    }
    await setDoc(doc(db, ARTICLES_COLLECTION, cleanSlug), payload);
    return mapDocToArticle(payload as unknown as Record<string, unknown>);
  } catch (error) {
    if (error instanceof Error && error.message.includes('already exists')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateArticle(slug: string, input: ArticleInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must be signed in as an admin to update articles.');

  const validationError = validateArticleInput({ ...input, slug });
  if (validationError) throw new Error(validationError);

  const cat = getBlogCategoryByName(input.category);
  if (!cat) throw new Error('Invalid category.');

  const content = input.content.trim();
  const publishedDate =
    input.status === 'published'
      ? input.publishedDate && /^\d{4}-\d{2}-\d{2}$/.test(input.publishedDate)
        ? input.publishedDate
        : getTodayIsoDate()
      : '';

  const docPath = `${ARTICLES_COLLECTION}/${slug}`;
  try {
    await updateDoc(doc(db, ARTICLES_COLLECTION, slug), {
      title: input.title.trim(),
      excerpt: input.excerpt.trim(),
      content,
      category: cat.name,
      categorySlug: cat.slug,
      featuredImage: input.featuredImage.trim(),
      authorName: input.authorName.trim(),
      status: input.status,
      metaTitle: input.metaTitle.trim(),
      metaDescription: input.metaDescription.trim(),
      tags: sanitizeTags(input.tags),
      readTimeMinutes: estimateReadTimeMinutes(content),
      publishedDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function toggleArticleStatus(
  article: BlogArticle,
  nextStatus: 'draft' | 'published'
): Promise<void> {
  const docPath = `${ARTICLES_COLLECTION}/${article.slug}`;
  try {
    await updateDoc(doc(db, ARTICLES_COLLECTION, article.slug), {
      status: nextStatus,
      publishedDate:
        nextStatus === 'published'
          ? article.publishedDate || getTodayIsoDate()
          : '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteArticleBySlug(slug: string): Promise<void> {
  const docPath = `${ARTICLES_COLLECTION}/${slug}`;
  try {
    await deleteDoc(doc(db, ARTICLES_COLLECTION, slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

/**
 * Explicit admin action (never called on mount) to publish the 5 starter articles into Firestore.
 */
export async function importStarterArticles(existingSlugs: Set<string>): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');

  let imported = 0;
  for (const starter of STARTER_ARTICLES) {
    if (existingSlugs.has(starter.slug)) continue;
    await createArticle({
      slug: starter.slug,
      title: starter.title,
      excerpt: starter.excerpt,
      content: starter.content,
      category: starter.category,
      featuredImage: starter.featuredImage,
      authorName: starter.authorName,
      status: 'published',
      metaTitle: starter.metaTitle,
      metaDescription: starter.metaDescription,
      tags: starter.tags,
      publishedDate: starter.publishedDate,
    });
    imported += 1;
  }
  return imported;
}

export async function fetchAdminsList(): Promise<AdminUserDoc[]> {
  try {
    const q = query(collection(db, ADMINS_COLLECTION), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminUserDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ADMINS_COLLECTION);
  }
}

export async function addAdminUser(targetUid: string, email: string): Promise<void> {
  const addedBy = auth.currentUser?.uid;
  if (!addedBy) throw new Error('Admin sign-in required.');

  const uid = targetUid.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {
    throw new Error('User UID must contain only letters, numbers, hyphens, or underscores.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const docPath = `${ADMINS_COLLECTION}/${uid}`;
  try {
    await setDoc(doc(db, ADMINS_COLLECTION, uid), {
      uid,
      email: cleanEmail,
      addedBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function removeAdminUser(targetUid: string): Promise<void> {
  const docPath = `${ADMINS_COLLECTION}/${targetUid}`;
  try {
    await deleteDoc(doc(db, ADMINS_COLLECTION, targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
