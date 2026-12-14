export const quoteIdPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export const googleBookIdPattern = /^[a-zA-Z0-9_-]{1,80}$/;
export const maxCoverBytes = 3 * 1024 * 1024;

export function googleCoverUrl(id) {
  return `https://books.google.com/books/content?id=${id}&printsec=frontcover&img=1&zoom=1&source=gbs_api`;
}

export function quoteCoverPath(id) {
  return `/quotes/cover/${id}/`;
}

export function selectedQuoteCover(choice, book, author, savedCover) {
  // Local cover references are only valid for the original book and author.
  if (choice?.coverSelection.startsWith("local:") && (choice.book !== book.trim() || choice.author !== author.trim())) {
    return { cover: savedCover, coverSelection: "" };
  }
  return choice ?? { cover: savedCover, coverSelection: "" };
}

export function normalizeQuoteText(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function findQuoteDuplicate(quotes, input) {
  const text = normalizeQuoteText(input.text);
  const book = normalizeQuoteText(input.book);
  const author = normalizeQuoteText(input.author);
  return quotes.find((quote) => quote.id !== input.id
    && (text ? normalizeQuoteText(quote.text) === text : quote.text === input.text)
    && normalizeQuoteText(quote.book) === book
    && normalizeQuoteText(quote.author) === author);
}
