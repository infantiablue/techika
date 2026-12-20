import { NextResponse } from "next/server";
import { ConflictError, purgeArticleTrash } from "../../../../lib/github-media";

export async function GET(request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new NextResponse("Unauthorized", { status: 401 });
  try {
    return NextResponse.json(await purgeArticleTrash().catch((error) => {
      if (!(error instanceof ConflictError)) throw error;
      return purgeArticleTrash();
    }));
  } catch (error) {
    console.error("Article Trash cleanup failed", error);
    return NextResponse.json({ error: "Unable to clean up article Trash." }, { status: 500 });
  }
}
