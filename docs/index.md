---
layout: home
hero:
  name: AtlasOne
  text: 集群管理与运维手册
  tagline: 从第一次巡检开始，了解主机与角色的关系，核对配置是否生效，追踪 YARN 应用和运维任务。
  image:
    src: /cluster.svg
    alt: 连接多个工作节点的集群
  actions:
    - theme: brand
      text: 快速入门
      link: /guide/start
    - theme: alt
      text: 了解 AtlasOne
      link: /guide/overview
features:
  - title: 查看主机资源
    details: 找到角色所在的主机，区分系统可用内存与实例配置预算。
    link: /cluster/hosts
    linkText: 查看主机与角色
  - title: 核对配置
    details: 确认参数来自哪一层，分辨配置已保存、已下发和运行中生效。
    link: /cluster/config
    linkText: 了解配置继承
  - title: 定位排队应用
    details: 查看队列资源、筛选活动应用，判断迁移和终止操作的影响。
    link: /operations/yarn
    linkText: 打开 YARN 指南
---
