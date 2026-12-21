"""Restore frozen static trees, building each new source tag only once."""
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

SITE = Path('site/atlasone-website')
ROOT = SITE / 'archive'
NUMBER = r'(?:0|[1-9][0-9]*)'
VERSION = re.compile(rf'{NUMBER}\.{NUMBER}\.{NUMBER}')


def git(*args):
    return subprocess.check_output(['git', *args], text=True).strip()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(folder):
    hashes = {}
    for path in sorted(folder.rglob('*')):
        require(not path.is_symlink(), '禁止归档符号链接')
        if path.is_file() and path != folder / 'snapshot.json':
            hashes[path.relative_to(folder).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
    return hashlib.sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest()


def extract(ref, dest, *paths):
    dest.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryFile() as stream:
        subprocess.run(['git','archive',ref,*paths], stdout=stream, check=True)
        stream.seek(0)
        subprocess.run(['tar','xf','-','-C',dest], stdin=stream, check=True)


def build(ref, folder, version):
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        extract(ref, work, 'docs')
        shutil.copy('package.json', work)
        (work/'node_modules').symlink_to(Path('node_modules').resolve())
        key = 'archive/' + version
        manifest = json.loads(Path('versions.json').read_text())
        manifest['versions'].insert(0, dict(id=key, label=version+' 归档版',
            notice='这是发布时的只读快照，后续修订请查阅维护版。'))
        (work/'versions.json').write_text(json.dumps(manifest))
        subprocess.run([Path('node_modules/.bin/vitepress').resolve(),'build','docs','--outDir',folder.resolve()],
                       cwd=work, check=True, env=dict(os.environ,MANUAL_VERSION=key))
        pages = sorted(p.relative_to(folder).as_posix() for p in folder.rglob('*.html') if p.name!='404.html')
        (folder/'pages.json').write_text(json.dumps(pages))


def assemble():
    ROOT.mkdir(exist_ok=True)
    tags = set(git('tag','--list','manual-source/*','manual-frozen/*').splitlines())
    previous = {}
    if git('ls-tree','origin/gh-pages','archive/index.json'):
        previous = json.loads(git('show','origin/gh-pages:archive/index.json'))
    sources = {t.split('/v',1)[1] for t in tags if t.startswith('manual-source/v')}
    requested = os.getenv('FREEZE_TAG')
    if requested:
        require(requested.startswith('v') and requested[1:] in sources, '源标签尚未同步')
    require(set(previous) <= sources, '历史来源丢失，阻断发布')
    require(all(t.replace('manual-frozen/', 'manual-source/') in tags for t in tags), '存在孤立快照')
    index = {}
    links = []
    for v in sources:
        require(VERSION.fullmatch(v), '归档版本非法')
    for v in sorted(sources, key=lambda v:tuple(map(int,v.split('.'))), reverse=True):
        source = 'refs/tags/manual-source/v'+v
        frozen = 'manual-frozen/v'+v
        message = git('for-each-ref','--format=%(contents:subject)',source)
        product = message.removeprefix('AtlasOne v'+v+' ')
        require(product!=message and re.fullmatch('[0-9a-f]{12}',product), '源标签元数据错误')
        meta = dict(version=v, product=product, manual=git('rev-parse',source+'^{commit}'))
        folder = ROOT / v
        if frozen in tags:
            extract('refs/tags/'+frozen, folder)
            meta['sha256'] = digest(folder)
            require(json.loads((folder/'snapshot.json').read_text())==meta, '归档摘要或来源冲突')
        else:
            require(v not in previous, '静态标签缺失，禁止重建已发布快照')
            build(source, folder, v)
            meta['sha256'] = digest(folder)
            (folder/'snapshot.json').write_text(json.dumps(meta,indent=2))
        require(v not in previous or previous[v]==meta, '已发布版本发生变化')
        index[v] = meta
        links.append(f'<li><a href="./{v}/">AtlasOne {v}</a> · <a href="./{v}/snapshot.json">版本与摘要</a></li>')
    (ROOT/'index.json').write_text(json.dumps(index,indent=2))
    items = ''.join(links) or '<li>暂无正式版本。候选版和开发版不归档。</li>'
    (ROOT/'index.html').write_text(f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>历史手册 · AtlasOne</title>
<style>body{{font:16px/2 system-ui;max-width:48rem;margin:6vh auto;padding:1rem;color:#243450}}
a{{color:#2454ce}}li{{padding:.7rem 0;border-bottom:1px solid #ddd}}</style>
<a href="../">← 返回推荐版</a><h1>历史手册</h1><p>按正式版本冻结，后续修订请查看对应维护版。</p>
<ul>{items}</ul></html>''')


if __name__=='__main__':
    assemble()
