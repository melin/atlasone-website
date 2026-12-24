# 创建首个集群

使用已[安装的控制面](../installation/console)和三台空白测试主机，创建 Simple 模式、非高可用的 HDFS + YARN 集群。此组合无需 ZooKeeper。已有运行环境可直接做[首次巡检](./start)。

::: warning 数据保护
首次部署可能格式化 NameNode。发现旧集群标识、已有数据或挂载点异常时，停止部署并确认目录归属。不要为通过预检清空目录。
:::

## 1. 纳管主机

在「SSH 凭据」准备安装凭据，在「主机管理」添加主机并安装 Agent。核对 SSH 主机指纹。等待三台主机均有近期心跳，进入「Agent 证书」确认各主机证书有效。若安装成功但心跳缺失，检查[网络方向](../installation/requirements)及控制面通告地址。

## 2. 补齐安装包

在「制品中心 → 制品操作 → 制品需求与补齐」检查目标架构下的 HDFS、YARN 3.3.6 和所需 JDK。缺包时使用可用的下载来源或导入离线包。刷新后核对版本、系统族和架构与[兼容矩阵](../reference/compatibility)一致。

## 3. 通过创建集群向导部署

| 步骤 | 操作 |
| --- | --- |
| 基本信息 | 填写可区分的测试集群名称，确认目标环境 |
| 选择节点 | 选择三台已纳管、同架构的空白主机 |
| 组件与模式 | 选择 HDFS 和 YARN，关闭高可用和 Kerberos，取消其他可选组件 |
| 角色分配 | 检查 NameNode 和 ResourceManager 各一个，在工作节点上分配 DataNode 和 NodeManager，记下两类工作角色的数量 |
| 确认部署 | 复核角色、主机和数据目录，处理预检阻断项后提交。准备未完成时保存草稿 |

### 可选的双节点 OpenLDAP（开发版）

新建集群使用内置认证时，OpenLDAP 默认仍为单节点。需要在主节点停机期间继续读取时，在角色分配中为 OpenLDAP 勾选两台不同主机。主机 ID 较小的一台负责写入，另一台只读。已有单机目录不能直接扩为双机。

1. 两台主机均需 Agent 1.18.217 或以上、OpenLDAP 及命令行工具，写主需能加载 syncprov。确认双方可按登记的主机名解析，副本能访问写主的 TCP 636。
2. 在安全环境使用产品源码中的 `bash deploy/ldap/prepare-pair.sh ldap-a.example.org ldap-b.example.org ./ldap-new`，按主机 ID 从小到大替换两个名称，输出目录须不存在。把 primary 和 replica 目录分别安全复制到对应主机，目录本身命名为 `/etc/atlasone/ldap-ha`，属主 root，目录权限 0700，文件权限 0600。禁止跨节点共享私钥。部署成功后移走临时副本，妥善备份凭据，证书有效期为 365 天。
3. 平台 LDAP 登录需在各控制面 JVM 信任两张证书，设置 `atlasone.auth.ldap-host=ldap-a.example.org,ldap-b.example.org` 和 `atlasone.auth.ldap-base-dn=ou=users,dc=c42,dc=atlasone`，将 42 换为实际集群 ID。重启控制面后用已登记的目录账号验证。其他读取客户端也需单独配置两个 LDAPS 地址。Ranger UserSync 仍依赖同机目录，不能自动切换。

在隔离环境写入测试用户并确认副本可查，再停写主验证读取。平台仅在建立连接失败时尝试下一地址，密码被拒绝后停止。异步复制存在延迟，故障期间可能读到旧数据。写主恢复前暂停修改账号和权限。恢复后比较两端记录，禁止把副本直接改为写主。

## 4. 核对运行结果

1. 在「任务中心」打开本次部署任务，确认步骤成功。若中断，先看[失败步骤和日志](../operations/tasks)，确认已完成的初始化步骤，再决定是否重试。
2. 切到新集群，在角色实例列表检查 NameNode、ResourceManager 和工作角色。核对 HDFS 存活 DataNode 数和 YARN 活跃 NodeManager 数是否分别等于计划数量。
3. 若已安装并配置该集群的客户端，用有访问权限的用户执行以下只读检查。第一条应能访问根目录，第二条应列出已注册的运行节点。

```bash
hdfs dfs -ls /
yarn node -list
```

工作节点数量不足时，先核对对应实例日志、主机名解析和服务端口。确认注册正常后，进入 [YARN 队列与应用](../operations/yarn)检查调度资源。
