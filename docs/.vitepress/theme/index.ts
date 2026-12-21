import { h } from 'vue'
import { useData } from 'vitepress'
import VersionMenu from './VersionMenu.vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { tokenize } from '../search'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout() {
    const { theme } = useData()
    const notice = () => {
      const v = theme.value.manual.current
      return h('aside', { class: 'manual-note ' + v.id }, v.label + ' · ' + v.notice)
    }
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-before': () => h(VersionMenu),
      'doc-before': notice, 'home-hero-before': notice
    })
  },
  enhanceApp({ siteData }) {
    // VitePress serializes site data as JSON, so restore the query tokenizer here.
    siteData.value.themeConfig.search.options.miniSearch.options.tokenize = tokenize
  }
} satisfies Theme
