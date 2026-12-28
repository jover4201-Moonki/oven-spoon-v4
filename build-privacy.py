"""개인정보처리방침 초안(md)으로 dist/privacy.html을 만들어요. 글은 md만 고치고 이 파일과 build-pwa.py를 실행해요."""
import html, re
from pathlib import Path
root = Path(__file__).resolve().parent
src = (root / '01_개인정보처리방침 초안_2026-12-28' / '개인정보처리방침 초안.md').read_text(encoding='utf-8')

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'`(.+?)`', r'<b>\1</b>', t)
    return re.sub(r'([\w.]+@[\w.]+\.\w+)', r'<a href="mailto:\1">\1</a>', t)

out = []
for block in re.split(r'\n\s*\n', src.strip()):
    lines = block.split('\n')
    if lines[0].startswith('# '): out.append(f'<h1>{inline(lines[0][2:].replace(" (초안)", ""))}</h1>')
    elif lines[0].startswith('## '): out.append(f'<h2>{inline(lines[0][3:])}</h2>')
    elif lines[0].startswith('|'):
        rows = [[inline(c.strip()) for c in l.strip().strip('|').split('|')] for l in lines]
        head, body = rows[0], rows[2:]
        assert all(len(r) == len(head) for r in body), head
        out.append('<table><thead><tr>' + ''.join(f'<th scope="col">{c}</th>' for c in head) + '</tr></thead><tbody>'
                   + ''.join('<tr>' + ''.join(f'<td data-t="{re.sub("<.*?>", "", h)}">{c}</td>' for h, c in zip(head, r)) + '</tr>' for r in body) + '</tbody></table>')
    elif lines[0].startswith('- '): out.append('<ul>' + ''.join(f'<li>{inline(l[2:])}</li>' for l in lines) + '</ul>')
    else: out.append(f'<p>{inline(" ".join(lines))}</p>')

page = '''<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#fff7f9">
  <title>개인정보처리방침 · 에프 베이킹</title>
  <link rel="icon" href="loaf.svg" type="image/svg+xml">
  <style>
@font-face{font-family:Pretendard;src:url(PretendardVariable.woff2) format("woff2");font-weight:45 920;font-display:swap}
*{box-sizing:border-box}
body{margin:0;background:#fff7f9;color:#4a3038;font:16px/1.75 Pretendard,"Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
main{max-width:860px;margin:0 auto;padding:28px 20px 64px}
.home{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:inherit;font-weight:800;font-size:18px;text-decoration:none}
h1{font-size:28px;line-height:1.35;margin:20px 0 12px}
h2{font-size:20px;line-height:1.4;margin:40px 0 10px}
p,ul{margin:10px 0}ul{padding-left:20px}
a{color:#b5446e}
table{width:100%;border-collapse:collapse;margin:14px 0;background:#fff;font-size:15px;line-height:1.6}
th,td{border:1px solid #f3dbe3;padding:10px 12px;text-align:left;vertical-align:top}
th{background:#fde8ef;font-weight:750}
@media(min-width:761px){th:nth-child(4):nth-last-child(3){width:13%}th:nth-child(6){width:21%}}
@media(max-width:760px){
  h1{font-size:24px}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  table,tbody,tr,td{display:block}table{background:none}
  tr{background:#fff;border:1px solid #f3dbe3;border-radius:14px;padding:12px 14px;margin:0 0 10px}
  td{border:0;padding:4px 0}td::before{content:attr(data-t);display:block;font-size:13px;font-weight:750;color:#b5446e}
}
  </style>
</head>
<body>
<main>
<a class="home" href="./"><img src="loaf.svg" width="30" height="30" alt="">에프 베이킹</a>
''' + '\n'.join(out) + '\n</main>\n</body>\n</html>\n'
assert '⚠' not in page
(root / 'dist' / 'privacy.html').write_text(page, encoding='utf-8', newline='\n')
print('PASS: privacy.html', '· 시행일을 아직 채우지 않았어요' if '[' in re.sub(r'<style>.*?</style>', '', page, flags=re.S) else '')
