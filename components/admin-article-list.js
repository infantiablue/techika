"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { articleDraftKey, readArticleDraftLibrary, updateBrowserDraftTrash } from "../lib/article-drafts";
import { trashRetention } from "../lib/article-trash";

const viewCountFormat = new Intl.NumberFormat("en");

export function AdminArticleList({ library, viewsBySlug, viewsStatus, publishingError }) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [browser, setBrowser] = useState({ drafts: {}, trash: {} });
  const [showTrash, setShowTrash] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [now, setNow] = useState(library.now);
  const busy = pending || refreshing;

  useEffect(() => {
    if (publishingError) return;
    function refreshDrafts() {
      setNow(Date.now());
      setBrowser(readArticleDraftLibrary(window.localStorage, library.retired));
    }
    refreshDrafts();
    const timer = window.setInterval(refreshDrafts, 60_000);
    window.addEventListener("storage", refreshDrafts);
    window.addEventListener("focus", refreshDrafts);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", refreshDrafts);
      window.removeEventListener("focus", refreshDrafts);
    };
  }, [library, publishingError]);

  const saved = library.articles.map((article) => {
    const draftKey = articleDraftKey(article.slug);
    const draft = browser.drafts[draftKey];
    return {
      ...article,
      ...draft?.article,
      draftKey,
      serverSlug: article.slug,
      savedStatus: article.status,
      browserEdits: Boolean(draft),
      featured: article.featured,
      href: `/admin/edit/${article.slug}/`,
    };
  });
  const drafts = Object.entries(browser.drafts)
    .filter(([key]) => !key.startsWith("published:"))
    .map(([draftKey, draft]) => ({
      ...draft.article,
      draftKey,
      href: draftKey === "new" ? "/admin/edit/new/" : `/admin/edit/draft/${draftKey}/`,
    }));
  const trash = [
    ...library.trash.map((article) => ({ ...article, serverSlug: article.slug, draftKey: articleDraftKey(article.slug) })),
    ...Object.entries(browser.trash).map(([draftKey, draft]) => ({ ...draft.article, draftKey, trashedAt: draft.trashedAt })),
  ].filter(({ trashedAt }) => trashedAt + trashRetention > now)
    .sort((a, b) => b.trashedAt - a.trashedAt);

  async function changeTrash(article, action, browserOnly = !article.serverSlug) {
    const title = article.title || "Untitled draft";
    if (action === "trash") {
      let confirmation = `Move “${title}” to Trash?`;
      if (!browserOnly && article.localDraft) confirmation += " A copy of this local Markdown file will be stored in the publishing repository for recovery.";
      else if (!browserOnly && article.savedStatus === "published") confirmation += " It will leave the public site after deployment.";
      if (!window.confirm(confirmation)) return;
    }

    setFeedback(null);
    setPending(true);
    try {
      if (browserOnly) {
        setBrowser(updateBrowserDraftTrash(window.localStorage, article.draftKey, action, {
          articles: library.articles,
          retired: library.retired,
        }));
      } else {
        const response = await fetch("/api/admin/articles/", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, slug: article.serverSlug, trashedAt: article.trashedAt, localDraft: article.localDraft }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to update Trash.");
        startTransition(() => router.refresh());
      }
      setFeedback({ message: action === "restore" ? `Restored “${title}”.` : `Moved “${title}” to Trash.` });
    } catch (error) {
      setFeedback({ error: true, message: error.message || "Unable to update Trash." });
    } finally {
      setPending(false);
    }
  }

  const visible = publishingError ? library.articles : showTrash ? trash : [...drafts, ...saved];
  return (
    <main className="admin-shell">
      <section className="article-listing">
        <header className="media-studio-header">
          <div>
            <p className="eyebrow">Publishing studio</p>
            <h1>{showTrash ? "Trash" : "Articles"}</h1>
            <p>{publishingError ? "Showing articles from this version of the site." : showTrash ? "Items expire after 30 days. Restore an item to return it to Articles." : "Select an article or continue a browser draft."}</p>
          </div>
          {!publishingError && <div className="media-header-actions">
            <button className="admin-secondary" type="button" onClick={() => { setShowTrash(!showTrash); setFeedback(null); }}>
              {showTrash ? "Back to Articles" : `Trash (${trash.length})`}
            </button>
            {!showTrash && <button className="admin-secondary" type="button" onClick={() => router.push(`/admin/edit/draft/${crypto.randomUUID()}/`)}>New article</button>}
          </div>}
        </header>
        {publishingError && <p className="media-feedback" role="status">
          {publishingError === 401 ? "GitHub rejected the publishing token. Update GITHUB_TOKEN to restore editing and Trash." : `GitHub publishing is unavailable (HTTP ${publishingError}). Editing and Trash will return when publishing is available.`}
        </p>}
        {!showTrash && viewsStatus === "unconfigured" && <p className="media-feedback">Connect Google Analytics to see article views.</p>}
        {!showTrash && viewsStatus === "unavailable" && <p className="media-feedback">Article views are temporarily unavailable.</p>}
        {feedback && <p className="media-feedback" role={feedback.error ? "alert" : "status"}>{feedback.message}</p>}
        {visible.length === 0 && <p>{showTrash ? "Trash is empty." : "No articles yet."}</p>}
        <div className="article-card-grid">
          {visible.map((article) => {
            const expires = showTrash ? new Date(article.trashedAt + trashRetention).toISOString().slice(0, 10) : null;
            const label = publishingError ? "Published" : article.localDraft ? "Local draft" : article.browserEdits || !article.serverSlug ? "Browser draft" : article.status === "published" ? "Published" : "Draft";
            const slug = publishingError ? article.slug : article.serverSlug;
            const views = !showTrash && Object.hasOwn(viewsBySlug, slug) ? viewsBySlug[slug] : null;
            return (
              <article className="article-list-card" key={publishingError ? article.slug : `${article.serverSlug ? "saved" : "browser"}:${article.draftKey}`}>
                {article.image ? <img src={article.image} alt="" /> : <div className="article-list-placeholder" aria-hidden="true">No cover</div>}
                <div>
                  <div className="article-card-meta">
                    <time dateTime={article.date}>{article.date || "No date"}</time>
                    {article.featured && slug && <span>Featured</span>}
                    <span>{label}</span>
                  </div>
                  <h2>{article.title || "Untitled draft"}</h2>
                  <p>{article.description || "No description."}</p>
                  {views !== null && <p>{viewCountFormat.format(views)} {views === 1 ? "view" : "views"} · Last 30 days</p>}
                  {expires && <p>Expires <time dateTime={expires}>{expires}</time></p>}
                  <div className="article-card-actions">
                    {publishingError ? (
                      <Link href={article.publicPath}>View article <span aria-hidden="true">→</span></Link>
                    ) : showTrash ? (
                      <button className="article-restore" disabled={busy} type="button" onClick={() => changeTrash(article, "restore")}>Restore</button>
                    ) : (
                      <>
                        <Link href={article.href}>{label === "Published" ? "Edit article" : "Continue editing"} <span aria-hidden="true">→</span></Link>
                        <button disabled={busy} type="button" onClick={() => changeTrash(article, "trash")}>Move to Trash</button>
                        {article.browserEdits && <button disabled={busy} type="button" onClick={() => changeTrash(article, "trash", true)}>Trash browser edits</button>}
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
