import { trashRetention } from "./article-trash.js";

export const articleDraftStorageKey = "techika_article_drafts_v1";
const trashPrefix = "trash:";

function text(value) { return typeof value === "string" ? value : ""; }

function normalizeDraft(value) {
  if (!value?.article || typeof value.article !== "object") return null;
  const article = value.article;
  const draft = { article: { slug: text(article.slug), title: text(article.title), description: text(article.description), author: text(article.author), date: text(article.date), status: article.status === "published" ? "published" : "draft", tags: Array.isArray(article.tags) ? article.tags.map(text) : [], image: text(article.image), imageAlt: text(article.imageAlt), featured: article.featured === true, content: text(article.content) }, baseSlug: text(value.baseSlug), updatedAt: text(value.updatedAt) };
  if (Number.isFinite(value.trashedAt)) draft.trashedAt = value.trashedAt;
  return draft;
}

function readStoredDrafts(storage) {
  try {
    const value = JSON.parse(storage.getItem(articleDraftStorageKey) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).map(([key, draft]) => [key, normalizeDraft(draft)]).filter(([, draft]) => draft));
  } catch { return {}; }
}

function isRetiredDraft(key, draft, retired) {
  if (!key.startsWith("published:")) return false;
  const slug = key.slice("published:".length);
  const updatedAt = Date.parse(draft.updatedAt);
  return Object.hasOwn(retired, slug) && (!Number.isFinite(updatedAt) || updatedAt <= retired[slug]);
}

export function readArticleDraftLibrary(storage, retired = {}, now = Date.now()) {
  const stored = readStoredDrafts(storage);
  const drafts = {};
  const trash = {};
  let expired = false;
  for (const [key, draft] of Object.entries(stored)) {
    const archived = key.startsWith(trashPrefix);
    if ((archived && draft.trashedAt + trashRetention <= now) || isRetiredDraft(key, draft, retired)) {
      delete stored[key];
      expired = true;
    } else if (archived) {
      trash[key.slice(trashPrefix.length)] = draft;
    } else {
      drafts[key] = draft;
    }
  }
  if (expired) {
    try { storage.setItem(articleDraftStorageKey, JSON.stringify(stored)); } catch {}
  }
  return { drafts, trash };
}

export function readArticleDrafts(storage) {
  return readArticleDraftLibrary(storage).drafts;
}

export function saveArticleDraft(storage, key, draft) {
  const drafts = readStoredDrafts(storage);
  if (!key.startsWith("published:") && drafts[trashPrefix + key]) throw new Error("Restore this draft from Trash before editing.");
  drafts[key] = draft;
  storage.setItem(articleDraftStorageKey, JSON.stringify(drafts));
  return drafts;
}

export function removeArticleDraft(storage, key) {
  const drafts = readStoredDrafts(storage);
  delete drafts[key];
  storage.setItem(articleDraftStorageKey, JSON.stringify(drafts));
  return drafts;
}

export function updateBrowserDraftTrash(storage, key, action, { retired = {}, articles = [], now = Date.now() } = {}) {
  const { drafts, trash } = readArticleDraftLibrary(storage, retired, now);
  if (action === "trash") {
    if (!Object.hasOwn(drafts, key)) throw new Error("This browser draft is no longer available.");
    if (Object.hasOwn(trash, key)) throw new Error("A previous version of this browser draft is already in Trash.");
    trash[key] = { ...drafts[key], trashedAt: now };
    delete drafts[key];
  } else {
    if (!Object.hasOwn(trash, key)) throw new Error("This item is no longer available to restore.");
    const { trashedAt, ...draft } = trash[key];
    const detached = key.startsWith("published:") &&
      (isRetiredDraft(key, draft, retired) || !articles.some(({ slug }) => articleDraftKey(slug) === key));
    if (detached) {
      drafts[crypto.randomUUID()] = { ...draft, baseSlug: "", article: { ...draft.article, status: "draft", featured: false } };
    } else {
      if (Object.hasOwn(drafts, key)) throw new Error("This browser already has an active draft for this article.");
      drafts[key] = draft;
    }
    delete trash[key];
  }
  const archived = Object.fromEntries(Object.entries(trash).map(([key, draft]) => [trashPrefix + key, draft]));
  storage.setItem(articleDraftStorageKey, JSON.stringify({ ...drafts, ...archived }));
  return { drafts, trash };
}

export function articleDraftKey(slug) { return `published:${slug}`; }
