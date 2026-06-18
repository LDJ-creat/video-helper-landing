# Video-Helper Landing

**Video-Helper 在线互动演示页** — 在浏览器中体验 AI 视频学习助手的核心能力：思维导图、结构化笔记、AI 问答与练习题。

English version: [README.en.md](./README.en.md)

## Live Demo

- **在线演示**：https://video-helper-landing.vercel.app/
- **中文版**：https://video-helper-landing.vercel.app/zh
- **完整开源项目**：https://github.com/LDJ-creat/video-helper
- **下载客户端**：https://github.com/LDJ-creat/video-helper/releases

## What This Repository Is

本仓库是 [Video-Helper](https://github.com/LDJ-creat/video-helper) 的 **Landing / Demo 站点**，用于：

- 展示产品核心交互（Kubernetes 示例 Demo）
- 引导用户访问 GitHub 主仓库与 Releases
- 提供可被搜索引擎与 AI 爬虫发现的产品说明

主应用（前后端 Monorepo、视频分析流水线、完整编辑器）请前往主仓库。

## Features Highlighted in the Demo

- **互动思维导图**：自动可视化视频知识结构
- **结构化笔记**：带时间戳与关键帧截图
- **AI 问答**：基于视频上下文的智能对话
- **知识测评**：自动生成练习题

## Local Development

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看页面。

## Deploy on Vercel

本项目默认通过 Vercel 部署。推送至 Git 后 Vercel 会自动构建。

环境要求：

- Node.js 20+
- Next.js 16 App Router

## SEO Files

| 路径 | 说明 |
|------|------|
| `/robots.txt` | 爬虫规则与 sitemap 入口 |
| `/sitemap.xml` | 站点 URL 列表（`/`、`/zh`） |
| `/llms.txt` | 供 LLM 爬虫阅读的项目摘要 |
| `/og.png` | 社交分享 Open Graph 图片 |

## Search Console Setup

部署完成后，请按 [docs/SEARCH_CONSOLE.md](./docs/SEARCH_CONSOLE.md) 提交 sitemap 并完成站长验证。

## License

与主项目保持一致，详见 [Video-Helper 主仓库](https://github.com/LDJ-creat/video-helper)。
