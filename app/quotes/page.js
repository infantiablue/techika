import { cache } from "react";
import CopyQuote from "./copy-quote";
import Link from "next/link";
import { Footer, Header } from "../../components/site";
import styles from "../../components/quotes.module.css";
import { listQuotes } from "../../lib/quotes";
import { quoteCoverPath } from "../../lib/quote-fields";

export const dynamic = "force-dynamic";
const pageSize = 20;

const getCollection = cache(async (q, page) => {
  const query = typeof q === "string" ? q.trim().slice(0, 150) : "";
  const words = query.toLowerCase().split(/\s+/);
  let quotes = [];
  let unavailable = false;

  try {
    quotes = await listQuotes({ publicOnly: true });
  } catch {
    unavailable = true;
  }

  const results = quotes.filter(({ text, book, author }) => words.every((word) => `${text} ${book} ${author}`.toLowerCase().includes(word)));
  const pageCount = Math.ceil(results.length / pageSize);
  const requested = typeof page === "string" && /^\d+$/.test(page) ? Number(page) : 1;
  const current = Math.max(1, Math.min(requested, pageCount));
  return { query, results, unavailable, current, pageCount };
});

function pageUrl(number, query) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (number > 1) params.set("page", String(number));
  return params.size ? `/quotes/?${params}` : "/quotes/";
}

export async function generateMetadata({ searchParams }) {
  const { q, page } = await searchParams;
  const { query, current } = await getCollection(q, page);
  const path = pageUrl(query ? 1 : current);
  return {
    title: "Quotes from Books",
    description: "Favorite passages from books, collected by Truong Phan.",
    alternates: { canonical: path },
    openGraph: { url: path },
  };
}

export default async function QuotesPage({ searchParams }) {
  const { q, page } = await searchParams;
  const { query, results, unavailable, current, pageCount } = await getCollection(q, page);
  const start = (current - 1) * pageSize;

  return <>
    <Header />
    <main id="main-content" className={`page ${styles.collection}`}>
      <header className={styles.intro}>
        <div>
          <h1>Quotes</h1>
          <p>Favorite passages from books I’ve read.</p>
        </div>
        {!!(results.length || query) && <form action="/quotes/" className={styles.publicSearch} role="search">
          <input aria-label="Search quotes" name="q" type="search" placeholder="Search quotes, books, or authors" maxLength={150} defaultValue={query} />
          <button aria-label="Search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
            </svg>
          </button>
        </form>}
      </header>
      {query && <p className={styles.summary}>
        {!unavailable && results.length > 0 && `${results.length} ${results.length === 1 ? "match" : "matches"}`}
        <Link href="/quotes/">Clear search</Link>
      </p>}
      {unavailable ? <p>The collection is temporarily unavailable.</p>
        : results.length ? <div className={styles.quotes}>
            {results.slice(start, start + pageSize).map((quote) => <figure className={styles.quote} key={quote.id}>
              <div className={styles.tools}>
                <span aria-hidden="true">“</span>
                {quote.pinned && <strong>Pinned</strong>}
                <CopyQuote text={`${quote.text}\n— ${quote.author}, ${quote.book}${quote.page ? `, p. ${quote.page}` : ""}`} />
              </div>
              <blockquote>{quote.text}</blockquote>
              <figcaption>
                {quote.has_cover && <img src={quoteCoverPath(quote.id)} alt="" loading="lazy" width={72} height={106} />}
                <span><cite>{quote.book}</cite><small>{quote.author}{quote.page && ` · p. ${quote.page}`}</small></span>
              </figcaption>
            </figure>)}
          </div>
        : <p>{query ? "No quotes match your search." : "No quotes have been published yet."}</p>}
      {pageCount > 1 && <nav aria-label="Quote pages" className={styles.pagination}>
        {current > 1 && <a href={pageUrl(current - 1, query)} rel="prev" aria-label="Previous page">←</a>}
        {Array.from({ length: pageCount }, (_, index) => {
          const number = index + 1;
          return number === current
            ? <span key={number} aria-current="page">{number}</span>
            : <a key={number} href={pageUrl(number, query)} aria-label={`Page ${number}`}>{number}</a>;
        })}
        {current < pageCount && <a href={pageUrl(current + 1, query)} rel="next" aria-label="Next page">→</a>}
      </nav>}
    </main>
    <Footer />
  </>;
}
