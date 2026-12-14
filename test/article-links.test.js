import assert from "node:assert/strict";
import test from "node:test";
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
