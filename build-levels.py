"""레시피 난이도(초급·중급·고급)를 정해 dist/levels.js를 만들어요. Python 3.9+ 표준 라이브러리만 써요.
규칙은 아래 RULES 순서대로 보고 처음 맞는 규칙을 써요. 사람이 다시 확인한 값은 OVERRIDES에 적어요.
레시피를 더하거나 고친 뒤에 다시 실행하고, 이어서 build-pwa.py와 build-preview.py를 실행하세요."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent
dist = root / 'dist'

def load(name, var):
    text = (dist / name).read_text(encoding='utf-8')
    if name == 'recipes.js':
        return None
    return json.loads(text.split('=', 1)[1].strip().removesuffix(';'))

catalog = load('catalog.js', 'NEW_RECIPES')
# 기존 8개(recipes.js)는 JS 객체 문법이라 직접 정해요. 모두 섞고 굽기만 하는 메뉴예요.
LEGACY = {i: 'mix' for i in ['choc-chip', 'blueberry-muffin', 'egg-bread', 'brownie', 'banana-bread', 'shortbread', 'garlic-toast', 'cinnamon-rusk']}

REASONS = {
    'laminate': (3, '버터를 반죽에 여러 번 접어 넣는 접기 반죽이에요.'),
    'macaron': (3, '머랭과 가루를 섞는 정도(마카로나주)와 말리기가 결과를 크게 바꿔요.'),
    'choux': (3, '불 위에서 반죽을 익히고 달걀 양을 눈으로 맞춰야 하는 슈 반죽이에요.'),
    'richyeast': (3, '버터와 달걀이 많은 발효 반죽이라 오래 치대고 온도를 맞춰야 해요.'),
    'lean': (3, '재료가 단순한 만큼 발효·성형·굽기 기술이 그대로 드러나는 빵이에요.'),
    'yeast': (2, '이스트로 발효하고 반죽을 치대거나 모양을 만들어야 해요.'),
    'meringue': (2, '달걀흰자 거품(머랭)을 올리고 꺼지지 않게 섞어야 해요.'),
    'roll': (2, '얇은 시트를 굽고 크림을 발라 말아야 해요.'),
    'tart': (2, '파이·타르트 반죽을 밀어 틀에 깔고 속을 채워야 해요.'),
    'bath': (2, '중탕이나 낮은 온도로 천천히 익히고 오래 식혀야 해요.'),
    'brown': (2, '버터를 갈색이 될 때까지 끓이는 과정이 있어요.'),
    'layers': (2, '시트·크림·속처럼 여러 부분을 따로 만들어 합쳐야 해요.'),
    'mix': (1, '재료를 섞어 굽기만 하면 되는 메뉴예요.'),
    'easy': (1, '시판 빵이나 생지에 바르거나 올려 굽기만 하면 돼요.'),
}

def text(r):
    return ' '.join([r['title'], r.get('titleOriginal', ''), ' '.join(i['name'] for i in r['ingredients']),
                     ' '.join(s['text'] for s in r['steps']), ' '.join(m['text'] for m in r.get('methodGuide', []))])

def classify(r):
    t, all_text = r['title'] + ' ' + r.get('titleOriginal', ''), text(r)
    names = ' '.join(i['name'] for i in r['ingredients'])
    yeast = bool(re.search(r'(?<!페)이스트|효모', names))  # '페이스트'는 이스트가 아니에요
    if re.search(r'크루아상|데니시|데니쉬', t): return 'laminate'
    if re.search(r'마카롱', t): return 'macaron'
    if yeast and re.search(r'브리오슈', t): return 'richyeast'
    if yeast and re.search(r'바게트|사워도우|캄파뉴', t): return 'lean'
    if yeast: return 'yeast'
    if re.search(r'에클레어|슈크림|(^|\s)슈(\s|$)', t): return 'choux'
    if re.search(r'머랭|시폰|다쿠아즈|카스텔라', t): return 'meringue'
    if re.search(r'롤케이크', t): return 'roll'
    if re.search(r'타르트|파이', t) and not re.search(r'또띠아|말이', t): return 'tart'
    if re.search(r'치즈케이크', t) and not re.search(r'바스크', t): return 'bath'
    if re.search(r'흰자', names) and re.search(r'머랭|뿔|단단한 거품', all_text): return 'meringue'
    if re.search(r'갈색 버터|브라운 버터|태운 버터|헤이즐넛 버터|버터를 갈색', all_text): return 'brown'
    if len(r['ingredients']) >= 18 or re.search(r'티라미수|체커보드', t): return 'layers'
    if r['kind'] == 'toast' or re.search(r'토스트|러스크|크로플', t): return 'easy'
    return 'mix'

# 사람이 다시 본 결과: id -> 규칙 이름. (자동 규칙이 놓치거나 지나친 메뉴)
OVERRIDES = {
    'src-a09619c6f3f5': 'layers',  # 우피파이: 파이가 아니라 쿠키 사이에 크림을 넣어요.
    'src-b307fb911bbd': 'layers',  # 치즈케이크 소용돌이 커피케이크: 중탕 없이 층을 쌓아 구워요.
    'src-c833524236a9': 'layers',  # 치즈케이크 브라우니 바: 중탕 없이 층을 쌓아 구워요.
    'src-9f594e9d2bbc': 'easy',  # 데니시: 시판 퍼프페이스트리를 써요.
    'kr-6985719': 'mix',  # 비건 휘낭시에: 두 가지 맛을 함께 적어 재료가 많을 뿐, 섞어 굽기만 해요.
}

levels = {}
for r in catalog:
    # 레시피에 level 값이 있으면 자동 분류보다 그 값을 먼저 써요.
    given = r.get('level')
    levels[r['id']] = given if given in REASONS else (OVERRIDES.get(r['id']) or classify(r))
levels.update({k: OVERRIDES.get(k, v) for k, v in LEGACY.items()})

out = {'reasons': {k: v[1] for k, v in REASONS.items()},
       'levelOf': {k: v[0] for k, v in REASONS.items()},
       'recipes': levels}
js = ('// 자동 생성 파일: build-levels.py가 만듭니다. 직접 고치지 마세요.\n'
      '// 난이도 1 초급, 2 중급, 3 고급. recipes는 레시피 id와 이유 이름이에요.\n'
      'window.RECIPE_LEVELS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
(dist / 'levels.js').write_text(js, encoding='utf-8')
import csv
with open(root / 'V4-recipe-levels.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['id', '레시피', '난이도', '이유 이름', '이유', '사람 확인'])
    names = {1: '초급', 2: '중급', 3: '고급'}
    for r in catalog:
        k = levels[r['id']]
        w.writerow([r['id'], r['title'], names[REASONS[k][0]], k, REASONS[k][1], '지정' if r.get('level') in REASONS else ('확인' if r['id'] in OVERRIDES else '자동')])
from collections import Counter
count = Counter(REASONS[v][0] for v in levels.values())
print(f"PASS: {len(levels)} recipes -> 초급 {count[1]}, 중급 {count[2]}, 고급 {count[3]}")
