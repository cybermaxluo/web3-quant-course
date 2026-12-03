"""将锁定安装的依赖许可汇总到源码和静态站，无运行时外部请求。"""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
modules = root / 'node_modules'
chunks = ['Third-party notices\n\n本课程代码与内容许可见仓库 LICENSE / LICENSE-CONTENT.md。以下保留依赖版权与许可。\n']
packages = []
for path in sorted(modules.glob('**/package.json')):
    if path.parent.name in ('esm', 'cjs', 'dist'):
        continue
    try:
        package = json.loads(path.read_text())
    except (ValueError, OSError):
        continue
    name, version = package.get('name'), package.get('version')
    if not name or not version:
        continue
    packages.append((name, version, str(package.get('license', 'See package license'))))
    files = [p for p in path.parent.iterdir() if p.is_file() and p.name.lower().startswith(('license', 'licence', 'copying', 'notice'))]
    chunks.append(f'\n\n=== {name} {version} ({package.get("license", "See package license")}) ===\n')
    for file in sorted(files):
        chunks.append(file.read_text(errors='replace') + '\n')
    if not files:
        chunks.append('License source: https://www.npmjs.com/package/' + name + '/v/' + version + '\n')
for name in ('VitePress-MIT.txt', 'Inter-OFL.txt'):
    chunks.append('\n\n=== ' + name + ' ===\n' + (root / 'licenses' / name).read_text())
text = ''.join(chunks)
(root / 'licenses/THIRD_PARTY_NOTICES.txt').write_text(text)
public = root / 'docs/public/licenses'
public.mkdir(exist_ok=True)
(public / 'THIRD_PARTY_NOTICES.txt').write_text(text)
(public / 'Inter-OFL.txt').write_text((root / 'licenses/Inter-OFL.txt').read_text())
summary = '# 第三方许可\n\n依赖按 package-lock.json 锁定。VitePress/Vue 为 MIT；默认主题 Inter 字体为 SIL OFL 1.1。\n\n[完整依赖版权和许可](licenses/THIRD_PARTY_NOTICES.txt) 随源码与构建站点分发；[Inter 原许可](licenses/Inter-OFL.txt) 单独保留。未复制 easy-vibe 或 explorable-skills 的源码、技能文件或课程内容。\n\n## 安装包清单\n\n| 包 | 版本 | 声明许可 |\n| --- | --- | --- |\n'
summary += '\n'.join(f'| {name} | {version} | {license_name} |' for name, version, license_name in sorted(set(packages))) + '\n'
(root / 'THIRD_PARTY_NOTICES.md').write_text(summary)
print(f'Collected notices for {len(set(packages))} packages; {len(text)} characters.')
