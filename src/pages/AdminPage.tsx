import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  LogOut,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArticleContentRenderer } from '../components/blog/ArticleContentRenderer';
import { CopyButton } from '../components/common/CopyButton';
import { SeoHead } from '../components/seo/SeoHead';
import { useAdSettings } from '../context/AdSettingsContext';
import { useAuth } from '../context/AuthContext';
import { STARTER_ARTICLES } from '../data/seedArticles';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';
import {
  addAdminUser,
  createArticle,
  deleteArticleBySlug,
  fetchAdminsList,
  fetchAllArticlesForAdmin,
  importStarterArticles,
  removeAdminUser,
  toggleArticleStatus,
  updateArticle,
} from '../services/blogService';
import {
  AdminUserDoc,
  AdSettingsDoc,
  ArticleInput,
  ArticleStatus,
  BLOG_CATEGORIES,
  BlogArticle,
  BlogCategoryName,
  formatDisplayDate,
  getTodayIsoDate,
  HTTPS_OPTIONAL_REGEX,
  PUB_ID_REGEX,
  SLOT_ID_REGEX,
  slugifyTitle,
  validateArticleInput,
} from '../types/blog';

type AdminTab = 'articles' | 'ads' | 'admins';

const FEATURED_IMAGE_PRESETS = [
  { label: 'AI Tools', src: '/src/assets/images/blog_ai_tools_1797611221049.jpg' },
  { label: 'Technology', src: '/src/assets/images/blog_technology_1797611220193.jpg' },
  { label: 'Online Earning', src: '/src/assets/images/blog_online_earning_1797611220352.jpg' },
  { label: 'Software Tutorials', src: '/src/assets/images/blog_software_tutorials_1797611222287.jpg' },
  { label: 'Web Development', src: '/src/assets/images/blog_web_development_1797611221355.jpg' },
];

const EMPTY_FORM: ArticleInput = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  category: 'AI Tools',
  featuredImage: FEATURED_IMAGE_PRESETS[0].src,
  authorName: 'ToolifyPro Editorial',
  status: 'draft',
  metaTitle: '',
  metaDescription: '',
  tags: [],
  publishedDate: getTodayIsoDate(),
};

function formatFriendlyError(err: unknown): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed?.error) return parsed.error;
    } catch {
      return err.message;
    }
  }
  return 'Something went wrong. Please try again.';
}

