import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { articleLinks } from "../scripts/article-links.mjs";

test("article validation skips code, comments and images", () => {
  const example = '<a href="/2026/01/01/example/">Example</a>';
  assert.deepEqual(articleLinks([
    "`" + example + "` and `[example](/2026/01/01/example/)`",
    "~~~html\n" + example + "\n~~~",
    "<!-- " + example + " -->",
    "![image](/2026/01/01/image.png)",
  ].join("\n\n")), []);
});

test("article validation checks Markdown, reference and HTML links without queries or fragments", () => {
  assert.deepEqual(articleLinks(`
[post](/2026/01/01/post/#details) and [another][ref]

[ref]: /2026/01/02/another/?source=blog

<a href='/2026/01/03/missing/'>Missing</a>
`), ["/2026/01/01/post/", "/2026/01/02/another/", "/2026/01/03/missing/"]);
});

test("only previously public Trash entries exempt links from content validation", (t) => {
  const fixture = mkdtempSync(join(tmpdir(), "techika-trash-links-"));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  mkdirSync(join(fixture, "src/blog/posts"), { recursive: true });
  symlinkSync(fileURLToPath(new URL("../public", import.meta.url)), join(fixture, "public"));
  writeFileSync(join(fixture, "src/contact.md"), "Contact");
  writeFileSync(join(fixture, "src/credits.md"), "Credits");
  writeFileSync(join(fixture, "src/projects.md"), "[Example](/2026/12/10/example/)");
  const command = fileURLToPath(new URL("../scripts/check-content.mjs", import.meta.url));
  const check = () => spawnSync(process.execPath, [command], { cwd: fixture, encoding: "utf8" });

  const trash = join(fixture, "src/blog/trash");
  for (const origin of ["draft", "local", "published"]) mkdirSync(join(trash, origin, "2026-12-10"), { recursive: true });
  const archive = "2026-12-10/1797724800000-example.md";
  const original = join(trash, "draft", archive);
  writeFileSync(original, "Archived Markdown");
  assert.match(check().stderr, /projects links to an unavailable article/);
  renameSync(original, join(trash, "local", archive));
  assert.match(check().stderr, /projects links to an unavailable article/);
  const published = join(trash, "published", archive);
  renameSync(join(trash, "local", archive), published);
  assert.equal(check().status, 0);
  renameSync(published, published.replace(/\.md$/, ".deleted"));
  assert.equal(check().status, 0);
});
