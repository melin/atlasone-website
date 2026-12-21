import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { tokenize } from '../search'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ siteData }) {
    // VitePress serializes site data as JSON, so restore the query tokenizer here.
    siteData.value.themeConfig.search.options.miniSearch.options.tokenize = tokenize
  }
} satisfies Theme
