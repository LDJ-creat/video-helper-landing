# Video-Helper Landing

**Interactive browser demo** for the AI-powered Video-Helper learning assistant: mindmaps, structured notes, AI Q&A, and quizzes.

中文说明：[README.md](./README.md)

## Live Demo

- **Demo**: https://ldj-creat.github.io/video-helper-landing/
- **Chinese**: https://ldj-creat.github.io/video-helper-landing/zh/
- **Main open-source project**: https://github.com/LDJ-creat/video-helper
- **Download app**: https://github.com/LDJ-creat/video-helper/releases

## What This Repository Is

This repository hosts the **landing and interactive demo site** for [Video-Helper](https://github.com/LDJ-creat/video-helper). It showcases the product UX with a Kubernetes sample demo and links users to the full application on GitHub.

The complete monorepo (video pipeline, backend services, full editor) lives in the main repository.

## Demo Highlights

- Interactive mindmaps from video knowledge
- Structured, timestamped notes with keyframe screenshots
- Context-aware AI Q&A
- Auto-generated practice quizzes

## Local Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on GitHub Pages

Pushes to `main` trigger GitHub Actions to build and deploy `out/`. For the first deployment, choose **GitHub Actions** under **Settings → Pages → Source**.

## SEO Files

| Path | Purpose |
|------|---------|
| `/robots.txt` | Crawler rules and sitemap reference |
| `/sitemap.xml` | Site URLs (`/`, `/zh/`) |
| `/llms.txt` | LLM-readable project summary |
| `/og.png` | Open Graph social share image |

## Search Console Setup

See [docs/SEARCH_CONSOLE.md](./docs/SEARCH_CONSOLE.md) after deployment.

## License

Same as the main project. See the [Video-Helper repository](https://github.com/LDJ-creat/video-helper).
