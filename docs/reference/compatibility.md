# 组件版本兼容矩阵

适用于 AtlasOne main 开发版。版本清单沿用产品提交 `dcbef5da` 的核对结果，开发版变更单独标明。以下版本来自新建服务校验、引擎选项和随包制品来源。部署前请在「制品中心 → 制品操作 → 制品需求与补齐」核对目标系统和架构对应的实际库存。

- **可选版本**由向导及后端校验决定。上传其他版本不会扩大已有的版本范围。
- **内置来源**表示控制面登记了下载地址和摘要。离线环境仍需提前导入，下载地址可用性和实际库存须另行确认。
- **通用**表示来源没有限定 CPU 架构。含原生库的组件仍需核对目标系统与运行依赖。下表不代表所有组合都已真机验收。

## Hadoop 与计算服务

| 组件 | 版本 | 制品和部署条件 |
| --- | --- | --- |
| HDFS、YARN | 3.3.6 | 同一 Hadoop 发行包，AMD64、ARM64 分包，分别核对两个组件的库存 |
| ZooKeeper | 3.8.8 | 通用。HDFS 和 YARN 的高可用部署需要，非高可用时按组件依赖选择 |
| Hive | 3.1.3 | 通用。准备 HDFS、YARN、外部元数据库和对应 JDBC 驱动 |
| Tez、Tez UI | 0.10.2 | 引擎包和 UI 分开，UI 使用 Tomcat 9.0.124 |
| HBase | 2.6.7 | HDFS 存储，ZooKeeper 选主，对齐 Hadoop 3.3 系列 |
| Kyuubi | 1.12.0 | 通用。先检查 HDFS、YARN、Hive Metastore，再选 Spark 引擎 |
| Spark | 4.1.4、3.5.10 | 4.1.4 有内置来源，3.5.10 需另备。History Server 使用 Spark 发行包 |
| Flink | 1.20.5 | 发行包用于 Flink History Server，不能据此推断支持部署完整 Flink 计算集群 |
| Hue | 4.12.0 | 单实例，先部署同集群 HiveServer2。按系统族和架构另备包，登录方式随集群认证模式变化 |
| Kafka | 4.3.2、3.9.2 | 两版均按 KRaft 部署，不使用 ZooKeeper 模式 |

## Kyuubi 数据湖选型

先选 Spark，再准备同一列中的扩展和所需数据湖运行包。表格内为制品中心的版本标识。

| 项目 | Spark 3.5.10 | Spark 4.1.4 |
| --- | --- | --- |
| Scala 二进制版本 | 2.12 | 2.13 |
| KYUUBI_SQL_EXTENSION | `1.12.0-spark3.5` | `1.12.0-spark4.1` |
| PAIMON | `2.1.0-spark3.5` | `2.1.0` |
| ICEBERG | `1.12.0-spark3.5` | `1.12.0` |
| Kyuubi Ranger 插件 | 可接入，另备 1.12.0 插件 | 不支持 |

两条线的 SQL 扩展均有内置来源。Paimon 和 Iceberg 运行包需要另备。启用 Paimon 时还要核对 `PAIMON_HIVE_CONNECTOR` 的 `2.1.0-hive2.3`，它适配 Spark 内置 Hive 客户端。若查询可执行但浏览表列表时报存储处理器加载失败，先检查该连接器是否已分发至新引擎。

## 认证、授权和数据库驱动

| 制品 | 版本或来源 | 选择条件 |
| --- | --- | --- |
| Kerberos、LDAP | 目标系统软件包 | 离线网络准备匹配发行版的软件源与依赖 |
| Ranger Admin、UserSync | 2.9.0 | 新建 Admin 只选 2.9.0。来源清单还保留 Admin 2.7.0 |
| Ranger HDFS、YARN、Hive 插件 | 2.7.0 | 按服务分别选包。HBase 插件虽有来源，当前未开放接入 |
| MySQL Connector/J | 8.4.0 | Hive Metastore、Ranger 选用 MySQL 时核对 |
| PostgreSQL JDBC | 42.7.14 | Hive Metastore、Ranger 选用 PostgreSQL 时核对 |

## 分析与存储组件

| 组件 | 版本 | 内置来源与限制 |
| --- | --- | --- |
| StarRocks | 4.1.8 | Ubuntu 24.04 AMD64，FE + BE 存算一体 |
| Doris | 4.1.6 | Ubuntu 24.04 AMD64、ARM64，FE + BE 存算一体。官方 x64 包需要 AVX2 |
| Elasticsearch | 9.5.6 | AMD64、ARM64 分包，自带 JDK 21。当前模板关闭内置安全功能，部署前规划网络隔离 |
| RustFS | 1.1.0 | AMD64、ARM64 分包。多节点多盘至少四节点，Iceberg REST Catalog 为实验功能。Pool 退役需控制面和协调主机支持容量门禁（Agent 1.18.216 起）。其他活动池实时可用空间合计须达到源池已用空间的 130%。容量不足、缺失或不一致时停止提交，检查各池状态后重试。迁移完成后，在 RustFS Pool 面板选择「确认维护窗口并收尾」。确认前请停止业务访问。平台会停止全部成员、统一下发配置、启动并核验成员。失败时在任务中心重试最新收尾任务，禁止恢复已退役 Pool 的启动参数。 |
| DuckDB | 2.0.1 | 单机 Quack 服务。CLI、Quack 和 HTTPFS 扩展按同一架构和版本配套 |

### StarRocks SQL 审计（开发版，待真机验收）

仅适用于 main 开发版。每台 FE 需要 Agent 1.18.215 和 JDK 17。AuditLoader 5.0.1 随 Agent 分发。新建独立 StarRocks 默认开启，安装任务在 BE 注册后初始化审计表、安装插件并逐台验证写入。已有服务缺少审计配置时保持关闭。

1. 在「独立组件」找到运行中的 StarRocks，进入「更多操作 → SQL 审计」。修改配置需要配置编辑权限，执行任务需要服务操作权限。
2. 点击「修改配置」，开启审计并保存。默认保留 30 个日分区（可设 1～365），慢查询阈值默认 5000 毫秒（可设 100～3600000）。缩短保留期可能清理旧分区。
3. 返回「SQL 审计」，选择「补装 / 应用」，在任务中心核对各 FE 的写入验证。保存配置与插件生效分开执行。修复会重新加载插件，期间可能漏记。遇到外部插件时停止操作并核对来源。
4. 选择「验证写入」可主动复核。后台检查插件状态及上一轮标记，首次等待不代表写入成功。出现告警时检查 FE、BE、审计表和写入权限，恢复写入后等待下一轮核验。关闭开关后还需执行「停用审计」，已有表保留，仍受分区保留策略约束。

FE 本地管理连接默认使用初装 root 空口令。已设密码时，在每台 FE 的 `/var/lib/atlasone-starrocks-audit/<服务ID>/admin.properties` 配置 `user` 和 `password`，目录和文件由 starrocks 持有，权限分别为 0700、0600。管理账号需具备建库建表、修改表、查询、管理插件、创建用户及授予写入权限的能力。妥善保护该目录和 FE 插件目录。审计表 `starrocks_audit_db__.starrocks_audit_tbl__` 可能包含敏感 SQL，应限制访问。平台不提供审计明细查询。

## 部署前核对

例如在 ARM64 上新建需要 Ranger 授权的 Kyuubi，先选 Spark 3.5.10，确认该发行包和插件已入库，再按 3.5 列选择扩展。若还要启用 Iceberg，选择带 `-spark3.5` 的运行包。最后在[环境检查](../installation/requirements)中核对 Java 和网络条件。
