"""Check local page targets, fragments, screenshot approvals and common disclosure risks."""
import hashlib
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote

manifest = json.loads(Path('versions.json').read_text())
site = Path('site')
base = site / manifest['base'].strip('/')
allowed = set(Path('scripts/reviewed-images.txt').read_text().split())
errors = set()
links = []
anchors = {}
private = re.compile(r'(?<![\d.])(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.' +
                     r'(?:\d{1,3}\.){1}\d{1,3}(?![\d.])')
secret = re.compile(r'-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|(?:AKIA|ASIA)[A-Z0-9]{16}|'
                    r'gh[pousr]_[\w]{32,}|github_pat_[\w]{40,}|Bearer\s+[\w.\-]{20,}|'
                    r'(?i:password|secret[_-]?key|access[_-]?key)\s*[:=]\s*["\x27]?[a-zA-Z0-9+/]{12,}')

class Page(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == 'id':
                anchors[page].add(value)
            if name not in ('src', 'href', 'poster') or not value:
                continue
            url = urlsplit(urljoin('https://melin.github.io/' + str(page.relative_to(site)), value))
            if url.hostname != 'melin.github.io':
                continue
            target = site / unquote(url.path).lstrip('/')
            if target.is_dir():
                target /= 'index.html'
            links.append((page, target, unquote(url.fragment)))

snapshots = json.loads((base/'archive/index.json').read_text())
for version in manifest['versions'] + [{'id':'archive/' + v} for v in snapshots] + [{'id':'archive'}]:
    root = base / version['id']
    for page in (root.glob('*.html') if version['id']=='archive' else root.rglob('*.html')):
        anchors[page] = set()
        Page().feed(page.read_text())
    print(version['id'], sum(p.parent == root if root.name == 'archive' else root in p.parents for p in anchors), 'HTML files')
for page, target, fragment in links:
    if not target.is_file() or not target.resolve().is_relative_to(base.resolve()):
        errors.add(f'{page}: broken target {target}')
    elif fragment and target in anchors and fragment not in anchors[target]:
        errors.add(f'{page}: missing fragment {target}#{fragment}')

for path in base.rglob('*'):
    if not path.is_file():
        continue
    if path.suffix.lower() in ('.png','.jpg','.jpeg','.webp','.gif','.avif'):
        if hashlib.sha256(path.read_bytes()).hexdigest() not in allowed:
            errors.add(f'{path}: image needs manual redaction review')
    elif path.suffix.lower() in ('.html','.svg','.json','.js','.txt','.md','.xml','.css'):
        text = path.read_text()
        if private.search(text) or secret.search(text):
            errors.add(f'{path}: potential private address or credential')
print(len(links), 'local references')
if errors:
    raise SystemExit('\n'.join(sorted(errors)))
