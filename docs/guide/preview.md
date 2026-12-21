# AtlasOne 1.0.0 中文产品手册预览版说明

本手册适用于 AtlasOne 控制面 **v1.0.0-rc.1**（仅支持全新安装），以产品提交 `9d3f851f` 为基准。该提交声明的内置 Agent 版本为 `1.18.212`。预览版是手册的发布状态，现场版本与运行状态请分别核对。

## 使用前核对版本

1. 在控制台侧栏查看平台版本。同一版本号可能对应不同构建，排查差异时一并核对交付包和发布记录。
2. 在「Agent 证书」核对控制面内置版本及主机最近心跳上报的版本。自动续期的最低版本与本次内置版本不同，详见 [Agent 管理](../operations/agent)。
3. 按[组件版本兼容矩阵](../reference/compatibility)检查候选版本，再到[制品中心](../cluster/artifacts)核对目标发行版与 CPU 架构对应的实际库存。

## 按任务阅读

| 场景 | 建议顺序 |
| --- | --- |
| 从零搭建 | [环境要求](../installation/requirements) → [安装控制面](../installation/console) → [创建首个集群](./first-cluster) |
| 已有集群新增组件 | [添加与部署服务](../cluster/services) → [配置继承与生效](../cluster/config) → [任务与故障定位](../operations/tasks) |
| 修改平台名称或升级策略 | [系统配置](../operations/system-settings) |
| 值班接到告警 | [监控告警](../operations/monitoring) → [故障排查](../operations/troubleshooting) → [首次巡检](./start) |
| 准备维护窗口 | [备份与恢复](../operations/backup) → [版本升级](../operations/upgrade) → [Agent 管理](../operations/agent) |

## 适用边界

- 专项手册覆盖 HDFS、YARN、Hive、Kyuubi、Kerberos 和 Ranger。版本矩阵中列有更多组件，其具体组合需要另行验收。
- 截图取自测试环境，已隐藏主机与账号等信息。图中的资源数量、版本序号和告警统计仅用于识别界面。可见菜单和操作还受账号权限、集群模式与服务状态影响。
- 安装、恢复及升级步骤按文中环境编写。执行前先用隔离环境验证对应版本、数据备份和回退路径。手册预览不代表已完成生产恢复演练。
