# Kyuubi 引擎与数据湖排障

Kyuubi 可以接受 JDBC 连接时，Spark 引擎仍可能尚未启动。排障时记录会话用户、请求时间、队列和 Application ID，按请求经过的顺序查找故障。

## 检查引擎配置

1. 确认同集群的 [Hive Metastore](./hive)、HDFS 和 YARN 可用。高可用模式另检查 ZooKeeper 服务发现。
2. 对照[版本矩阵](../reference/compatibility)核对 Spark、Scala、SQL 扩展和数据湖运行包。接入 Kyuubi Ranger 插件前先确认所选 Spark 版本支持。
3. 从配置证据核对实际 Catalog 名。Paimon 和 Iceberg 同时启用时必须使用不同名称。若其中一个使用 `spark_catalog`，查询另一种格式时显式指定对应 Catalog。

## 验证首条 SQL

通过 JDBC 或 Hue 的 Kyuubi 数据源，使用专属测试用户执行以下查询。最后一条使用默认的 Paimon 名称，按实际配置替换。

```sql
SELECT 1;
SELECT COUNT(*) AS row_count, SUM(id) AS id_sum FROM range(100);
SHOW TABLES IN paimon.default;
```

第二条应返回 100 和 4950。进入「集群拓扑 → 服务列表 → Kyuubi → 更多 → Spark 应用」，按用户和时间核对带有 `kyuubi` 标签的应用。共享引擎可能沿用已有 ID。若要验证冷启动，先确认测试用户没有可复用引擎，再核对新 ID 和启动时间。

## 按故障位置处理

| 现象 | 处理 |
| --- | --- |
| 没有应用 ID，提示 impersonate | 检查实际 Kyuubi 主机及明确授权的代理用户，核对 HDFS 和 YARN 的代理规则是否都已生效。避免使用通配授权 |
| 提交前报目录无权写入 | 检查服务账号的 `/user/kyuubi` 和代理用户家目录的属主、写权限，用对应身份复验 |
| 应用处于 ACCEPTED | 进入 [YARN](./yarn) 检查等待队列和资源 |
| 能查表但 Hue 列表报 PaimonStorageHandler | 检查 Paimon Hive Connector 是否分发到引擎，核对新引擎加载的依赖，并重新打开表列表 |
| 同名表结果不符 | 使用完整的 Catalog、数据库和表名复查，核对当前会话的默认 Catalog |

确认没有其他会话共用后，才可关闭目标引擎。结果不明时先查 YARN 最终状态和审计记录。更新依赖后用新引擎复验，保留原应用 ID 便于对照。

## 在 Hue 中浏览 HDFS

在同集群部署 HDFS 和 Hue 后，下发 Hue 配置并重启 Hue。非高可用且只有一台 NameNode 时使用其 WebHDFS，其他拓扑使用 HttpFS。缺少有效文件系统地址或相应端点时，文件浏览保持关闭。

使用 Simple 模式时，在目标端点仅允许实际 Hue 主机上的 `hue` 代理明确授权的用户。保留已有 Kyuubi 规则，避免使用通配符。刷新代理授权后登录 Hue，打开文件浏览器，检查自己的 HDFS 家目录，再切回 Kyuubi 编辑器核对数据库列表。

若出现 403，先核对目标端点的代理规则和请求来源，再检查登录用户的目录权限。能查询 SQL 不代表具备文件访问权限。

<!-- 手册核对 7c22494c6eec：核对引擎、数据湖参数和代理授权。请完善正文或确认无影响后删除本提示。 -->
