import { defineConfig } from 'vitepress'
import { tokenize } from './search'

import manifest from '../../versions.json'
const id = process.env.MANUAL_VERSION || 'main'
const current = manifest.versions.find(v => v.id === id)!
const root = manifest.base
const sections = [
  { text: '快速入门', items: [
    { text: '开发版说明', link: '/guide/preview' },
    { text: '认识 AtlasOne', link: '/guide/overview' },
    { text: '创建首个集群', link: '/guide/first-cluster' },
    { text: '首次巡检', link: '/guide/start' }
  ] },
  { text: '版本矩阵', items: [
    { text: '组件版本兼容矩阵', link: '/reference/compatibility' }
  ] },
  { text: '安装部署', items: [
    { text: '环境要求', link: '/installation/requirements' },
    { text: '安装控制面', link: '/installation/console' }
  ] },
  { text: '集群管理', items: [
    { text: '主机与角色', link: '/cluster/hosts' },
    { text: '制品中心', link: '/cluster/artifacts' },
    { text: '创建集群', link: '/cluster/create' },
    { text: '添加与部署服务', link: '/cluster/services' },
    { text: '配置继承与生效', link: '/cluster/config' }
  ] },
  { text: '组件运维', items: [
    { text: 'HDFS 高可用与数据巡检', link: '/components/hdfs' },
    { text: 'YARN 节点与调度巡检', link: '/components/yarn' },
    { text: 'Hive 元数据与查询排障', link: '/components/hive' },
    { text: 'Kyuubi 引擎与数据湖排障', link: '/components/kyuubi' },
    { text: 'Kerberos 签票与副本恢复', link: '/components/kerberos' },
    { text: 'Ranger 策略接入与撤权验证', link: '/components/ranger' }
  ] },
  { text: '运维指南', items: [
    { text: 'YARN 队列与应用', link: '/operations/yarn' },
    { text: '任务与故障定位', link: '/operations/tasks' },
    { text: '角色与权限点', link: '/operations/permissions' },
    { text: '系统配置', link: '/operations/system-settings' },
    { text: '监控告警', link: '/operations/monitoring' },
    { text: '故障排查', link: '/operations/troubleshooting' },
    { text: 'Agent 管理', link: '/operations/agent' },
    { text: '备份与恢复', link: '/operations/backup' },
    { text: '控制面与 Agent 版本升级', link: '/operations/upgrade' }
  ] }
]

export default defineConfig({
  lang: 'zh-CN',
  base: root + id + '/',
  title: 'AtlasOne 中文产品手册 · ' + current.label,
  description: 'AtlasOne 中文产品手册，了解集群、配置和日常运维。',
  head: [['link', { rel: 'icon', href: root + id + '/mark.svg' }]],
  themeConfig: {
    siteTitle: 'AtlasOne',
    manual: { current, root, versions: manifest.versions },
    logo: '/mark.svg',
    nav: sections.map(s => ({text: s.text, link: s.items[0].link,
      activeMatch: '^/' + s.items[0].link.split('/')[1] + '/'})),
    sidebar: sections.map(s => ({ ...s, collapsed: false })),
    outline: { label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '菜单', returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '外观', lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    footer: { message: 'AtlasOne 中文产品手册 · ' + current.label },
    search: { provider: 'local', options: {
      miniSearch: { options: { tokenize }, searchOptions: { combineWith: 'AND', fuzzy: false } },
      translations: {
        button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
        modal: {
          displayDetails: '显示详情', resetButtonTitle: '清空搜索', backButtonTitle: '关闭搜索',
          noResultsText: '没有找到相关内容',
          footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
        }
      }
    }}
  }
})