export function AdminPage() {
  const { user, authReady, isAdmin, adminChecked, signInWithGoogle, signOutUser } = useAuth();
  const { settings, saveSettings } = useAdSettings();

  const [tab, setTab] = useState<AdminTab>('articles');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Articles state
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [articleSearch, setArticleSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [importingStarters, setImportingStarters] = useState(false);

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<ArticleInput>(EMPTY_FORM);
  const [tagsText, setTagsText] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);

  // Ad settings form state
  const [adForm, setAdForm] = useState<Omit<AdSettingsDoc, 'updatedBy' | 'updatedAt'>>({
    adsenseEnabled: settings.adsenseEnabled,
    adsensePublisherId: settings.adsensePublisherId,
    showPlaceholders: settings.showPlaceholders,
    networkLabel: settings.networkLabel,
    headerEnabled: settings.headerEnabled,
    homepageEnabled: settings.homepageEnabled,
    blogSidebarEnabled: settings.blogSidebarEnabled,
    inArticleEnabled: settings.inArticleEnabled,
    belowArticleEnabled: settings.belowArticleEnabled,
    footerEnabled: settings.footerEnabled,
    headerSlotId: settings.headerSlotId,
    homepageSlotId: settings.homepageSlotId,
    blogSidebarSlotId: settings.blogSidebarSlotId,
    inArticleSlotId: settings.inArticleSlotId,
    belowArticleSlotId: settings.belowArticleSlotId,
    footerSlotId: settings.footerSlotId,
    inArticleAfterParagraph: settings.inArticleAfterParagraph,
    nativeBannerEnabled: settings.nativeBannerEnabled,
    nativeBannerPlacement: settings.nativeBannerPlacement,
    nativeBannerScriptUrl: settings.nativeBannerScriptUrl,
    nativeBannerContainerId: settings.nativeBannerContainerId,
  });
  const [savingAds, setSavingAds] = useState(false);

  // Admins state
  const [admins, setAdmins] = useState<AdminUserDoc[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [confirmRemoveAdminUid, setConfirmRemoveAdminUid] = useState<string | null>(null);

  useEffect(() => {
    setAdForm({
      adsenseEnabled: settings.adsenseEnabled,
      adsensePublisherId: settings.adsensePublisherId,
      showPlaceholders: settings.showPlaceholders,
      networkLabel: settings.networkLabel,
      headerEnabled: settings.headerEnabled,
      homepageEnabled: settings.homepageEnabled,
      blogSidebarEnabled: settings.blogSidebarEnabled,
      inArticleEnabled: settings.inArticleEnabled,
      belowArticleEnabled: settings.belowArticleEnabled,
      footerEnabled: settings.footerEnabled,
      headerSlotId: settings.headerSlotId,
      homepageSlotId: settings.homepageSlotId,
      blogSidebarSlotId: settings.blogSidebarSlotId,
      inArticleSlotId: settings.inArticleSlotId,
      belowArticleSlotId: settings.belowArticleSlotId,
      footerSlotId: settings.footerSlotId,
      inArticleAfterParagraph: settings.inArticleAfterParagraph,
      nativeBannerEnabled: settings.nativeBannerEnabled,
      nativeBannerPlacement: settings.nativeBannerPlacement,
      nativeBannerScriptUrl: settings.nativeBannerScriptUrl,
      nativeBannerContainerId: settings.nativeBannerContainerId,
    });
  }, [settings]);

  const loadArticles = useCallback(async () => {
    setArticlesLoading(true);
    try {
      const list = await fetchAllArticlesForAdmin();
      setArticles(list);
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    } finally {
      setArticlesLoading(false);
    }
  }, []);

  const loadAdmins = useCallback(async () => {
    setAdminsLoading(true);
    try {
      const list = await fetchAdminsList();
      setAdmins(list);
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    } finally {
      setAdminsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && adminChecked && isAdmin) {
      void loadArticles();
      void loadAdmins();
    }
  }, [authReady, adminChecked, isAdmin, loadArticles, loadAdmins]);

  const existingSlugs = useMemo(() => new Set(articles.map((a) => a.slug)), [articles]);
  const missingStarterCount = useMemo(
    () => STARTER_ARTICLES.filter((s) => !existingSlugs.has(s.slug)).length,
    [existingSlugs]
  );

  const stats = useMemo(() => {
    const published = articles.filter((a) => a.status === 'published').length;
    return {
      total: articles.length,
      published,
      drafts: articles.length - published,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = articleSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q)
      );
    });
  }, [articles, articleSearch, statusFilter]);

  const handleGoogleSignIn = async () => {
    setNotice(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    } finally {
      setAuthLoading(false);
    }
  };

  const openCreateEditor = () => {
    setEditingSlug(null);
    setSlugTouched(false);
    setForm({ ...EMPTY_FORM, publishedDate: getTodayIsoDate() });
    setTagsText('');
    setPreviewMode(false);
    setNotice(null);
    setEditorOpen(true);
  };

  const openEditEditor = (article: BlogArticle) => {
    setEditingSlug(article.slug);
    setSlugTouched(true);
    setForm({
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      featuredImage: article.featuredImage,
      authorName: article.authorName,
      status: article.status,
      metaTitle: article.metaTitle,
      metaDescription: article.metaDescription,
      tags: article.tags,
      publishedDate: article.publishedDate || getTodayIsoDate(),
    });
    setTagsText(article.tags.join(', '));
    setPreviewMode(false);
    setNotice(null);
    setEditorOpen(true);
  };

  const insertSnippet = (snippet: string) => {
    setForm((prev) => ({
      ...prev,
      content: prev.content ? `${prev.content}\n\n${snippet}` : snippet,
    }));
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);

    const payload: ArticleInput = {
      ...form,
      tags: parsedTags,
    };

    const validationError = validateArticleInput(payload);
    if (validationError) {
      setNotice({ type: 'error', text: validationError });
      return;
    }

    setSavingArticle(true);
    try {
      if (editingSlug) {
        await updateArticle(editingSlug, payload);
        setNotice({ type: 'success', text: `Updated "${payload.title}".` });
      } else {
        await createArticle(payload);
        setNotice({ type: 'success', text: `Created "${payload.title}".` });
      }
      setEditorOpen(false);
      await loadArticles();
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    } finally {
      setSavingArticle(false);
    }
  };

  const handleToggleStatus = async (article: BlogArticle) => {
    setNotice(null);
    const nextStatus: ArticleStatus = article.status === 'published' ? 'draft' : 'published';
    try {
      await toggleArticleStatus(article, nextStatus);
      setNotice({
        type: 'success',
        text:
          nextStatus === 'published'
            ? `"${article.title}" is now published.`
            : `"${article.title}" moved back to drafts.`,
      });
      await loadArticles();
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    }
  };

  const handleDeleteArticle = async (slug: string) => {
    setNotice(null);
    try {
      await deleteArticleBySlug(slug);
      setConfirmDeleteSlug(null);
      setNotice({ type: 'success', text: 'Article deleted permanently.' });
      await loadArticles();
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    }
  };

  const handleImportStarters = async () => {
    setNotice(null);
    setImportingStarters(true);
    try {
      const count = await importStarterArticles(existingSlugs);
      setNotice({
        type: 'success',
        text:
          count > 0
            ? `Imported ${count} starter ${count === 1 ? 'article' : 'articles'} as published posts.`
            : 'All starter articles are already in your database.',
      });
      await loadArticles();
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    } finally {
      setImportingStarters(false);
    }
  };

  const handleSaveAds = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!PUB_ID_REGEX.test(adForm.adsensePublisherId.trim())) {
      setNotice({
        type: 'error',
        text: 'AdSense Publisher ID must look like ca-pub-1234567890123456 (or leave blank).',
      });
      return;
    }

    const slotFields = [
      adForm.headerSlotId,
      adForm.homepageSlotId,
      adForm.blogSidebarSlotId,
      adForm.inArticleSlotId,
      adForm.belowArticleSlotId,
      adForm.footerSlotId,
    ];
    if (slotFields.some((s) => !SLOT_ID_REGEX.test(s.trim()))) {
      setNotice({ type: 'error', text: 'Ad Slot IDs must contain digits only.' });
      return;
    }

    if (!HTTPS_OPTIONAL_REGEX.test(adForm.nativeBannerScriptUrl.trim())) {
      setNotice({
        type: 'error',
        text: 'Native banner script URL must start with https:// (or leave blank).',
      });
      return;
    }

    setSavingAds(true);
    try {
      await saveSettings(adForm);
      setNotice({ type: 'success', text: 'Advertising settings saved and applied live.' });
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    } finally {
      setSavingAds(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setAddingAdmin(true);
    try {
      await addAdminUser(newAdminUid, newAdminEmail);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNotice({ type: 'success', text: 'Admin account added.' });
      await loadAdmins();
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    setNotice(null);
    try {
      await removeAdminUser(uid);
      setConfirmRemoveAdminUid(null);
      setNotice({ type: 'success', text: 'Admin account removed.' });
      await loadAdmins();
    } catch (err) {
      setNotice({ type: 'error', text: formatFriendlyError(err) });
    }
  };

  return (
    <>
      <SeoHead
        title="Blog Admin – ToolifyPro"
        description="Manage ToolifyPro blog articles, categories, advertising placements, and editorial access."
        canonicalPath="/admin"
        noIndex
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {!authReady || (user && !adminChecked) ? (
          <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              Checking admin session...
            </p>
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center sm:p-10 dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              ToolifyPro Blog Admin
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Sign in with your authorized Google account to create, edit, publish, and delete
              articles or configure live ad placements.
            </p>

            {notice && (
              <div
                className={`mt-5 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs ${
                  notice.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                }`}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice.text}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authLoading}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-800 disabled:opacity-60"
            >
              {authLoading ? 'Signing in...' : 'Sign in with Google'}
            </button>

            <Link
              to="/blog"
              className="mt-5 inline-block text-xs font-medium text-slate-500 hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
            >
              Back to ToolifyPro Blog
            </Link>
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
              <Shield className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              Admin access required
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Signed in as <strong className="text-slate-900 dark:text-white">{user.email}</strong>,
              which does not currently have editorial admin privileges.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-slate-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950">
              <span className="font-mono text-slate-700 dark:text-slate-300">UID: {user.uid}</span>
              <CopyButton text={user.uid} label="Copy UID" copiedLabel="Copied" className="py-1 text-xs" />
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
              >
                Go to Blog
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Admin Header */}
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Blog &amp; Ad Admin
                </h1>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                  Signed in as {user.email}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Blog</span>
                </Link>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-red-400"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* Notification Banner */}
            {notice && (
              <div
                role="status"
                className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                  notice.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {notice.type === 'error' ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{notice.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  aria-label="Dismiss notice"
                  className="rounded p-0.5 hover:opacity-75"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800" role="tablist">
              {(
                [
                  { id: 'articles', label: 'Articles', icon: FileText },
                  { id: 'ads', label: 'Advertising', icon: Megaphone },
                  { id: 'admins', label: 'Admins', icon: Users },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => {
                    setTab(id);
                    setNotice(null);
                  }}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                    tab === id
                      ? 'border-purple-600 text-purple-700 dark:border-purple-400 dark:text-purple-300'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* TAB 1: ARTICLES */}
            {tab === 'articles' && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Articles</p>
                    <p className="font-display mt-1 tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                      {stats.total}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Published</p>
                    <p className="font-display mt-1 tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                      {stats.published}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Drafts</p>
                    <p className="font-display mt-1 tabular-nums text-2xl font-bold text-slate-700 dark:text-slate-300">
                      {stats.drafts}
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 flex-wrap items-center gap-2.5">
                    <div className="relative w-full sm:max-w-xs">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={articleSearch}
                        onChange={(e) => setArticleSearch(e.target.value)}
                        placeholder="Search articles..."
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | ArticleStatus)}
                      aria-label="Filter by status"
                      className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="all">All Statuses</option>
                      <option value="published">Published</option>
                      <option value="draft">Drafts</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {missingStarterCount > 0 && (
                      <button
                        type="button"
                        onClick={handleImportStarters}
                        disabled={importingStarters}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-sky-50/70 px-3.5 py-2 text-sm font-semibold text-slate-800 hover:border-purple-400 hover:text-purple-700 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {importingStarters
                            ? 'Importing...'
                            : `Import Starter Articles (${missingStarterCount})`}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={openCreateEditor}
                      className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>New Article</span>
                    </button>
                  </div>
                </div>

                {/* Articles List */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  {articlesLoading ? (
                    <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      Loading articles from database...
                    </div>
                  ) : filteredArticles.length === 0 ? (
                    <div className="p-10 text-center">
                      <FileText className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
                      <h2 className="font-display mt-3 text-base font-semibold text-slate-900 dark:text-white">
                        {articles.length === 0
                          ? 'No database articles yet'
                          : 'No articles match your filter'}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {articles.length === 0
                          ? 'Create a new article or click "Import Starter Articles" above to publish the 5 built-in guides.'
                          : 'Try adjusting your search query or status filter.'}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="border-b border-slate-200 bg-sky-50/40 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-3">Article</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {filteredArticles.map((art) => (
                            <tr key={art.slug} className="hover:bg-sky-50/30 dark:hover:bg-slate-800/40">
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={art.featuredImage}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    className="h-11 w-16 shrink-0 rounded-md border border-slate-200 object-cover dark:border-slate-700"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold text-slate-900 dark:text-white">
                                      {art.title}
                                    </p>
                                    <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                                      /blog/{art.slug}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                                {art.category}
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                    art.status === 'published'
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  <span
                                    className={`h-2 w-2 rounded-full ${
                                      art.status === 'published' ? 'bg-emerald-500' : 'bg-slate-400'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  {art.status === 'published' ? 'Published' : 'Draft'}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums dark:text-slate-400">
                                {formatDisplayDate(art.publishedDate)}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center justify-end gap-1.5">
                                  {art.status === 'published' && (
                                    <Link
                                      to={`/blog/${art.slug}`}
                                      title="View live article"
                                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300"
                                    >
                                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Link>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openEditEditor(art)}
                                    title="Edit article"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300"
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleStatus(art)}
                                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200"
                                  >
                                    {art.status === 'published' ? 'Unpublish' : 'Publish'}
                                  </button>
                                  {confirmDeleteSlug === art.slug ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteArticle(art.slug)}
                                        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteSlug(null)}
                                        className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteSlug(art.slug)}
                                      title="Delete article"
                                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-red-400"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: ADVERTISING */}
            {tab === 'ads' && (
              <form onSubmit={handleSaveAds} className="space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Global Advertising Settings
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Control Google AdSense and compatible display network placements across ToolifyPro.
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                      <div>
                        <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                          Enable Live AdSense Units
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Turn on once your site and ad slot IDs are approved.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={adForm.adsenseEnabled}
                        onChange={(e) => setAdForm((p) => ({ ...p, adsenseEnabled: e.target.checked }))}
                        className="h-5 w-5 accent-purple-600"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                      <div>
                        <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                          Show Placeholder Spaces
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Reserve visible labeled slots when AdSense is paused.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={adForm.showPlaceholders}
                        onChange={(e) => setAdForm((p) => ({ ...p, showPlaceholders: e.target.checked }))}
                        className="h-5 w-5 accent-purple-600"
                      />
                    </label>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        AdSense Publisher ID
                      </label>
                      <input
                        type="text"
                        value={adForm.adsensePublisherId}
                        onChange={(e) => setAdForm((p) => ({ ...p, adsensePublisherId: e.target.value }))}
                        placeholder="ca-pub-6934567114228114"
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Display Network Label
                      </label>
                      <input
                        type="text"
                        value={adForm.networkLabel}
                        onChange={(e) => setAdForm((p) => ({ ...p, networkLabel: e.target.value }))}
                        placeholder="Google AdSense"
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        In-Article Ad After Paragraph # (1–10)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={adForm.inArticleAfterParagraph}
                        onChange={(e) =>
                          setAdForm((p) => ({
                            ...p,
                            inArticleAfterParagraph: Math.max(1, Math.min(10, Number(e.target.value) || 2)),
                          }))
                        }
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 tabular-nums text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Placement Toggles & Slot IDs */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Ad Placements &amp; Slot IDs
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {(
                      [
                        {
                          label: 'Header Advertising Area',
                          enabledKey: 'headerEnabled',
                          slotKey: 'headerSlotId',
                          hint: 'Shown cleanly below top navigation bar.',
                        },
                        {
                          label: 'Homepage Banner',
                          enabledKey: 'homepageEnabled',
                          slotKey: 'homepageSlotId',
                          hint: 'Between Popular Tools and Categories on homepage.',
                        },
                        {
                          label: 'Blog Sidebar',
                          enabledKey: 'blogSidebarEnabled',
                          slotKey: 'blogSidebarSlotId',
                          hint: 'Sticky sidebar on Blog homepage and article pages.',
                        },
                        {
                          label: 'Between Article Paragraphs',
                          enabledKey: 'inArticleEnabled',
                          slotKey: 'inArticleSlotId',
                          hint: 'Injected automatically inside article body copy.',
                        },
                        {
                          label: 'Below Article Content',
                          enabledKey: 'belowArticleEnabled',
                          slotKey: 'belowArticleSlotId',
                          hint: 'Displayed directly after article tags and before related posts.',
                        },
                        {
                          label: 'Footer Banner',
                          enabledKey: 'footerEnabled',
                          slotKey: 'footerSlotId',
                          hint: 'Site-wide banner directly above footer.',
                        },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.enabledKey}
                        className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {item.label}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{item.hint}</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={adForm[item.enabledKey]}
                            onChange={(e) =>
                              setAdForm((p) => ({ ...p, [item.enabledKey]: e.target.checked }))
                            }
                            aria-label={`Enable ${item.label}`}
                            className="h-5 w-5 accent-purple-600"
                          />
                        </div>
                        <div className="mt-3">
                          <label className="text-xs text-slate-500 dark:text-slate-400">
                            Slot ID (digits only)
                          </label>
                          <input
                            type="text"
                            value={adForm[item.slotKey]}
                            onChange={(e) =>
                              setAdForm((p) => ({
                                ...p,
                                [item.slotKey]: e.target.value.replace(/\D/g, ''),
                              }))
                            }
                            placeholder="1000000001"
                            className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Native Banner Network Config */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Native Banner Ad Network
                      </h2>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        Configure your third-party native banner script URL and target placement safely.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={adForm.nativeBannerEnabled}
                        onChange={(e) =>
                          setAdForm((p) => ({ ...p, nativeBannerEnabled: e.target.checked }))
                        }
                        className="h-4 w-4 accent-purple-600"
                      />
                      Enabled
                    </label>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Target Placement
                      </label>
                      <select
                        value={adForm.nativeBannerPlacement}
                        onChange={(e) =>
                          setAdForm((p) => ({
                            ...p,
                            nativeBannerPlacement: e.target.value as AdSettingsDoc['nativeBannerPlacement'],
                          }))
                        }
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      >
                        <option value="footerBanner">Footer Banner</option>
                        <option value="headerBanner">Header Banner</option>
                        <option value="homepageMiddle">Homepage Banner</option>
                        <option value="blogSidebar">Blog Sidebar</option>
                        <option value="inArticle">In-Article</option>
                        <option value="belowArticle">Below Article</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        HTTPS Script URL
                      </label>
                      <input
                        type="url"
                        value={adForm.nativeBannerScriptUrl}
                        onChange={(e) =>
                          setAdForm((p) => ({ ...p, nativeBannerScriptUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Container Element ID
                      </label>
                      <input
                        type="text"
                        value={adForm.nativeBannerContainerId}
                        onChange={(e) =>
                          setAdForm((p) => ({ ...p, nativeBannerContainerId: e.target.value }))
                        }
                        placeholder="container-..."
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingAds}
                    className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
                  >
                    {savingAds ? 'Saving...' : 'Save Advertising Settings'}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: ADMINS */}
            {tab === 'admins' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Authorized Admins
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    The owner account (<span className="font-mono text-xs">{BOOTSTRAPPED_ADMIN_EMAIL}</span>)
                    always retains admin access.
                  </p>

                  {adminsLoading ? (
                    <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">Loading admins...</p>
                  ) : admins.length === 0 ? (
                    <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                      No additional co-admins added yet.
                    </p>
                  ) : (
                    <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
                      {admins.map((adm) => (
                        <li key={adm.uid} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                              {adm.email}
                            </p>
                            <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                              UID: {adm.uid}
                            </p>
                          </div>
                          {adm.uid !== user.uid && (
                            confirmRemoveAdminUid === adm.uid ? (
                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveAdmin(adm.uid)}
                                  className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white"
                                >
                                  Remove
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveAdminUid(null)}
                                  className="rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveAdminUid(adm.uid)}
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-300"
                              >
                                Remove
                              </button>
                            )
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Add Editorial Admin
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Ask your teammate to sign in at <span className="font-mono text-xs">/admin</span> once
                    and copy their UID.
                  </p>
                  <form onSubmit={handleAddAdmin} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Firebase User UID
                      </label>
                      <input
                        type="text"
                        required
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        placeholder="Paste Firebase UID"
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Google Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="editor@example.com"
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={addingAdmin}
                      className="rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
                    >
                      {addingAdmin ? 'Adding...' : 'Add Admin'}
                    </button>
                  </form>
                </section>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Article Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-editor-title"
        >
          <div className="my-6 w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h2 id="article-editor-title" className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {editingSlug ? 'Edit Article' : 'Create New Article'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: !editingSlug && !slugTouched ? slugifyTitle(nextTitle) : prev.slug,
                      }));
                    }}
                    placeholder="e.g., 7 Practical AI Workflows for Everyday Productivity"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    SEO URL Slug * {editingSlug && <span className="font-normal text-slate-400">(locked)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingSlug)}
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
                    }}
                    placeholder="practical-ai-workflows"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-purple-600 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value as BlogCategoryName }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {BLOG_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Author Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.authorName}
                    onChange={(e) => setForm((prev) => ({ ...prev, authorName: e.target.value }))}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, status: e.target.value as ArticleStatus }))
                      }
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Publish Date
                    </label>
                    <input
                      type="date"
                      value={form.publishedDate || ''}
                      onChange={(e) => setForm((prev) => ({ ...prev, publishedDate: e.target.value }))}
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Featured Image URL * (https:// or /src/assets/images/...)
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    required
                    value={form.featuredImage}
                    onChange={(e) => setForm((prev) => ({ ...prev, featuredImage: e.target.value }))}
                    className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  {form.featuredImage && (
                    <img
                      src={form.featuredImage}
                      alt="Featured preview"
                      referrerPolicy="no-referrer"
                      className="h-12 w-20 shrink-0 rounded-md border border-slate-200 object-cover dark:border-slate-700"
                    />
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {FEATURED_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, featuredImage: preset.src }))}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        form.featuredImage === preset.src
                          ? 'border-purple-600 bg-purple-50 text-purple-700 dark:border-purple-400 dark:bg-purple-950/60 dark:text-purple-300'
                          : 'border-slate-200 text-slate-600 hover:border-purple-300 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      Use {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Excerpt / Summary *
                  </label>
                  <span className="tabular-nums text-xs text-slate-400">{form.excerpt.length}/420</span>
                </div>
                <textarea
                  required
                  rows={2}
                  maxLength={420}
                  value={form.excerpt}
                  onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {/* Content Write / Preview */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setPreviewMode(false)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold ${
                        !previewMode
                          ? 'bg-purple-700 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode(true)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold ${
                        previewMode
                          ? 'bg-purple-700 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Preview
                    </button>
                  </div>

                  {!previewMode && (
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {[
                        { label: 'H2', snippet: '## Section Heading' },
                        { label: 'H3', snippet: '### Subheading' },
                        { label: 'Bullet', snippet: '- First item\n- Second item' },
                        { label: 'Quote', snippet: '> Key takeaway quote.' },
                        { label: 'Code', snippet: '```\nconst hello = "world";\n```' },
                      ].map((btn) => (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={() => insertSnippet(btn.snippet)}
                          className="rounded border border-slate-200 px-2 py-1 font-medium text-slate-600 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300"
                        >
                          + {btn.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {previewMode ? (
                  <div className="min-h-[260px] rounded-lg border border-slate-200 bg-sky-50/20 p-5 dark:border-slate-700 dark:bg-slate-950/60">
                    {form.content.trim() ? (
                      <ArticleContentRenderer
                        content={form.content}
                        insertAdAfterParagraph={settings.inArticleAfterParagraph}
                      />
                    ) : (
                      <p className="text-sm text-slate-400">Start writing to preview formatting.</p>
                    )}
                  </div>
                ) : (
                  <textarea
                    required
                    rows={12}
                    value={form.content}
                    onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                    placeholder="Write your article using ## headings, - bullet lists, > quotes, **bold**, and `inline code`..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tags (comma-separated, up to 8)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="AI Tools, Productivity, Tutorials"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {/* SEO Metadata */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-sky-50/30 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/50">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      SEO Meta Title
                    </label>
                    <span className="tabular-nums text-xs text-slate-400">
                      {form.metaTitle.length}/160
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={160}
                    value={form.metaTitle}
                    onChange={(e) => setForm((prev) => ({ ...prev, metaTitle: e.target.value }))}
                    placeholder="Defaults to article title"
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      SEO Meta Description
                    </label>
                    <span className="tabular-nums text-xs text-slate-400">
                      {form.metaDescription.length}/320
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={320}
                    value={form.metaDescription}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, metaDescription: e.target.value }))
                    }
                    placeholder="Defaults to excerpt"
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-purple-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingArticle}
                  className="rounded-lg bg-purple-700 px-5 py-2 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
                >
                  {savingArticle
                    ? 'Saving...'
                    : editingSlug
                      ? 'Save Changes'
                      : form.status === 'published'
                        ? 'Publish Article'
                        : 'Save Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
