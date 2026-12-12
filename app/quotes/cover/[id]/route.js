import { hasAdminSession } from "../../../../lib/admin";
import { getQuoteCover } from "../../../../lib/quotes";

export async function GET(_request, { params }) {
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  const { id } = await params;
  try {
    const cover = await getQuoteCover(id, { publicOnly: !await hasAdminSession() });
    if (!cover) return new Response(null, { status: 404, headers });
    return new Response(cover.stream, { headers: { ...headers, "Content-Type": cover.type } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
