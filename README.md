# truongphan.com

[![Netlify Status](https://api.netlify.com/api/v1/badges/b8f49dbc-85ce-45d6-a0e1-08b0cb131f05/deploy-status)](https://app.netlify.com/sites/truongphan/deploys)

Built on Next.js with Markdown posts in `src/blog/posts/`.

## Admin publishing

`/admin/` edits Markdown articles and their metadata, and uses the client-only Filerobot image editor (crop, resize, rotate, filters, annotation, and watermarking). The media library accepts reusable standalone images; an article editor can select one later as a cover. Article banners and covers use **1200 × 675 pixels (16:9)** by default. Unpublished text changes are saved as browser-local drafts; publishing and media actions commit to GitHub, then Vercel deploys the normal Git update. Browser drafts are available only on the device and browser where they were written. Filerobot is pinned to its React 19 beta release because the stable line does not document React 19 support. Configure these environment variables locally and in Vercel:

```
ADMIN_PASSWORD=use-a-long-unique-password
ADMIN_SESSION_SECRET=use-a-long-random-secret
GITHUB_TOKEN=github-fine-grained-token-with-contents-read-write
GITHUB_REPOSITORY=infantiablue/techika
GITHUB_BRANCH=main
OPENAI_API_KEY=server-only-openai-api-key
RESEND_API_KEY=re_server-only-resend-api-key
RESEND_SEGMENT_ID=your-resend-segment-uuid
NEWSLETTER_FROM=Truong Phan <newsletter@truongphan.com>
NEWSLETTER_CONFIRMATION_SECRET=use-a-long-random-secret
NEWSLETTER_PROVIDER=resend
CRON_SECRET=use-a-long-random-secret
```

Keep the token server-side. Add Vercel Firewall rate rules for `POST /api/admin/session` and `POST /api/newsletter/subscribe` before exposing either public form.

In **Admin → Articles**, use **Move to Trash** and **Restore**. Saved articles leave or return to the public site after the Git deployment if they were published. Restore is available for 30 days. The daily Vercel cron uses `CRON_SECRET` to remove expired article contents from the publishing branch. Previous Git commits still retain their history. Browser draft Trash stays on the same device and clears expired drafts when the studio next opens.

### Article views

Published articles show GA4 page views for the last 30 completed days in the property's timezone. The report uses the public article path on `truongphan.com` and includes repeat views. Enable the [Google Analytics Data API](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com) in a Google Cloud project, create a service account, and grant its email **Viewer** access in GA4 under **Admin → Property access management**.

Set `GA4_PROPERTY_ID` to the numeric ID of the GA4 property serving `G-SKQB1ZFXMY`. Set `GA4_SERVICE_ACCOUNT_JSON` to the service-account key file's JSON as a server-only secret in Vercel Production or `.env.local`. Redeploy after adding production variables. The article list shows a status message when the connection is missing or the report is unavailable.

## Newsletter

Article readers can subscribe from the article footer. They confirm their email before being added to the configured Resend Segment. Vercel creates a provider draft every Friday at 09:00 ICT from posts first published since the last sent weekly digest. Review, export, or explicitly send drafts in `/admin/newsletter/`. Create the Segment and set the newsletter variables in Vercel before enabling this flow.

## Quotes

`/admin/quotes/` uses the existing admin session. A private Vercel Blob store holds `quotes/quotes.json` and its covers. Publishing makes a quote and its cover available at `/quotes/` immediately. Unpublishing restricts both to the admin session again.

Connect a private Blob store to the site in Vercel. The deployed app uses the store's managed credentials. For local maintenance, set `BLOB_READ_WRITE_TOKEN` using a server-only token from that store. A short-lived Vercel OIDC token with `BLOB_STORE_ID` also works. Set `GOOGLE_BOOKS_API_KEY` if your Google Books requests require a key.

Validate the archive with `node scripts/import-wordcy-quotes.mjs --check /path/to/quotes-with-covers.zip`. Run the command without `--check` to import using the configured store. Existing IDs, edits, and visibility settings are preserved on reruns. New archive imports start private for review. Quotes created in the editor publish on save and can be unpublished from the edit screen.
