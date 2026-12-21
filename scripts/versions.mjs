import { execFileSync as run } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'

const git = (...args) => run('git', args, { encoding: 'utf8' }).trim()
const manifest = JSON.parse(readFileSync('versions.json'))
const { versions, defaultVersion, base } = manifest
const selected = process.argv[2]
const output = resolve('site', base.slice(1))
if (git('branch', '--show-current') !== 'main') throw Error('请在 main 组装站点')
if (base !== '/atlasone-website/' || !versions.some(v => v.id === defaultVersion) ||
    versions.some(v => !/^(main|\d+\.\d+)$/.test(v.id)) ||
    new Set(versions.map(v => v.id)).size !== versions.length ||
    (selected && !versions.some(v => v.id === selected))) throw Error('版本清单或参数无效')
const tmp = mkdtempSync(join(tmpdir(), 'manual-'))
const write = (path, data) => {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, data)
}
function extract(ref, path, dest) {
  const file = join(tmp, 'source.tar')
  run('git', ['archive', '--output', file, ref, path])
  mkdirSync(dest, {recursive:true})
  run('tar', ['xf', file, '-C', dest])
}
try {
  const site = join(tmp, 'site')
  if (selected && git('show','origin/gh-pages:versions.json') !== readFileSync('versions.json','utf8').trim())
    throw Error('清单变化后请构建全部版本')
  for (const v of versions) {
    if (selected && selected !== v.id) {
      extract('origin/gh-pages', v.id, site)
      continue
    }
    const dir = join(tmp, v.id)
    if (v.branch === 'main') {
      mkdirSync(dir)
      cpSync('docs', join(dir,'docs'), {recursive:true, filter: p => !/\.vitepress\/(dist|cache)(\/|$)/.test(p)})
    } else {
      const ref = ['refs/heads/', 'refs/remotes/origin/'].map(prefix => prefix + v.branch)
        .find(r => git('branch','-a','--format=%(refname)').split('\n').includes(r))
      if (!ref) throw Error('缺少分支 ' + v.branch)
      extract(ref, 'docs', dir)
    }
    cpSync('versions.json', join(dir,'versions.json'))
    cpSync('package.json', join(dir,'package.json'))
    symlinkSync(resolve('node_modules'), join(dir,'node_modules'), 'dir')
    const out = join(site, v.id)
    run(resolve('node_modules/.bin/vitepress'), ['build','docs','--outDir',out], {
      cwd:dir, stdio:'inherit', env:{...process.env,MANUAL_VERSION:v.id}
    })
    const pages = readdirSync(out,{recursive:true}).filter(p => p.endsWith('.html') && p !== '404.html')
    write(join(out,'pages.json'),JSON.stringify(pages))
  }
  for (const v of versions) if (!existsSync(join(site,v.id,'index.html'))) throw Error(v.id)
  const primary = join(site,defaultVersion)
  const previous = git('ls-tree','-r','--name-only','origin/gh-pages').split('\n')
    .filter(p => p.endsWith('.html') && p !== '404.html' && !p.startsWith('archive/') && !versions.some(v=>p.startsWith(v.id+'/')))
  for (const page of new Set([...previous,...JSON.parse(readFileSync(join(primary,'pages.json')))])) {
    const target = base + defaultVersion + '/' + (page === 'index.html' || !existsSync(join(primary,page)) ? '' : page)
    write(join(site,page), '<!doctype html><meta charset="utf-8"><title>AtlasOne</title><script>location.replace(' +
      JSON.stringify(target) + '+location.search+location.hash)</script><a href="' + target + '">打开手册</a>')
  }
  for (const file of ['manual','mark.svg','cluster.svg','404.html']) {
    if (existsSync(join(primary,file))) cpSync(join(primary,file),join(site,file),{recursive:true})
  }
  cpSync('versions.json', join(site,'versions.json'))
  write(join(site,'.nojekyll'),'')
  rmSync(output,{recursive:true,force:true})
  cpSync(site,output,{recursive:true})
  run('python3', ['scripts/archive.py'], {stdio:'inherit'})
  console.log(output)
} finally { rmSync(tmp,{recursive:true,force:true}) }
