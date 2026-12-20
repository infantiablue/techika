import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { articleDraftKey, readArticleDraftLibrary, readArticleDrafts, saveArticleDraft, updateBrowserDraftTrash } from "../lib/article-drafts.js";
import { articleTrashEntry, trashRetention } from "../lib/article-trash.js";
import { getAdminState, getArticle, getArticleLibrary, purgeArticleTrash, saveArticle, updateArticleTrash } from "../lib/github-media.js";

const title = "Recoverable draft";
const date = "2026-12-10";
const slug = "trash-test";
const now = Date.parse("2026-12-20T00:00:00Z");

function browserStorage() {
  const values = new Map();
  return { values, getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
}

test("Vercel schedules the canonical Trash cleanup URL", () => {
  const { crons } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(crons.find(({ path }) => path.startsWith("/api/cron/article-trash"))?.path, "/api/cron/article-trash/");
});

test("browser draft Trash restores existing drafts and removes contents at 30 days", () => {
  const storage = browserStorage();
  const draft = { article: { title, content: "Unsaved text" } };
  saveArticleDraft(storage, "new", draft);

  updateBrowserDraftTrash(storage, "new", "trash", { now });
  assert.deepEqual(readArticleDrafts(storage), {});
  assert.equal(readArticleDraftLibrary(storage, {}, now + trashRetention - 1).trash.new.article.content, "Unsaved text");
  assert.equal(updateBrowserDraftTrash(storage, "new", "restore", { now: now + 1 }).drafts.new.article.title, title);

  updateBrowserDraftTrash(storage, "new", "trash", { now });
  assert.deepEqual(readArticleDraftLibrary(storage, {}, now + trashRetention), { drafts: {}, trash: {} });
  assert.equal([...storage.values.values()].some((value) => value.includes("Unsaved text")), false);
  assert.throws(() => updateBrowserDraftTrash(storage, "new", "restore", { now: now + trashRetention }), /no longer available/);
});

test("browser edits restore to their saved article or become a standalone draft", () => {
  const storage = browserStorage();
  const key = articleDraftKey(slug);
  const draft = { baseSlug: slug, article: { slug, title, status: "published", featured: true, content: "Unsaved edits" } };
  saveArticleDraft(storage, key, draft);
  updateBrowserDraftTrash(storage, key, "trash", { now });
  const attached = updateBrowserDraftTrash(storage, key, "restore", { articles: [{ slug }], now });
  assert.equal(attached.drafts[key].article.content, "Unsaved edits");
  updateBrowserDraftTrash(storage, key, "trash", { now });
  const { drafts, trash } = updateBrowserDraftTrash(storage, key, "restore", { now });
  const [[newKey, restored]] = Object.entries(drafts);
  assert.match(newKey, /^[0-9a-f-]{36}$/);
  assert.equal(restored.article.content, "Unsaved edits");
  assert.equal(restored.article.status, "draft");
  assert.equal(restored.article.featured, false);
  assert.equal(restored.baseSlug, "");
  assert.deepEqual(trash, {});
});

test("saved article Trash moves the Git blob, restores it, and purges it at the retention boundary", async (t) => {
  t.mock.method(Date, "now", () => now);
  const environment = { ...process.env };
  Object.assign(process.env, { GITHUB_TOKEN: "fixture", GITHUB_REPOSITORY: "fixture/fixture", GITHUB_BRANCH: "main" });
  t.after(() => { process.env = environment; });

  const source = `---\ntitle: ${title}\ndate: ${date}\nstatus: published\npublishedAt: 2026-12-12T00:00:00Z\n---\nBody\n`;
  const path = `src/blog/posts/${slug}.md`;
  const blobs = new Map([["original", Buffer.from(source).toString("base64")]]);
  const tree = new Map([[path, "original"]]);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const endpoint = new URL(url).pathname.replace("/repos/fixture/fixture", "");
    if (options.method === "POST") {
      const body = JSON.parse(options.body);
      if (endpoint === "/git/trees") {
        for (const { path, sha } of body.tree) {
          if (sha === null) tree.delete(path);
          else tree.set(path, sha);
        }
      }
      if (endpoint === "/git/blobs") {
        const sha = `blob-${blobs.size}`;
        blobs.set(sha, body.content);
        return Response.json({ sha });
      }
      return Response.json({ sha: "next" });
    }
    if (endpoint.startsWith("/git/blobs/")) return Response.json({ content: blobs.get(endpoint.split("/").at(-1)) });
    if (endpoint.startsWith("/git/trees/")) return Response.json({ tree: Array.from(tree, ([path, sha]) => ({ path, sha, type: "blob" })) });
    return Response.json({ sha: "commit", object: { sha: "commit" }, tree: { sha: "tree" } });
  });

  await updateArticleTrash({ action: "trash", slug });
  const archive = `src/blog/trash/published/${date}/${now}-${slug}.md`;
  assert.equal(tree.has(path), false);
  assert.equal(tree.get(archive), "original");
  await assert.rejects(getArticle(slug), /Article not found/);
  assert.equal((await getArticleLibrary()).trash[0].title, title);
  await assert.rejects(saveArticle({ slug, date, title, author: "Author", description: "Description", content: "Body", status: "draft" }), /Restore this article/);

  await updateArticleTrash({ action: "restore", slug, trashedAt: now });
  assert.equal(tree.get(path), "original");
  assert.equal(tree.has(archive), false);
  assert.equal((await getArticle(slug)).publishedAt, "2026-12-12T00:00:00.000Z");

  await updateArticleTrash({ action: "trash", slug });
  assert.deepEqual(await purgeArticleTrash(now + trashRetention - 1), { purged: 0 });
  Date.now.mock.mockImplementation(() => now + trashRetention);
  await assert.rejects(updateArticleTrash({ action: "restore", slug, trashedAt: now }), /no longer available/);
  assert.deepEqual(await purgeArticleTrash(), { purged: 1 });
  assert.equal(tree.has(archive), false);
  const marker = archive.replace(/\.md$/, ".deleted");
  assert.equal(articleTrashEntry(marker).purged, true);
  assert.equal(blobs.get(tree.get(marker)), "");
  assert.equal((await getArticleLibrary()).retired[slug], now + trashRetention);
  assert.deepEqual(await purgeArticleTrash(), { purged: 0 });

  await saveArticle({ slug, date, title: "Replacement", author: "Author", description: "Description", content: "Replacement body", status: "draft" });
  const editor = await getAdminState({ slug });
  assert.equal(editor.article.title, "Replacement");
  const storage = browserStorage();
  const key = articleDraftKey(slug);
  saveArticleDraft(storage, key, { article: { title, content: "Old draft" }, updatedAt: new Date(now).toISOString() });
  assert.equal(readArticleDraftLibrary(storage, editor.retired).drafts[key], undefined);
  saveArticleDraft(storage, key, { article: { title: "New draft" }, updatedAt: new Date(now + trashRetention + 1).toISOString() });
  assert.equal(readArticleDraftLibrary(storage, editor.retired).drafts[key].article.title, "New draft");

  const localSlug = "gemini-decision-2";
  const local = await getArticle(localSlug);
  assert.equal(local.localDraft, true);
  assert.equal(local.status, "published");
  await updateArticleTrash({ action: "trash", slug: localSlug, localDraft: true });
  const localArchive = (await getArticleLibrary()).trash.find(({ slug }) => slug === localSlug);
  assert.equal(localArchive.localDraft, true);
  await updateArticleTrash({ action: "restore", slug: localSlug, trashedAt: localArchive.trashedAt });
  const restoredLocal = await getArticle(localSlug);
  assert.equal(restoredLocal.status, "draft");
  assert.equal(restoredLocal.featured, false);
  assert.equal(restoredLocal.publishedAt, null);
  assert.equal(restoredLocal.content, local.content);
});
