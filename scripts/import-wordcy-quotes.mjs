import { randomUUID } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { unzipSync } from "fflate";
import { maxCoverBytes, quoteIdPattern } from "../lib/quote-fields.js";
import { describeQuoteCover, readQuoteFile, storeQuoteCover, writeQuoteFile } from "../lib/quotes.js";

const coverName = /^book-covers\/[a-f0-9-]{36}\.webp$/;

async function loadArchive(filename) {
  if ((await stat(filename)).size > 20 * 1024 * 1024) throw new Error("The ZIP must be at most 20 MB.");
  const members = new Set();
  let total = 0;
  const files = unzipSync(await readFile(filename), { filter: ({ name, originalSize }) => {
    if (name !== "quotes.json" && !coverName.test(name)) return false;
    const maxBytes = name === "quotes.json" ? 5 * 1024 * 1024 : maxCoverBytes;
    total += originalSize;
    if (members.has(name) || originalSize > maxBytes || total > 64 * 1024 * 1024) throw new Error("The ZIP contains duplicate or oversized files.");
    members.add(name);
    return true;
  } });
  if (!files["quotes.json"]) throw new Error("The ZIP has no quotes.json file.");
  const entries = JSON.parse(new TextDecoder("utf8", { fatal: true }).decode(files["quotes.json"]));
  if (!Array.isArray(entries)) throw new Error("quotes.json must contain a list.");

  const ids = new Set();
  const covers = new Map();
  const quotes = entries.map((entry, index) => {
    const row = index + 1;
    const { id, text, book, author, page, saved_at, pinned, cover } = entry;
    if (typeof id !== "string" || !quoteIdPattern.test(id) || ids.has(id.toLowerCase())) throw new Error(`Invalid or duplicate ID on quote ${row}.`);
    ids.add(id.toLowerCase());
    for (const [value, max] of [[text, 10000], [book, 300], [author, 300]]) {
      if (typeof value !== "string" || !value.trim() || value.includes("\0") || value.length > max) throw new Error(`Invalid text, book, or author on quote ${row}.`);
    }
    if (page !== null && (!Number.isInteger(page) || page < 1 || page > 2147483647)) throw new Error(`Invalid page number on quote ${row}.`);
    if (typeof saved_at !== "string" || !/(Z|[+-]\d{2}:\d{2})$/.test(saved_at)
        || !Number.isFinite(Date.parse(saved_at)) || typeof pinned !== "boolean") {
      throw new Error(`Invalid saved date or pin setting on quote ${row}.`);
    }
    if (cover !== null && (typeof cover !== "string" || !coverName.test(cover) || !files[cover])) {
      throw new Error(`Invalid or missing book cover on quote ${row}.`);
    }
    if (cover && !covers.has(cover)) {
      const image = describeQuoteCover(Buffer.from(files[cover]));
      if (image.contentType !== "image/webp") throw new Error(`Invalid WebP book cover on quote ${row}.`);
      covers.set(cover, image);
    }
    return {
      id: id.toLowerCase(), text, book, author, page, saved_at, pinned,
      is_public: false, revision: randomUUID(), cover: covers.get(cover)?.pathname ?? null,
    };
  });
  return { quotes, covers };
}

async function main() {
  const args = process.argv.slice(2);
  const paths = args.filter((arg) => arg !== "--check");
  if (paths.length !== 1) throw new Error("Usage: node scripts/import-wordcy-quotes.mjs [--check] /path/to/quotes-with-covers.zip");

  const source = await loadArchive(paths[0]);
  console.log(`Validated ${source.quotes.length} quotes and ${source.covers.size} book covers.`);
  if (args.includes("--check")) return;

  const state = await readQuoteFile();
  const existing = new Set(state.quotes.map((quote) => quote.id));
  const added = source.quotes.filter((quote) => !existing.has(quote.id));
  if (added.length) {
    const needed = new Set(added.map((quote) => quote.cover));
    for (const cover of source.covers.values()) {
      if (needed.delete(cover.pathname)) await storeQuoteCover(cover);
    }
    await writeQuoteFile([...state.quotes, ...added], state.etag);
  }
  console.log(`Imported ${added.length} private quotes. Kept ${source.quotes.length - added.length} existing quotes.`);
}

main().catch((error) => {
  console.error(`Import failed: ${error.message}`);
  process.exitCode = 1;
});
