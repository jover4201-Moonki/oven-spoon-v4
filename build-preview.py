"""Build the standalone V4 preview using Python 3.9+ and the standard library."""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent
dist = root / 'dist'

def read(name):
    return (dist / name).read_text(encoding='utf-8')

def uri(name, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode((dist / name).read_bytes()).decode('ascii')

html = read('index.html')
# PNG·ICO 파비콘 링크는 단일 파일 사본에서 빼고 SVG 아이콘만 data URI로 넣어요
html = re.sub(r'\s*<link rel="icon" href="(?:favicon\.ico|icons/favicon-[^"]+)"[^>]*>', '', html)
css = read('style.css').replace('PretendardVariable.woff2', uri('PretendardVariable.woff2','font/woff2'))
css = '/*\n' + read('Pretendard-OFL.txt') + '\n*/\n' + css
html = re.sub(r'<link rel="preload"[^>]*>', '', html)
# PWA 전용 태그(manifest, 홈 화면 아이콘, pwa.js)는 단일 파일 사본에서 제외
html = re.sub(r'\s*<link rel="(?:manifest|apple-touch-icon)"[^>]*>', '', html)
html = re.sub(r'\s*<script src="pwa\.js[^"]*" defer data-pwa></script>', '', html)
html = re.sub(r'<link rel="stylesheet"[^>]*>', lambda m:'<style>\n'+css+'\n</style>', html)
# 단일 파일 사본에는 방침 파일이 없으니 공개 주소로 이어요
PRIVACY = 'href="https://jover4201-moonki.github.io/oven-spoon-v4/privacy.html"'
html = html.replace('href="privacy.html"', PRIVACY)
html = html.replace('loaf.svg',uri('loaf.svg','image/svg+xml')).replace('href="./index.html"', 'href="#top"')
photos = json.loads(read('photos.js').split('=',1)[1].strip().removesuffix(';'))
for item in photos['assets'].values():
    name = item['src']
    item['src'] = uri(name,'image/webp')
    html = html.replace('src="'+name+'"','src="'+item['src']+'"')
scripts = []
for name in re.findall(r'<script src="([^"?]+)(?:\?[^"]*)?" defer></script>',html):
    js = 'window.RECIPE_PHOTOS = '+json.dumps(photos,ensure_ascii=False)+';' if name=='photos.js' else read(name).replace('href="privacy.html"', PRIVACY)
    if '</script' in js.lower():
        raise ValueError(name)
    scripts.append('<script>\n'+js+'\n</script>')
assert len(scripts)==10
html = re.sub(r'<script src="[^"]+" defer></script>', '',html)
assert not re.search(r'(?:src|href)="(?!#|data:|https:)',html)
scripts.append("""<script>document.querySelector('.brand').addEventListener('click',()=>{if(document.querySelector('#panel').open)document.querySelector('#panel').close();reset(false)});</script>""")
html = html.replace('</body>', '\n'.join(scripts)+'\n</body>')
(root/'Oven-Spoon-V4.html').write_text(html,encoding='utf-8')
