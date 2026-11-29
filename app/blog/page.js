import { Footer, Header } from "../../components/site";
import { PostList } from "../../components/post-list";
import { getPosts } from "../../lib/posts";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata({ path: "/blog/", title: "Writing on JavaScript, Web Development, and AI", description: "Browse Truong Phan’s JavaScript tutorials, Vue and React projects, and practical articles about AI agents and browser-based language models." });
export default function Blog() {
  return (
    <>
      <Header />
      <main className="page" id="main-content">
        <h1>Writing</h1>
        <p>JavaScript tutorials, practical web development projects, and articles on building with AI.</p>
        <PostList posts={getPosts()} />
      </main>
      <Footer />
    </>
  );
}
