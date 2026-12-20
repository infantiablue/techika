import assert from "node:assert/strict";
import test from "node:test";
import { JWT } from "google-auth-library";
import { getArticleViews, getMostViewedArticles } from "../lib/article-views.js";
import { articlePath } from "../lib/posts.js";

test("the dashboard ranks the five most viewed public articles and skips zero views", () => {
  const posts = ["/new/", "/old/", "/popular/", "/visited/", "/another/", "/unseen/"].map((path) => ({ path, title: path }));
  const counts = new Map([["/new/", 0], ["/old/", 3], ["/popular/", 9], ["/visited/", 5], ["/another/", 3], ["/removed/", 20]]);
  assert.deepEqual(getMostViewedArticles(posts, counts).map(({ path, views }) => [path, views]), [
    ["/popular/", 9], ["/visited/", 5], ["/old/", 3], ["/another/", 3],
  ]);
  counts.set("/new/", 10);
  counts.set("/unseen/", 1);
  assert.deepEqual(getMostViewedArticles(posts, counts).map(({ path }) => path), ["/new/", "/popular/", "/visited/", "/old/", "/another/"]);
});

test("article views use GA4 views for the production host and combine trailing-slash variants", async ({ mock }) => {
  mock.method(console, "warn", () => {});
  const env = process.env;
  mock.method(JWT.prototype, "request", async () => { throw new Error("Unexpected request"); });
  process.env = { ...env, GA4_PROPERTY_ID: "", GA4_SERVICE_ACCOUNT_JSON: "" };

  try {
    assert.deepEqual(await getArticleViews(), { status: "unconfigured" });
    process.env.GA4_PROPERTY_ID = "123456";
    process.env.GA4_SERVICE_ACCOUNT_JSON = JSON.stringify({ client_email: "test@example.com", private_key: "unused" });

    const path = articlePath("2026-12-01", "test-article");
    const row = (value, views) => ({ dimensionValues: [{ value }], metricValues: [{ value: views }] });
    const rows = [row(path, "5"), row(path.slice(0, -1), "7")];
    let request;
    let rowCount = rows.length;
    JWT.prototype.request.mock.mockImplementation(async (options) => {
      request = options;
      return { data: { rows, rowCount } };
    });

    const result = await getArticleViews();
    assert.equal(request.url, "https://analyticsdata.googleapis.com/v1beta/properties/123456:runReport");
    assert.deepEqual(request.data.dateRanges, [{ startDate: "30daysAgo", endDate: "yesterday" }]);
    assert.deepEqual(request.data.metrics, [{ name: "screenPageViews" }]);
    assert.equal(request.data.dimensionFilter.andGroup.expressions[0].filter.stringFilter.value, "truongphan.com");
    assert.deepEqual(result, { status: "ready", counts: new Map([[path, 12]]) });

    rowCount += 1;
    assert.deepEqual(await getArticleViews(), { status: "unavailable" });
  } finally {
    process.env = env;
  }
});
