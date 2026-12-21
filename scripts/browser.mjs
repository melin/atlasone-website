import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const { base, versions, defaultVersion } = JSON.parse(readFileSync('versions.json'))
const root = process.argv[2] + base
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage()
  p.setDefaultTimeout(10000)
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  const menu = p.getByLabel('切换文档版本')
  async function open(path, expected = path) {
    await p.goto(root + path)
    await p.waitForURL(root + expected)
    await menu.waitFor()
    await p.waitForLoadState('networkidle')
  }
  await open('', defaultVersion + '/')
  const deep = 'installation/console.html?a=1#abc'
  await open(deep, defaultVersion + '/' + deep)
  for (const { id } of versions) {
    if (await menu.inputValue() !== id) await menu.selectOption(id)
    await p.waitForURL(root + id + '/' + deep)
    await p.waitForLoadState('networkidle')
    assert.equal(await menu.inputValue(), id)
    for (const width of [390, 768, 1440]) {
      await p.setViewportSize({ width, height: 900 })
      await menu.waitFor()
      if (width <= 768) {
        const toggle = p.locator(".VPNavBarHamburger")
        await toggle.click()
        await p.locator(".VPNavScreen a:visible").first().waitFor()
        await toggle.click()
        await p.locator(".VPNavScreen").waitFor({ state: "hidden" })
      }
      const box = await menu.boundingBox()
      assert(box && box.x >= 0 && box.x + box.width <= width, id + ' selector ' + width)
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' overflow ' + width)
      if (width === 1440) await p.locator('.VPSidebar a:visible').first().waitFor()
    }
    console.log(id, 'same page and responsive layout OK')
  }
  for (const [id, term, absent] of [['main','开发版构建','初始化数据库'], ['1.0','初始化数据库','开发版构建']]) {
    await open(id + '/')
    await p.locator('.DocSearch-Button').first().click()
    const input = p.locator('#localsearch-input')
    await input.fill(term)
    const links = p.locator('.VPLocalSearchBox a[href]')
    await links.first().waitFor()
    const hits = await links.evaluateAll(xs => xs.map(x => x.href))
    assert(hits.some(x => x.startsWith(root + id + '/installation/console.html')))
    assert(hits.every(x => x.startsWith(root + id + '/')))
    await input.fill(absent)
    await links.first().waitFor({ state: 'detached' })
    await p.waitForTimeout(500)
    assert.equal(await links.count(), 0)
    await p.keyboard.press('Escape')
    console.log(id, 'Chinese search and isolation OK')
  }
  await open('main/guide/overview.html')
  await menu.selectOption('archive')
  await p.waitForURL(root + 'archive/')
  await p.getByRole('heading', { name: '历史手册' }).waitFor()
  for (const version of Object.keys(await (await p.request.get(root + 'archive/index.json')).json())) {
    const prefix = 'archive/' + version + '/'
    await open(prefix)
    assert.equal(await menu.inputValue(), prefix.slice(0, -1))
    await p.locator('.DocSearch-Button').first().click()
    await p.locator('#localsearch-input').fill('集群')
    const matches = p.locator('.VPLocalSearchBox a[href]')
    await matches.first().waitFor()
    assert((await matches.evaluateAll(xs => xs.map(x => x.href))).every(link => link.startsWith(root + prefix)))
    await p.keyboard.press('Escape')
    await open(prefix + 'installation/console.html')
  }
  await open('main/guide/overview.html')
  await p.route('**/1.0/pages.json', r => r.fulfill({ json: [] }))
  await menu.selectOption('1.0')
  await p.waitForURL(root + '1.0/')
  assert.deepEqual(errors, [])
  console.log('Legacy URLs and missing page fallback OK')
} finally { await browser.close() }
