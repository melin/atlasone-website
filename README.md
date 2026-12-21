# AtlasOne 中文产品手册

使用 VitePress 构建。推荐 Node.js 22 和 npm。首次运行执行 `npm ci`，再用 `npm run dev` 启动开发服务器。

执行 `npm run build` 生成静态站点，`npm run preview` 本地预览。部署时将 `docs/.vitepress/dist/` 内容放到站点根路径，通过 HTTP 服务访问。全文搜索索引随站点生成，不依赖外部搜索服务。

[首页](docs/index.md) · [导航和侧边栏](docs/.vitepress/config.ts) · [跨仓库维护规范](AGENTS.md)

## 多版本发布

网站 main 的 versions.json 指定推荐版、各分支和提示。首次检出后运行 `git fetch origin` 和 `npm ci`。在 main 执行：

```sh
npm run build:versions
python3 -m http.server 8080 --bind 127.0.0.1 -d site
```

访问 http://127.0.0.1:8080/atlasone-website/ 。根入口与旧文档链接指向推荐版。选择器保留同名页面、查询参数及锚点，缺页回目标首页。每版独立索引。开发版存放在 main，维护版从 branch-1.0 等已提交分支构建。

推送源码、确认工作区干净后，用 `sh scripts/publish.sh` 发布全部版本。只更新开发版可用 `sh scripts/publish.sh main`，只更新维护版可用 `sh scripts/publish.sh 1.0`，其余版本复用远端 gh-pages 静态目录。清单变化必须全量发布。新增版本时，从相应产品手册基线创建分支，更新清单并同步主题。发布后验证旧链接、同页切换、移动布局及各版本搜索。如需回退，在 gh-pages 上用 git revert 撤销对应发布提交并推送。
