<script setup lang="ts">
import { useData } from 'vitepress'
const { theme } = useData()
async function change(event: Event) {
  const input = event.target as HTMLSelectElement
  const { root, current } = theme.value.manual
  const target = input.value
  input.value = current.id
  if (target === 'archive') {
    location.assign(root + 'archive/')
    return
  }
  const page = location.pathname.slice((root + current.id + '/').length)
  const path = page.endsWith('/') ? page + 'index.html' : page
  const home = root + target + '/'
  try {
    const response = await fetch(root + target + '/pages.json')
    const pages = await response.json()
    if (pages.includes(path)) {
      location.assign(home + page + location.search + location.hash)
      return
    }
  } catch { /* 找不到页面清单时仍允许访问该版本。 */ }
  location.assign(home)
}
</script>
<template>
  <label class="manual-select">
    <select aria-label="切换文档版本" :value="theme.manual.current.id" @change="change">
      <option v-for="v in theme.manual.versions" :key="v.id" :value="v.id">{{ v.label }}</option>
      <option value="archive">历史手册</option>
    </select>
  </label>
</template>
<style scoped>
.manual-select { display: inline-flex; align-items: center; margin: 0 8px; }
select { appearance: auto; cursor: pointer; color: var(--vp-c-brand-1); background: var(--vp-c-bg-soft); border: 1px solid var(--vp-c-divider); border-radius: 6px; padding: 4px; font-size: 13px; font-weight: 600; }
select:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
@media(max-width: 480px) { .manual-select { margin: 0 2px; } select { font-size: 12px; padding: 2px; } }
</style>
