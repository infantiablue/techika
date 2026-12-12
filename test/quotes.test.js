import assert from "node:assert/strict";
import test from "node:test";
import config from "../next.config.js";
import { hasLocalMatch } from "next/dist/shared/lib/match-local-pattern.js";
import { findQuoteDuplicate, quoteCoverPath, selectedQuoteCover } from "../lib/quote-fields.js";
import { describeQuoteCover, parseQuoteForm, quoteCoverValues, saveQuote } from "../lib/quotes.js";

const id = "285164bb-7697-43a1-a942-3c7dcf266219";
const version = "264e0455-b2a3-4a8e-a36d-c35eaf964aa1";
const entry = { id, text: "It’s a fine day!", book: "The Book", author: "A. Writer" };

test("new quotes are public and edits can change visibility", () => {
  const form = new FormData();
  assert.throws(() => parseQuoteForm(form), /quote text/);
  for (const [key, value] of Object.entries({ text: " A quote ", book: "The Book", author: "A. Writer", page: "12" })) {
    form.set(key, value);
  }
  assert.deepEqual(parseQuoteForm(form), {
    text: "A quote", book: "The Book", author: "A. Writer", page: 12, is_public: true, pinned: false,
  });
  form.set("is_public", "off");
  assert.equal(parseQuoteForm(form).is_public, true);
  form.set("id", id);
  assert.equal(parseQuoteForm(form).is_public, false);
  form.set("is_public", "on");
  assert.equal(parseQuoteForm(form).is_public, true);
  form.set("page", "1.5");
  assert.throws(() => parseQuoteForm(form), /whole page number/);
});

test("duplicate comparison ignores case and punctuation within the same book and author", () => {
  assert.equal(findQuoteDuplicate([entry], { ...entry, id: undefined, text: "IT'S a fine day." }), entry);
  assert.equal(findQuoteDuplicate([entry], entry), undefined);
  assert.equal(findQuoteDuplicate([entry], { ...entry, id: undefined, author: "Another author" }), undefined);
});

test("cover upload checks the image signature and can clear a saved cover", async () => {
  const form = new FormData();
  form.set("cover", new File(["<svg></svg>"], "cover.png", { type: "image/png" }));
  await assert.rejects(quoteCoverValues(form, entry), /Choose a JPEG/);
  form.delete("cover");
  form.set("coverSelection", "remove");
  assert.deepEqual(await quoteCoverValues(form, entry), { cover: null });
});

test("the same cover bytes get the same private storage path", () => {
  const first = describeQuoteCover(Buffer.from("524946460400000057454250", "hex"));
  const second = describeQuoteCover(Buffer.from("524946460500000057454250", "hex"));
  assert.equal(first.contentType, "image/webp");
  assert.match(first.pathname, /^quotes\/covers\/[a-f0-9]{64}\.webp$/);
  assert.equal(first.pathname, describeQuoteCover(first.bytes).pathname);
  assert.notEqual(first.pathname, second.pathname);
});

test("a stale quote revision is rejected before the JSON file can be written", async () => {
  const state = { quotes: [{ ...entry, revision: version }], etag: "etag" };
  await assert.rejects(saveQuote({ id, state, version: "old", values: { is_public: true } }), { status: 409 });
  assert.equal(state.quotes[0].is_public, undefined);
});

test("image optimization allows public assets but excludes quote covers", () => {
  const { localPatterns } = config.images;
  assert.equal(hasLocalMatch(localPatterns, quoteCoverPath(id)), false);
  assert.equal(hasLocalMatch(localPatterns, "/media/post/cover.jpg"), true);
  assert.equal(hasLocalMatch(localPatterns, "/assets/img/header.jpg"), true);
});

test("book corrections keep the saved cover unless explicitly removed or replaced", async () => {
  const saved = quoteCoverPath(id);
  const keep = { cover: saved, coverSelection: "" };
  const remove = { cover: "", coverSelection: "remove" };
  const local = { ...entry, cover: quoteCoverPath(version), coverSelection: `local:${version}` };
  assert.deepEqual(selectedQuoteCover(null, "Corrected", "Writer", saved), keep);
  assert.deepEqual(selectedQuoteCover(remove, "Corrected", "Writer", saved), remove);
  assert.deepEqual(selectedQuoteCover(local, entry.book, entry.author, saved), local);
  assert.deepEqual(selectedQuoteCover(local, entry.book, "Corrected", saved), keep);
  const form = new FormData();
  form.set("coverSelection", keep.coverSelection);
  assert.deepEqual(await quoteCoverValues(form, entry), {});
});
