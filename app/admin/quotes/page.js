import Link from "next/link";
import { redirect } from "next/navigation";
import { hasAdminSession } from "../../../lib/admin";
import { listQuotes, quotesConfigured } from "../../../lib/quotes";
import styles from "../../../components/quotes.module.css";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  if (!await hasAdminSession()) redirect("/admin/");
  const configured = quotesConfigured();
  let quotes = [];
  let unavailable = false;
  if (configured) {
    try {
      quotes = await listQuotes();
    } catch {
      unavailable = true;
    }
  }

  return <main className={`admin-shell ${styles.editor}`}>
    <header className={styles.heading}>
      <h1>Quotes</h1>
      {configured && !unavailable && <Link className={styles.primary} href="/admin/quotes/new/">Add new quote</Link>}
    </header>
    {!configured && <p>Configure quote storage to start adding and importing quotes. See the Quotes section in the repository README.</p>}
    {unavailable && <p>Quote storage is unavailable. Try reloading in a moment.</p>}
    {configured && !unavailable && (quotes.length
      ? <ul className={styles.adminList}>
          {quotes.map((quote) => <li key={quote.id}>
            <div>
              <p>{quote.text}</p>
              <small>{quote.book} · {quote.author}{quote.page && ` · p. ${quote.page}`}</small>
            </div>
            <span>{quote.is_public ? "Public" : "Private"}{quote.pinned && " · Pinned"}</span>
            <Link href={`/admin/quotes/${quote.id}/`} aria-label={`Edit quote from ${quote.book}`}>Edit</Link>
          </li>)}
        </ul>
      : <p>Add your first quote or import your Wordcy collection.</p>)}
  </main>;
}
