import { hasAdminSession } from "../../../../../lib/admin";
import { googleBookIdPattern, googleCoverUrl, normalizeQuoteText, quoteCoverPath } from "../../../../../lib/quote-fields";
import { listQuotes } from "../../../../../lib/quotes";

function searchResponse(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request) {
  if (!await hasAdminSession()) return searchResponse({ error: "Sign in to search books." }, 401);
  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 150) || "";
  const normalized = normalizeQuoteText(query);
  if (query.length < 3 || !normalized) return searchResponse({ books: [] });

  try {
    const books = new Map();
    const keyFor = (book, author) => JSON.stringify([normalizeQuoteText(book), normalizeQuoteText(author)]);
    const words = normalized.split(" ");
    const quotes = await listQuotes();
    for (const quote of quotes) {
      const { id, book, author, has_cover } = quote;
      if (!words.every((word) => normalizeQuoteText(`${book} ${author}`).includes(word))) continue;
      const key = keyFor(book, author);
      if (!books.has(key) || (has_cover && !books.get(key).cover)) {
        books.set(key, {
          book, author, source: "Your collection",
          cover: has_cover ? quoteCoverPath(id) : null,
          coverSelection: has_cover ? `local:${id}` : "",
        });
      }
    }
    if (books.size >= 6) return searchResponse({ books: [...books.values()].slice(0, 6) });

    let googleUnavailable = false;
    try {
      const params = new URLSearchParams({ q: query, maxResults: "8", printType: "books" });
      if (process.env.GOOGLE_BOOKS_API_KEY) params.set("key", process.env.GOOGLE_BOOKS_API_KEY);
      const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params}`, {
        cache: "no-store", signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) throw new Error();
      const { items = [] } = await response.json();
      for (const { id, volumeInfo } of items) {
        const book = volumeInfo?.title;
        const author = volumeInfo?.authors?.join(", ");
        if (!book || !author || book.length > 300 || author.length > 300 || !googleBookIdPattern.test(id)) continue;
        const key = keyFor(book, author);
        if (books.has(key)) continue;
        const thumbnail = volumeInfo.imageLinks?.thumbnail || volumeInfo.imageLinks?.smallThumbnail;
        const cover = thumbnail ? googleCoverUrl(id) : null;
        books.set(key, { book, author, source: "Google Books", cover, coverSelection: cover ? `google:${id}` : "" });
      }
    } catch {
      googleUnavailable = true;
    }
    return searchResponse({ books: [...books.values()].slice(0, 8), googleUnavailable });
  } catch {
    return searchResponse({ error: "Book search is unavailable. You can enter the details manually." }, 503);
  }
}
