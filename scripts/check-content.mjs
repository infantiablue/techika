import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getAllPosts } from "../lib/posts.js";
import { articleTrashDirectory, articleTrashEntry } from "../lib/article-trash.js";
import { articleLinks } from "./article-links.mjs";

const posts = getAllPosts();
assert.equal(new Set(posts.map((post) => post.path)).size, posts.length, "post URLs must be unique");
assert.ok(posts.filter((post) => post.featured).length <= 1, "only one post may be featured");
for (const post of posts) {
  assert.ok(post.title && post.date && post.author && post.content.trim(), `${post.slug} is missing required content`);
  assert.ok(["draft", "published"].includes(post.status), `${post.slug} must have a valid publication status`);
  assert.ok(post.description, `${post.slug} is missing its search description`);
  if (post.featured) assert.ok(post.image && post.imageAlt, `${post.slug} needs a cover image and description to be featured`);
  assert.match(post.path, /^\/\d{4}\/\d{2}\/\d{2}\/.+\/$/, `${post.slug} has an invalid dated route`);
}
const published = posts.filter(post => post.status === "published");
const articlePaths = new Set(published.map(post => post.path));
if (fs.existsSync(articleTrashDirectory)) {
  for (const file of fs.readdirSync(articleTrashDirectory, { recursive: true })) {
    const retired = articleTrashEntry(`${articleTrashDirectory}/${file.split(path.sep).join("/")}`);
    if (retired?.origin === "published") articlePaths.add(`/${retired.date.replaceAll("-", "/")}/${retired.slug}/`);
  }
}
for (const { slug, content } of [...published, { slug: "projects", content: fs.readFileSync("src/projects.md", "utf8") }]) {
  for (const target of articleLinks(content)) {
    assert.ok(articlePaths.has(target), `${slug} links to an unavailable article: ${target}`);
  }
}
for (const page of ["projects", "contact", "credits"]) {
  assert.ok(fs.statSync(path.join(process.cwd(), "src", `${page}.md`)).size > 0, `${page} content is missing`);
}
for (const asset of ["assets/img/header.jpg", "favicon.ico", "favicon.png", "llms.txt", "media/basic-arithmetic-algorithm/cover.png", "media/vhnews-tutorials/banner.jpg", "media/vhnews-tutorials-p2/darkmode.png", "media/simple-notes-javascript/js-object-cheatsheet.jpg"]) {
  assert.ok(fs.existsSync(path.join(process.cwd(), "public", asset)), `${asset} is missing`);
}
console.log(`Verified ${posts.length} Markdown posts, three static pages, and public assets.`);
