"""检查课程入口、下载链接和全部离线实验，不访问外部服务。"""
from pathlib import Path
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
course = json.loads((DOCS / '.vitepress/course.json').read_text())
assert [c['day'] for c in course] == [f'day{i:02d}' for i in range(1, 31)]
errors = []
for item in course:
    path = DOCS / 'lessons' / (item['day'] + '.md')
    text = path.read_text()
    for component in ('ConceptExplorer', 'CourseLab', 'LessonQuiz', 'LessonProgress'):
        if text.count(f'<{component} day="{item["day"]}"') != 1:
            errors.append(f'{path.name}: missing/duplicated {component}')
    if len(text) < 1800 or '开放题参考答案' not in text:
        errors.append(f'{path.name}: incomplete lesson')

for path in DOCS.glob('**/*.md'):
    if '.vitepress' in path.parts:
        continue
    text = path.read_text()
    if '/Users/' in text or 'localhost:8798' in text:
        errors.append(f'{path.relative_to(ROOT)}: private local path')
    if re.search(r'python3 "exercises/day\d+\.py"', text):
        errors.append(f'{path.relative_to(ROOT)}: outdated repository command')
    for link in re.findall(r'\]\(([^)]+)\)', text) + re.findall(r'<ResourceLink path="([^"]+)"', text):
        if link.startswith(('https:', 'http:', '#', 'mailto:')):
            continue
        link = link.split('#')[0].split('?')[0]
        if not link:
            continue
        candidate = (DOCS / link.lstrip('/')) if link.startswith('/') else path.parent / link
        variants = [candidate, candidate.with_suffix('.md'), candidate / 'index.md', DOCS / 'public' / link.lstrip('/')]
        if not any(p.exists() for p in variants):
            errors.append(f'{path.relative_to(ROOT)}: broken link {link}')

scripts = sorted((DOCS / 'public/exercises').glob('day*.py'))
assert len(scripts) == 26, f'expected 26 Python exercises, got {len(scripts)}'
for path in scripts:
    result = subprocess.run([sys.executable, str(path)], cwd=ROOT, text=True, capture_output=True, timeout=20)
    if result.returncode:
        errors.append(f'{path.name}: {result.stderr}')

if errors:
    print('\n'.join(errors))
    sys.exit(1)
print('PASS: 30 complete lessons, 30 exploration/lab/quiz/progress entries, local links and 26 Python exercises.')
