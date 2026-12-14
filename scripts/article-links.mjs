import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

export function articleLinks(content) {
  const paths = [];
  function collectLink({ href }) {
    if (/^\/\d{4}\//.test(href)) paths.push(href.split(/[?#]/, 1)[0]);
    return null;
  }
  renderToStaticMarkup(createElement(Markdown, {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeRaw],
    components: { a: collectLink },
  }, content));
  return paths;
}
