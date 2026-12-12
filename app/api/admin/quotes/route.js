import { assertSameOrigin, hasAdminSession } from "../../../../lib/admin";
import { findQuoteDuplicate } from "../../../../lib/quote-fields";
import { parseQuoteForm, quoteCoverValues, QuoteError, readQuoteFile, saveQuote } from "../../../../lib/quotes";

export async function POST(request) {
  if (!await hasAdminSession()) return Response.json({ error: "Sign in to manage quotes." }, { status: 401 });
  try {
    assertSameOrigin(request);
  } catch {
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const form = await request.formData();
    const values = parseQuoteForm(form);
    const id = form.get("id") || undefined;
    const state = await readQuoteFile();
    if (form.get("allowDuplicate") !== "true") {
      const duplicate = findQuoteDuplicate(state.quotes, { ...values, id });
      if (duplicate) return Response.json({ duplicate: { id: duplicate.id, text: duplicate.text, book: duplicate.book, author: duplicate.author, page: duplicate.page } }, { status: 409 });
    }
    const cover = await quoteCoverValues(form, values, state.quotes);
    const quote = await saveQuote({ id, state, version: form.get("version"), values: { ...values, ...cover } });
    return Response.json({ quote }, { status: id ? 200 : 201 });
  } catch (error) {
    if (error instanceof QuoteError) return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: "Could not save the quote. Try again." }, { status: 500 });
  }
}
