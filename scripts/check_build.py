"""校验静态站内链接及锚点，包含 GitHub Pages 子路径。"""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse
import sys

ROOT = Path(__file__).resolve().parents[1] / 'docs/.vitepress/dist'
BASE = '/web3-quant-course/'
class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids = [], set()
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if values.get('id'):
            self.ids.add(values['id'])
        for field in ('href', 'src'):
            if field in values:
                self.links.append(values[field])

pages = {}
for path in ROOT.rglob('*.html'):
    parser = Links()
    parser.feed(path.read_text())
    pages[path.resolve()] = parser
errors = []
for path, parser in pages.items():
    for link in parser.links:
        url = urlparse(link)
        if url.scheme or url.netloc:
            continue
        value = unquote(url.path)
        if value.startswith('/'):
            if not value.startswith(BASE):
                errors.append(f'{path.name}: outside site base: {link}')
                continue
            target = ROOT / value[len(BASE):]
        else:
            target = path.parent / value if value else path
        if target.is_dir():
            target = target / 'index.html'
        target = target.resolve()
        if not target.exists():
            errors.append(f'{path.name}: missing {link}')
        elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            errors.append(f'{path.name}: missing anchor {link}')
if errors:
    print('\n'.join(sorted(set(errors))))
    sys.exit(1)
print(f'PASS: internal links, assets and anchors across {len(pages)} HTML pages.')
