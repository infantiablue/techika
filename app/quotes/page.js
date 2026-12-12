import Link from "next/link";
import { Footer, Header } from "../../components/site";
import styles from "../../components/quotes.module.css";
import { listQuotes } from "../../lib/quotes";
import { quoteCoverPath } from "../../lib/quote-fields";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Quotes from Books",
  description: "Favorite passages from books, collected by Truong Phan.",
  alternates: { canonical: "/quotes/" },
  openGraph: { url: "/quotes/" },
};

export default async function QuotesPage({ searchParams }) {
  const { q } = await searchParams;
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

  return <>
    <Header />
    <main id="main-content" className={`page ${styles.collection}`}>
      <header>
        <h1>Quotes</h1>
        <p>Favorite passages from books I’ve read.</p>
      </header>
      {!!(quotes.length || query) && <form action="/quotes/" className={styles.publicSearch} role="search">
        <label htmlFor="quote-search">Search quotes</label>
        <div>
          <input id="quote-search" name="q" type="search" placeholder="Quote, book, or author" maxLength={150} defaultValue={query} />
          <button className={styles.primary}>Search</button>
          {query && <Link href="/quotes/">Clear</Link>}
        </div>
      </form>}
      {unavailable ? <p>The collection is temporarily unavailable.</p>
        : results.length ? <div className={styles.quotes}>
            {results.map((quote) => <figure className={styles.quote} key={quote.id}>
              {quote.pinned && <span className={styles.pinned}>Pinned</span>}
              <blockquote>{quote.text}</blockquote>
              <figcaption>
                {quote.has_cover && <img src={quoteCoverPath(quote.id)} alt="" loading="lazy" width={44} height={65} />}
                <span><cite>{quote.book}</cite><small>{quote.author}{quote.page && ` · p. ${quote.page}`}</small></span>
              </figcaption>
            </figure>)}
          </div>
        : <p>{query ? "No quotes match your search." : "No quotes have been published yet."}</p>}
    </main>
    <Footer />
  </>;
}
