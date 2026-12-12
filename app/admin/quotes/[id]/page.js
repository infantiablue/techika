import { notFound, redirect } from "next/navigation";
import { QuoteEditor } from "../../../../components/quote-editor";
import { hasAdminSession } from "../../../../lib/admin";
import { getQuote, quotesConfigured } from "../../../../lib/quotes";

export const dynamic = "force-dynamic";

export default async function AdminQuoteEditorPage({ params }) {
  if (!await hasAdminSession()) redirect("/admin/");
  if (!quotesConfigured()) redirect("/admin/quotes/");
  const { id } = await params;
  const quote = id === "new" ? null : await getQuote(id);
  if (id !== "new" && !quote) notFound();
  return <QuoteEditor key={id} quote={quote} />;
}
