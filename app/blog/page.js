import { Footer, Header } from "../../components/site";
import { PostList } from "../../components/post-list";
import { getPosts } from "../../lib/posts";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata({ path: "/blog/", title: "Writing on JavaScript, Web Development, and AI", description: "Browse Truong Phan’s JavaScript tutorials, Vue and React projects, and practical articles about AI agents and browser-based language models." });

function topic({ tags }) {
  if (tags.includes("ai") || tags.includes("llm")) return "AI and agents";
  if (tags.includes("api")) return "Web apps and APIs";
  if (tags.includes("javascript")) return "JavaScript";
  return "Essays and reviews";
}

export default function Blog() {
  const byTopic = Object.create(null);
  for (const post of getPosts()) {
    (byTopic[topic(post)] ??= []).push(post);
  }
  const sections = Object.entries(byTopic).map(([title, posts]) => ({
    title, posts, id: title.toLowerCase().replaceAll(" ", "-"),
  }));
  return (
    <>
      <Header />
      <main className="page" id="main-content">
        <h1>Writing</h1>
        <p>JavaScript tutorials, practical web development projects, and articles on building with AI.</p>
        <nav aria-label="Writing topics" className="writing-topics">
          {sections.map(({ title, id }) => <a key={id} href={`#${id}`}>{title}</a>)}
        </nav>
        {sections.map(({ title, posts, id }) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            <PostList posts={posts} />
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
