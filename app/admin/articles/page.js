import { redirect } from "next/navigation";
import { AdminArticleList } from "../../../components/admin-article-list";
import { hasAdminSession } from "../../../lib/admin";
import { getArticleViews } from "../../../lib/article-views";
import { getArticleLibrary, GitHubPublishingError } from "../../../lib/github-media";
import { articlePath, getPosts } from "../../../lib/posts";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  if (!await hasAdminSession()) redirect("/admin/");
  const [publishing, views] = await Promise.all([
    getArticleLibrary().then((library) => ({ library })).catch((error) => {
      if (!(error instanceof GitHubPublishingError)) throw error;
      const articles = getPosts().map(({ slug, title, description, date, status, image, featured, path }) => ({
        slug, title, description, date, status, image, featured, publicPath: path,
      }));
      return { library: { articles, trash: [], retired: {}, now: Date.now() }, publishingError: error.status };
    }),
    getArticleViews(),
  ]);
  const { library, publishingError } = publishing;
  const viewsBySlug = views.status === "ready"
    ? Object.fromEntries(library.articles
      .filter(({ status, localDraft }) => status === "published" && !localDraft)
      .map(({ date, slug }) => [slug, views.counts.get(articlePath(date, slug)) ?? 0]))
    : {};
  return <AdminArticleList library={library} viewsBySlug={viewsBySlug} viewsStatus={views.status} publishingError={publishingError} />;
}
