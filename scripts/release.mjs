import { execFileSync as run } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const git = (...args) => run('git', args, { encoding: 'utf8' }).trim()
const { versions, base } = JSON.parse(readFileSync('versions.json'))
const previous = path => git('show', 'origin/gh-pages:' + path)
const marker = 'manual-revisions.json'
const sameManifest = previous('versions.json') === readFileSync('versions.json','utf8').trim()
const revisions = Object.fromEntries(versions.map(v => [
  v.id, git('rev-parse', v.id === 'main' ? 'HEAD' : 'refs/remotes/origin/' + v.branch)
]))
const last = git('ls-tree','--name-only','origin/gh-pages',marker)
  ? JSON.parse(previous(marker)) : {}
let version = process.env.VERSION || 'all'
if (version === 'auto') {
  // 多个推送可能被合并调度。根据已上线的源码版本选择，不能仅看最后一次触发事件。
  const changed = versions.filter(v => revisions[v.id] !== last[v.id])
  version = sameManifest && changed.length === 1 ? changed[0].id : 'all'
}
if (version !== 'all' && (!sameManifest || !versions.some(v => v.id === version)))
  throw Error('版本无效或清单已变化，请全量发布')
console.log('Build:', version)
run('node', ['scripts/versions.mjs', ...(version === 'all' ? [] : [version])], {stdio:'inherit'})
const published = version === 'all' ? revisions : {...last, [version]:revisions[version]}
writeFileSync('site' + base + marker, JSON.stringify(published, null, 2))
