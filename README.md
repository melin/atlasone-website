# AtlasOne 中文产品手册

使用 VitePress 构建。推荐 Node.js 22 和 npm。首次运行执行 `npm ci`，再用 `npm run dev` 启动开发服务器。

执行 `npm run build` 生成静态站点，`npm run preview` 本地预览。部署时将 `docs/.vitepress/dist/` 内容放到站点根路径，通过 HTTP 服务访问。全文搜索索引随站点生成，不依赖外部搜索服务。

[首页](docs/index.md) · [导航和侧边栏](docs/.vitepress/config.ts) · [跨仓库维护规范](AGENTS.md)
