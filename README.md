# AtlasOne 中文产品手册

使用 VitePress 构建。推荐 Node.js 22 和 npm。首次运行执行 `npm ci`，再用 `npm run dev` 启动开发服务器。

执行 `npm run build` 生成静态站点，`npm run preview` 本地预览。单版本预览不可直接发布。全文搜索索引随站点生成，不依赖外部搜索服务。

[首页](docs/index.md) · [导航和侧边栏](docs/.vitepress/config.ts) · [跨仓库维护规范](AGENTS.md)

## 多版本发布

网站 main 的 versions.json 指定推荐版、各分支和提示。首次检出后运行 `git fetch origin` 和 `npm ci`。在 main 执行：

```sh
npm run build:versions
python3 -m http.server 8080 --bind 127.0.0.1 -d site
```

访问 http://127.0.0.1:8080/atlasone-website/ 。根入口与旧文档链接指向推荐版。选择器保留同名页面、查询参数及锚点，缺页回目标首页。每版独立索引。开发版存放在 main，维护版从 branch-1.0 等已提交分支构建。

## 自动检查与发布

本地使用 Node.js 22、Python 3.10+ 和 Google Chrome。执行 `npm ci`、`npm run build:versions`、`npm test`。浏览器无头运行，测试服务器只监听本机随机端口。检查站内链接、锚点、图片、中文搜索与版本隔离、历史地址、缺页回退和 390 / 768 / 1440 像素布局。外部网站可用性不在检查范围内。

- 指向 main 或维护分支的 PR 运行 Manual checks。维护分支检查从 main 读取工具和清单，使用待合并的维护版文档。PR 没有部署权限。
- main 推送触发 Publish manuals。维护分支推送先执行 Manual checks，通过后由 main 重新检出源码并发布。新维护分支应保留对应的 docs-check.yml。
- 发布根据 gh-pages 中的 manual-revisions.json 比对来源提交。仅一版变化时复用其他版本。清单变更、多版变化或首次发布时完整构建。部署检查失败时保留线上版本。
- 在 Actions → Publish manuals → Run workflow 选择 main，输入 all、main 或 1.0。命令行可用 `sh scripts/publish.sh 1.0`（需要登录 GitHub CLI）。部署成功后更新 gh-pages 静态快照。若仅镜像失败，重新运行失败的任务。回退时还原对应源码提交并重新发布。
- Pages 来源使用 GitHub Actions，github-pages 环境仅允许 main 部署。PR 未通过时应由维护者拒绝合并。需要强制阻止合并时，在仓库分支规则中要求 check 通过。

### 截图和敏感信息

新增或替换截图前逐张检查，遮盖账号、主机名、内网地址、凭据和业务数据。确认后用 `shasum -a 256 图片路径` 计算摘要，将审核通过的 SHA-256 写入 main 的 scripts/reviewed-images.txt，每行一个。维护版添加截图时先合入摘要。摘要只能判断图片是否变化，不能识别图中文字。文本扫描拦截常见密钥格式和内网 IPv4，仍需人工审阅。

## 历史手册

版本菜单的“历史手册”打开 /atlasone-website/archive/，正式版地址为 /atlasone-website/archive/X.Y.Z/。历史手册保留原页面、截图、搜索索引与静态资源，不随维护分支更新。发布前需在对应维护分支确认版本描述和安装包已经定稿，并保持旧版截图的审核摘要。

1. 产品正式标签 vX.Y.Z 通过专用令牌在网站建立带注释的 manual-source/vX.Y.Z 标签，指向首次锁定的 branch-X.Y 提交。仅使用产品短提交号进行关联。
2. 网站接收 freeze-manual 通知，扫描全部来源。首次生成归档并通过质量检查后，独立任务将目录树固定为 manual-frozen/vX.Y.Z 标签。后续只恢复并核对该目录，不重新构建。两个标签前缀均由 GitHub 标签规则禁止更新和删除。
3. 页面部署后核对 archive/index.json 和对应版本的 snapshot.json。sha256 是对相对路径到文件 SHA-256 映射的有序 JSON 计算的摘要，排除 snapshot.json 本身。原始字节可从冻结标签提取。
4. 构建或部署中断时在 main 重跑 Publish manuals，选择 all。源标签缺失时从产品工作流重放。发现冲突时保留现有标签，核查仓库规则与已发布记录，不通过重写旧版本修订内容。正式版说明有误时在维护分支修正并随下一补丁版归档。
