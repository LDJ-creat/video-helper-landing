# Search Console Setup Checklist

Complete these steps after deploying to `https://video-helper-landing.vercel.app/`.

## 1. Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console).
2. Add property: `video-helper-landing.vercel.app`.
3. Choose **HTML tag** verification and copy the `content` value from the meta tag.
4. Uncomment and fill in `verification.google` inside [`src/lib/seo/metadata.ts`](../src/lib/seo/metadata.ts):

```ts
verification: {
  google: "YOUR_GOOGLE_VERIFICATION_TOKEN",
},
```

5. Redeploy to Vercel.
6. Click **Verify** in Search Console.
7. Submit sitemap: `https://video-helper-landing.vercel.app/sitemap.xml`.
8. Use **URL Inspection** to request indexing for:
   - `https://video-helper-landing.vercel.app/`
   - `https://video-helper-landing.vercel.app/zh`

## 2. Bing Webmaster Tools

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Add site: `https://video-helper-landing.vercel.app/`.
3. Copy the `msvalidate.01` content value.
4. Add to the same `verification` block in [`src/lib/seo/metadata.ts`](../src/lib/seo/metadata.ts):

```ts
verification: {
  google: "YOUR_GOOGLE_VERIFICATION_TOKEN",
  other: {
    "msvalidate.01": "YOUR_BING_VERIFICATION_TOKEN",
  },
},
```

5. Redeploy and verify.
6. Submit sitemap: `https://video-helper-landing.vercel.app/sitemap.xml`.

## 3. Post-Deploy Validation

- View page source and confirm meta tags + JSON-LD are present.
- Open `https://video-helper-landing.vercel.app/robots.txt`.
- Open `https://video-helper-landing.vercel.app/sitemap.xml`.
- Open `https://video-helper-landing.vercel.app/llms.txt`.
- Test social cards:
  - [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
  - [Twitter Card Validator](https://cards-dev.twitter.com/validator)
- Test structured data:
  - [Google Rich Results Test](https://search.google.com/test/rich-results)

## 4. Ongoing Monitoring

- Check indexing with: `site:video-helper-landing.vercel.app`
- Review Search Console coverage reports weekly during the first month.
- After changing OG image or metadata, re-scrape social debuggers to refresh cache.
