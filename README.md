# AtlasOne 中文产品手册

使用 VitePress 构建。推荐 Node.js 22 和 npm。首次运行执行 `npm ci`，再用 `npm run dev` 启动开发服务器。

执行 `npm run build` 生成静态站点，`npm run preview` 本地预览。本分支只维护 1.0 内容，单版本产物不得覆盖网站根目录。全文搜索索引随站点生成，不依赖外部搜索服务。

[首页](docs/index.md) · [导航和侧边栏](docs/.vitepress/config.ts) · [跨仓库维护规范](AGENTS.md)

合并前运行 Manual checks。推送后由 main 统一构建、验证和发布。详见[主线发布说明](https://github.com/melin/atlasone-website/blob/main/README.md)。
