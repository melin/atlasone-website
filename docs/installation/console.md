# 安装控制面

## 1.0.0 首次发布范围

首次发布仅支持在空库和新目录中全新安装。内部开发版、预览版和候选版均不承诺原地升级或数据迁移。请保留原环境与配套备份，切勿对已有库执行首次初始化。

先核对[环境要求](./requirements)。以下步骤适用于全新安装。候选包文件名可能带有 `-rc.1`，请将示例中的包名替换为实际文件名，并核对发布方提供的 SHA-256。

## 获取分发包

已有 `atlasone-1.0.0.tar.gz` 可直接解压。自行构建时，在产品源码根目录准备 JDK 17、Maven、Go 1.22 和 Node.js 22.12 或更高的 22.x 版本，执行以下命令。

```bash
npm --prefix frontend ci
mvn -f backend/pom.xml -Prelease clean package
```

将 `backend/target/atlasone-1.0.0.tar.gz` 复制到控制面主机。构建时保留内置 Agent，目标主机无需安装前端构建工具。

## 解压并准备配置

在分发包所在目录以管理员权限运行。以下脚本在安装目录或配置文件已存在时退出。

```bash
set -eu
test ! -e /opt/atlasone-console
test ! -e /etc/atlasone/console.env
mkdir /opt/atlasone-console
tar -xzf atlasone-1.0.0.tar.gz --strip-components=1 -C /opt/atlasone-console
test -x /opt/atlasone-console/bin/server.sh
test -f /opt/atlasone-console/lib/atlasone.jar
```

### 自动生成密钥（1.0.0 候选包）

仅当发行包包含此命令且使用新建空库时执行。需要 Python 3.6 或以上版本。按提示输入 JDBC URL、数据库账号、数据库密码和至少 12 个字符的初始管理员密码。命令不会检查库是否为空。

```bash
/opt/atlasone-console/bin/init-console --new-install
stat -c '%a' /etc/atlasone/console.env
```

预期权限为 `600`。程序独立生成签名密钥和加密主密钥，已有文件时拒绝覆盖。多控制面只初始化一次，安全分发相同配置。首次改密后移除初始管理员密码行。升级时沿用原文件，丢失时从备份恢复，禁止重新生成。文件由 systemd 加载，请勿用 shell 直接执行。

### 手工配置

旧包或已有外部密钥时可手工配置。只在文件不存在时创建。

```bash
install -d -m 0700 /etc/atlasone
(umask 077; set -C; : > /etc/atlasone/console.env)
```

用本机编辑器将以下变量按每行 `名称=值` 写入 `/etc/atlasone/console.env`，不加 `export`。替换示例域名和库名，不要把密钥写进命令历史。

| 变量 | 填写要求 |
| --- | --- |
| `ATLASONE_DB_URL` | MySQL 用 `jdbc:mysql://db.example.com:3306/atlasone`，PostgreSQL 用 `jdbc:postgresql://db.example.com:5432/atlasone` |
| `ATLASONE_DB_DRIVER` | 默认 MySQL。PostgreSQL 必填 `org.postgresql.Driver` |
| `ATLASONE_DB_USER`、`ATLASONE_DB_PASSWORD` | 分两行填写数据库账号和密码 |
| `ATLASONE_AUTH_SECRET` | 至少 32 个随机字符，用于会话签名 |
| `ATLASONE_CRYPTO_KEY` | 独立生成的长随机密钥，妥善备份。丢失会影响已保存凭据的解密 |
| `ATLASONE_ADMIN_PASSWORD` | 初始管理员密码，至少 12 个字符。已有管理员修改密码后，调整此项不能重置密码 |
| `ATLASONE_AGENT_PUBLIC_HOST` | 多网卡或 NAT 时填写受管主机能访问的控制面主机名或 IP |

## 启动并验证

```bash
cd /opt/atlasone-console
install -m 0644 systemd/atlasone.service /etc/systemd/system/atlasone.service
systemctl daemon-reload
systemctl start atlasone
systemctl status atlasone
```

首次启动等待 Flyway 迁移完成，再运行 `curl -fsS http://127.0.0.1:8090/api/ping`。收到成功响应后，在管理网络打开 `http://控制面主机:8090`，使用 `admin` 和初始密码登录，进入[创建首个集群](../guide/first-cluster)。

- 启动失败时用 `journalctl -u atlasone -f` 查看日志。依次检查 Java 路径、环境变量、数据库驱动及迁移权限。修正后用 `systemctl restart atlasone` 重试，避免删除迁移记录。
- 需要开机启动时执行 `systemctl enable atlasone`。停止服务用 `systemctl stop atlasone`。
- 前台调试时先停止 systemd 服务，在当前会话安全导出上述变量，再从安装目录运行 `bin/server.sh`。脚本启用 prod 配置，前台模式需自行加载变量。
