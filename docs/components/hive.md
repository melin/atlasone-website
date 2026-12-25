# Hive 元数据与查询排障

Hive Metastore（HMS）读写元数据库，HiveServer2（HS2）接收 SQL 请求。连接成功、读到表结构和完成分布式计算分别验证不同环节。

## 部署前核对

- 确认 [HDFS](./hdfs) 可读写、[YARN](./yarn) 有运行节点。按[版本矩阵](../reference/compatibility)准备 Hive 和对应 JDBC 驱动，使用独立的 MySQL 或 PostgreSQL 元数据库。
- 在[添加服务](../cluster/services)时填写数据库连接。预先建好库和账号，确认安装时具备初始化表结构的权限。已有库先备份并核对 schema 版本。
- 在任务详情中依次确认驱动分发、元数据库初始化或版本检查、HMS 启动和 HS2 启动。已有表缺失时保留初始化日志，依据配套版本的 schema 检查差异，避免重复初始化或手工猜测建表语句。

## 分段验证查询

使用目标集群的客户端连接信息登录 Beeline。认证集群先检查[票据](./kerberos)。以下示例中的库表名需替换为已授权的小型测试表。

```sql
SELECT 1;
SHOW DATABASES;
DESCRIBE demo.orders;
SELECT COUNT(*) FROM demo.orders WHERE order_id > 0;
```

| 失败位置 | 下一项检查 |
| --- | --- |
| 无法建立会话 | HS2 进程、访问地址、端口和认证方式 |
| 常量查询成功，列库或读表结构失败 | HMS 独立探活、元数据库连接及当前用户的元数据权限 |
| 表结构可读，访问数据被拒绝 | 实际执行用户、[Ranger 策略](./ranger)和 HDFS 路径权限 |
| 查询已提交但长时间无结果 | 按查询日志中的应用 ID 查看队列、容器和执行引擎日志 |

若要验证分布式执行，用执行计划确认查询确实需要计算，并核对 YARN 应用或复用的 Tez 会话。

## 切换执行引擎

在「配置中心」找到 Hive 的「切换引擎」。切换 MR 或 Tez 前记录原引擎，核对活动会话和维护窗口。使用 Tez 时确认制品、HDFS 运行包目录和访问权限。若只保存设置，运行中的 HS2 可能仍用原引擎。

应用变更后在任务中心核对分发、配置下发及 HS2 重启步骤。重新建立会话并复跑同一测试查询，核对执行日志。失败时先确认哪些实例已切换，再通过同一入口恢复原引擎并复验。

### MR 提交失败，提示无法写入 /tmp

先核对 HiveServer2 实际加载的 `mapred-site.xml`。检查 `yarn.app.mapreduce.am.staging-dir` 是否指向已初始化的 HDFS 暂存目录，并核对作业用户能否在该目录创建自己的子目录。平台默认准备的路径为 `/user/mapred/staging`。只检查 ResourceManager 的配置无法确认提交端使用的路径。不要为解决提交失败而放宽整个 `/tmp` 的权限。

若切回 Tez 后只有最后的 SQL 验收步骤连接失败，先确认 HiveServer2 已可建立新会话，再从失败步骤重试。查看应用终态时，分别记录 SQL 结果和历史服务可提供的 DAG 详情。
