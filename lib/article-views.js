import { JWT } from "google-auth-library";
import { siteUrl } from "./seo.js";

export function getMostViewedArticles(posts, counts) {
  return posts.map(({ path, title }) => ({ path, title, views: counts.get(path) ?? 0 }))
    .filter(({ views }) => views > 0)
    .sort((first, second) => second.views - first.views)
    .slice(0, 5);
}

export async function getArticleViews() {
  const { GA4_PROPERTY_ID, GA4_SERVICE_ACCOUNT_JSON } = process.env;
  if (!GA4_PROPERTY_ID || !GA4_SERVICE_ACCOUNT_JSON) return { status: "unconfigured" };

  try {
    const { client_email, private_key } = JSON.parse(GA4_SERVICE_ACCOUNT_JSON);
    if (!/^\d+$/.test(GA4_PROPERTY_ID) || !client_email || !private_key) {
      throw new Error("Invalid Analytics configuration");
    }

    const auth = new JWT({
      email: client_email,
      key: private_key,
      scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
      transporterOptions: { signal: AbortSignal.timeout(5000) },
    });
    const { data } = await auth.request({
      method: "POST",
      url: `https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runReport`,
      retry: false,
      data: {
        dateRanges: [{ startDate: "30daysAgo", endDate: "yesterday" }],
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }],
        dimensionFilter: {
          andGroup: {
            expressions: [
              { filter: { fieldName: "hostName", stringFilter: { matchType: "EXACT", value: new URL(siteUrl).hostname } } },
              { filter: { fieldName: "pagePath", stringFilter: { matchType: "FULL_REGEXP", value: "/[0-9]{4}/[0-9]{2}/[0-9]{2}/[^/]+/?" } } },
            ],
          },
        },
        limit: "250000",
      },
    });

    const { rows = [], rowCount, metadata } = data;
    if (rowCount > rows.length || metadata?.subjectToThresholding || metadata?.dataLossFromOtherRow || metadata?.samplingMetadatas?.length) {
      throw new Error("Incomplete Analytics report");
    }
    const counts = new Map();
    for (const { dimensionValues, metricValues } of rows) {
      const path = dimensionValues[0].value.replace(/\/?$/, "/");
      const views = metricValues[0].value;
      if (!/^\d+$/.test(views) || !Number.isSafeInteger(Number(views))) throw new Error("Invalid Analytics view count");
      counts.set(path, (counts.get(path) ?? 0) + Number(views));
    }
    return { status: "ready", counts };
  } catch (error) {
    console.warn("GA4 article views unavailable.", error.response?.status ?? error.name);
    return { status: "unavailable" };
  }
}
