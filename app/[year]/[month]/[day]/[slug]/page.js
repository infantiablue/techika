import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Markdown } from "../../../../../components/markdown";
import { Footer, Header } from "../../../../../components/site";
import { JsonLd } from "../../../../../components/json-ld";
import { getPost, getPosts } from "../../../../../lib/posts";
import { defaultSocialImage, pageMetadata, siteName, siteUrl } from "../../../../../lib/seo";
import { coverSize } from "../../../../../lib/media-rules";
import { NewsletterSignup } from "../../../../../components/newsletter-signup";
import { ShareToolbar } from "./share-toolbar";
import styles from "./follow.module.css";

function humanDate(date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function generateStaticParams() {
  return getPosts().map(({ path }) => {
    const [, year, month, day, slug] = path.split("/");
    return { year, month, day, slug };
  });
}

export async function generateMetadata({ params }) {
  const post = getPost(await params);
  if (!post) return {};

  return {
    ...pageMetadata({
      path: post.path,
      title: post.title,
      description: post.description,
      image: post.image && { url: post.image, alt: post.imageAlt },
      article: {
        publishedTime: post.date,
        modifiedTime: post.updated || undefined,
        authors: post.author === siteName ? [`${siteUrl}/`] : undefined,
        tags: post.tags,
      },
    }),
    ...(post.seoTitle && { title: { absolute: post.seoTitle } }),
    robots: { "max-image-preview": "large" },
  };
}

export default async function Post({ params }) {
  const post = getPost(await params);
  if (!post) notFound();

  const shareUrl = `${siteUrl}${post.path}`;
  const image = new URL(post.image || defaultSocialImage, siteUrl).href;
  const isSiteAuthor = post.author === siteName;
  const related = getPosts()
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => ({
      candidate,
      sharedTags: candidate.tags.filter((tag) => post.tags.includes(tag)).length,
    }))
    .filter(({ sharedTags }) => sharedTags > 0)
    .sort((first, second) => second.sharedTags - first.sharedTags)
    .slice(0, 3)
    .map(({ candidate }) => candidate);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Writing", path: "/blog/" },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${shareUrl}#article`,
        headline: post.title,
        description: post.description,
        image,
        datePublished: post.date,
        dateModified: post.updated || post.date,
        inLanguage: "en",
        author: {
          "@type": "Person",
          name: post.author,
          ...(isSiteAuthor && { "@id": `${siteUrl}/#person`, url: `${siteUrl}/` }),
        },
        publisher: { "@id": `${siteUrl}/#person`, "@type": "Person", name: siteName },
        mainEntityOfPage: { "@type": "WebPage", "@id": shareUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map(({ name, path }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: `${siteUrl}${path}`,
        })),
      },
    ],
  };

  return (
    <>
      <Header />
      <main className="page article" id="main-content">
        <nav aria-label="Breadcrumb" className="byline">
          {breadcrumbs.map(({ name, path }, index) => (
            <span key={path}>
              {index > 0 && <span aria-hidden="true"> / </span>}
              <Link href={path}>{name}</Link>
            </span>
          ))}
        </nav>
        <article>
          <h1>{post.title}</h1>
          <p className="byline">
            <span aria-hidden="true">📅 </span>
            <time dateTime={post.date}>{humanDate(post.date)}</time>
            {" · "}
            {isSiteAuthor ? <Link href="/" rel="author">{post.author}</Link> : post.author}
            {post.updated && post.updated !== post.date && (
              <>{" · Updated "}<time dateTime={post.updated}>{humanDate(post.updated)}</time></>
            )}
          </p>
          {post.image && <Image className="cover" src={post.image} alt={post.imageAlt} {...coverSize} sizes="(max-width: 1152px) 83vw, 960px" />}
          <nav className={styles.follow} aria-label="Follow Truong Phan">
            <span>Find me online</span>
            <a href="https://x.com/infantiablue">X <b aria-hidden="true">↗</b></a>
            <a href="https://github.com/infantiablue">GitHub <b aria-hidden="true">↗</b></a>
          </nav>
          <div className="markdown"><Markdown>{post.content}</Markdown></div>
        </article>
        <ShareToolbar title={post.title} url={shareUrl} />
        <NewsletterSignup />
        {related.length > 0 && (
          <section className="related-posts" aria-labelledby="related-posts-title">
            <h2 id="related-posts-title">Related writing</h2>
            <ul>{related.map(({ path, title }) => <li key={path}><Link href={path}>{title}</Link></li>)}</ul>
          </section>
        )}
      </main>
      <JsonLd data={schema} />
      <Footer />
    </>
  );
}
