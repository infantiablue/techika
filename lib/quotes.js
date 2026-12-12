import { googleBookIdPattern, googleCoverUrl, maxCoverBytes, quoteIdPattern } from "./quote-fields.js";

import { createHash, randomUUID } from "node:crypto";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";

const catalogPath = "quotes/quotes.json";
const privateAccess = { access: "private" };

export class QuoteError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function quotesConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export async function readQuoteFile() {
  if (!quotesConfigured()) throw new QuoteError("Quote storage is not configured.", 503);
  // Compressed responses carry a weak ETag that Blob rejects for writes.
  const result = await get(catalogPath, {
    ...privateAccess,
    useCache: false,
    headers: { "Accept-Encoding": "identity" },
  });
  if (!result) return { quotes: [], etag: null };
  const quotes = await new Response(result.stream).json();
  if (!Array.isArray(quotes) || !result.blob.etag) throw new QuoteError("The quote file could not be read.", 503);
  return { quotes, etag: result.blob.etag };
}

export async function writeQuoteFile(quotes, etag) {
  try {
    await put(catalogPath, JSON.stringify(quotes, null, 2) + "\n", {
      ...privateAccess,
      contentType: "application/json",
      ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
    });
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test(error.message))) {
      throw new QuoteError("The collection changed while saving. Try saving again.", 409);
    }
    throw error;
  }
}

export async function listQuotes({ publicOnly = false } = {}) {
  if (publicOnly && !quotesConfigured()) return [];
  const { quotes } = await readQuoteFile();
  return quotes.filter((quote) => !publicOnly || quote.is_public === true).sort((a, b) =>
    Number(b.pinned) - Number(a.pinned) || Date.parse(b.saved_at) - Date.parse(a.saved_at) || a.id.localeCompare(b.id)
  ).map(({ cover, ...quote }) => ({ ...quote, has_cover: Boolean(cover) }));
}

export async function getQuote(id) {
  if (!quoteIdPattern.test(id)) return null;
  const { quotes } = await readQuoteFile();
  const quote = quotes.find((item) => item.id === id);
  if (!quote) return null;
  const { cover, ...fields } = quote;
  return { ...fields, has_cover: Boolean(cover) };
}

export async function getQuoteCover(id, { publicOnly = true } = {}) {
  if (!quoteIdPattern.test(id) || !quotesConfigured()) return null;
  const { quotes } = await readQuoteFile();
  const quote = quotes.find((item) => item.id === id && (!publicOnly || item.is_public === true));
  if (!quote?.cover) return null;
  const result = await get(quote.cover, privateAccess);
  if (!result) return null;
  return { stream: result.stream, type: result.blob.contentType };
}

export function parseQuoteForm(form) {
  function required(name, label, max) {
    const value = form.get(name);
    if (typeof value !== "string" || !value.trim() || value.trim().length > max || value.includes("\0")) {
      throw new QuoteError(`Enter ${label} using 1–${max} characters.`);
    }
    return value.trim();
  }

  const page = form.get("page") || "";
  if (typeof page !== "string" || (page && (!/^\d+$/.test(page) || +page < 1 || +page > 2147483647))) {
    throw new QuoteError("Enter a positive whole page number.");
  }

  return {
    text: required("text", "quote text", 10000),
    book: required("book", "a book title", 300),
    author: required("author", "an author", 300),
    page: page ? Number(page) : null,
    is_public: !form.get("id") || form.get("is_public") === "on",
    pinned: form.get("pinned") === "on",
  };
}

export function describeQuoteCover(bytes) {
  const signature = bytes.toString("hex", 0, 12);
  const extension = signature.startsWith("ffd8ff") ? "jpeg"
    : signature.startsWith("89504e470d0a1a0a") ? "png"
    : /^52494646.{8}57454250/.test(signature) ? "webp" : null;

  if (!extension || bytes.length > maxCoverBytes) throw new QuoteError("Choose a JPEG, PNG, or WebP cover up to 3 MB.");
  const digest = createHash("sha256").update(bytes).digest("hex");
  return { pathname: `quotes/covers/${digest}.${extension}`, contentType: `image/${extension}`, bytes };
}

export async function storeQuoteCover({ pathname, bytes, contentType }) {
  // Covers are immutable. A retry can upload the same content to the same path.
  await put(pathname, bytes, { ...privateAccess, contentType, allowOverwrite: true });
  return pathname;
}

export async function quoteCoverValues(form, { book, author }, quotes = []) {
  const file = form.get("cover");
  if (file instanceof File && file.size) {
    if (file.size > maxCoverBytes) throw new QuoteError("Choose a cover up to 3 MB.");
    return { cover: await storeQuoteCover(describeQuoteCover(Buffer.from(await file.arrayBuffer()))) };
  }

  const selection = form.get("coverSelection");
  if (selection === "remove") return { cover: null };
  if (!selection) return {};
  if (typeof selection !== "string") throw new QuoteError("Choose a valid cover.");

  const [source, id] = selection.split(":");
  if (source === "local" && quoteIdPattern.test(id)) {
    const quote = quotes.find((item) => item.id === id);
    if (!quote || quote.book !== book || quote.author !== author) throw new QuoteError("Select the book cover again.");
    if (!quote.cover) throw new QuoteError("That book cover is no longer available.");
    return { cover: quote.cover };
  }

  if (source === "google" && googleBookIdPattern.test(id)) {
    try {
      const response = await fetch(googleCoverUrl(id), { redirect: "error", signal: AbortSignal.timeout(6000) });
      if (!response.ok || !response.body) throw new Error();
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > maxCoverBytes) throw new Error();
        chunks.push(chunk);
      }
      return { cover: await storeQuoteCover(describeQuoteCover(Buffer.concat(chunks))) };
    } catch {
      throw new QuoteError("The book cover could not be downloaded. Remove it or upload an image and save again.");
    }
  }

  throw new QuoteError("Choose a valid cover.");
}

export async function saveQuote({ id, version, values, state }) {
  const existing = id ? state.quotes.find((quote) => quote.id === id) : null;
  if (id && (!existing || existing.revision !== version)) {
    throw new QuoteError("This quote changed. Reload it before saving again.", 409);
  }
  const quote = {
    ...(existing || { id: randomUUID(), saved_at: new Date().toISOString() }),
    ...values,
    revision: randomUUID(),
  };
  const quotes = existing ? state.quotes.map((item) => item.id === id ? quote : item) : [...state.quotes, quote];
  await writeQuoteFile(quotes, state.etag);
  const { cover, ...fields } = quote;
  return { ...fields, has_cover: Boolean(cover) };
}
