// 평점은 5점 만점, votes와 한국 사이트의 후기 수를 구분한다.
// 한 판 기준 예상 시간. 여러 판을 굽거나 완전히 식히는 시간은 달라진다.
window.RECIPES = [
  {
    id: 'choc-chip', kind: 'cookies', kindLabel: '쿠키', title: '초코칩 쿠키', category: '과자', fat: '버터',
    device: '에어프라이어', temp: '180℃', minutes: 60,
    bake: '약 20분', firstCheck: '10분에 가장자리를 보세요. 색이 빠르게 나면 남은 시간은 줄여요.', aliases: ['초콜릿칩 쿠키'],
    rating: 5, reviews: 4, reviewLabel: '후기', source: '만개의레시피', author: '행복한채피',
    url: 'https://m.10000recipe.com/recipe/6907020', region: '국내', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    description: '초코칩과 잘게 썬 초코바를 넣어 바삭하게 구워요.',
    yield: '3인분', tools: ['볼', '주걱', '체', '칼', '뒤집개', '에어프라이어용 팬'],
    ingredients: [
      {name: '버터', amount: 80, unit: 'g'},
      {name: '설탕', amount: 60, unit: 'g'},
      {name: '달걀', amount: 1, unit: '개'},
      {name: '박력분', amount: 140, unit: 'g'},
      {name: '베이킹파우더', amount: 1, unit: '작은술'},
      {name: '소금', amount: 1, unit: '꼬집'},
      {name: '초코칩', amount: 80, unit: 'g'},
      {name: '트윅스 초코바', amount: 2, unit: '줄'}
    ],
    steps: [
      {text: '실온에서 말랑해진 버터에 설탕을 넣고 주걱으로 으깨며 섞어요. 실온 달걀을 풀어 조금씩 섞어 주세요.'},
      {text: '박력분, 베이킹파우더, 소금을 함께 체에 내려요. 주걱을 세워 반죽을 가르고 바닥부터 접어 올려요.'},
      {text: '초코바를 잘게 잘라 초코칩과 함께 섞어요. 반죽을 덮어 냉장고에서 30분간 굳혀요.', minutes: 30},
      {text: '에어프라이어를 180℃로 예열해요. 반죽을 한 숟갈씩 덜어 살짝 눌러요. 팬에 넉넉히 간격을 두고 한 층만 놓아요.'},
      {text: '180℃에서 먼저 10분 구운 뒤 가장자리 색을 살펴보세요.', minutes: 10},
      {text: '같은 온도에서 약 5분 더 구워요. 쿠키 가장자리가 빨리 갈색으로 변하면 조금 일찍 마쳐요.', minutes: 5},
      {text: '모양이 잡히면 뒤집어 180℃에서 최대 5분 더 구워요. 양면이 노릇해지면 꺼내 팬 위에서 식혀요.', minutes: 5}
    ],
    tip: '손가락으로 눌렀을 때 쏙 들어가면 버터가 알맞게 풀린 거예요. 한 판에 다 안 들어가는 반죽은 굽기 직전까지 냉장고에 두세요.'
  },
  {
    id: 'blueberry-muffin', kind: 'muffins', kindLabel: '머핀', title: '블루베리 머핀', category: '빵', fat: '식용유',
    device: '에어프라이어', temp: '160℃', minutes: 25,
    bake: '12~15분', firstCheck: '12분에 가운데를 꼬치로 찔러요. 젖은 반죽이 묻지 않으면 꺼내요.', aliases: ['블루베리머핀', '셀프라이징 밀가루'],
    rating: 4.5, reviews: 58, source: 'BBC Good Food', author: 'Samuel Goldsmith',
    url: 'https://www.bbcgoodfood.com/recipes/air-fryer-muffins', region: '해외', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    flourGuide: 'https://www.bbcgoodfood.com/howto/guide/plain-flour-cake-recipes',
    description: '플레인 요거트와 식용유로 촉촉한 머핀을 만들어요.',
    yield: '6~8개', tools: ['볼', '숟가락', '꼬치', '에어프라이어용 실리콘 머핀 틀'],
    ingredients: [
      {name: '식용유', amount: 60, unit: 'ml'},
      {name: '플레인 요거트', amount: 75, unit: 'g'},
      {name: '달걀', amount: 1, unit: '개'},
      {name: '우유', amount: 30, unit: 'ml'},
      {name: '고운 황설탕', amount: 100, unit: 'g'},
      {name: '중력분', amount: 150, unit: 'g'},
      {name: '베이킹파우더', amount: 2, unit: '작은술'},
      {name: '베이킹소다', amount: 0.25, unit: '작은술'},
      {name: '블루베리', amount: 75, unit: 'g'}
    ],
    steps: [
      {text: '볼에 식용유, 요거트, 달걀, 우유를 담아 숟가락으로 고루 풀어요.'},
      {text: '황설탕, 중력분, 베이킹파우더, 베이킹소다를 넣고 바닥부터 퍼 올리며 섞어요. 가루가 거의 안 보일 때 블루베리를 넣고 가볍게 섞어요.'},
      {text: '에어프라이어를 160℃로 2분 예열해요. 그동안 머핀 틀마다 높이의 ¾까지 반죽을 채워요.', minutes: 2},
      {text: '틀 사이에 바람이 통하도록 한 층으로 놓고 160℃에서 12분 구워요.', minutes: 12},
      {text: '가장 두꺼운 곳을 꼬치로 찔러 봐요. 젖은 반죽이 묻으면 1분씩 더 구워요. 원문 참고 시간은 12~15분이지만, 기기와 틀에 따라 조금 더 걸릴 수 있어요.'}
    ],
    tip: '원문의 셀프라이징 밀가루를 중력분과 베이킹파우더로 풀어 적었어요. 셀프라이징 밀가루를 쓰면 중력분과 같은 무게로 넣고 베이킹파우더만 빼세요.'
  },
  {
    id: 'egg-bread', kind: 'bread', kindLabel: '빵', title: '달걀빵', category: '빵', fat: '식용유',
    device: '에어프라이어', temp: '180→160℃', minutes: 30,
    bake: '20분 (5분 + 15분)', firstCheck: '5분에 160℃로 낮춰요. 끝에는 노른자와 흰자, 빵 속까지 익었는지 확인해요.', fatUse: '식용유(틀에만)',
    rating: 4.94, reviews: 34, reviewLabel: '후기', source: '만개의레시피', author: '이웃사슴',
    url: 'https://m.10000recipe.com/recipe/6950127', region: '국내', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    description: '핫케이크 반죽 위에 달걀을 하나씩 얹은 길거리 간식이에요.',
    yield: '3개', tools: ['볼', '포크', '에어프라이어용 컵 틀(약 180ml)'],
    ingredients: [
      {name: '핫케이크 가루', amount: 100, unit: 'g'},
      {name: '달걀(반죽용)', amount: 1, unit: '개'},
      {name: '우유', amount: 50, unit: 'ml'},
      {name: '달걀(토핑용)', amount: 3, unit: '개'},
      {name: '식용유(틀에 바를 용도)', amount: null, unit: '약간'},
      {name: '소금', amount: null, unit: '약간'},
      {name: '설탕', amount: null, unit: '약간'},
      {name: '파슬리 가루', amount: null, unit: '약간'}
    ],
    steps: [
      {text: '핫케이크 가루에 반죽용 달걀과 우유를 넣고 포크로 저어요. 가루 덩어리가 풀리고 반죽이 굵게 흐르면 돼요.'},
      {text: '컵 틀 안쪽에 식용유를 얇게 발라요. 반죽을 각 틀 높이의 ⅓ 정도까지 나눠 담아요.'},
      {text: '컵마다 달걀을 하나씩 깨 넣고 포크로 노른자를 터뜨려요. 소금과 설탕, 파슬리를 조금씩 뿌려요.'},
      {text: '컵이 기울지 않도록 평평한 팬에 간격을 두고 놓아요. 180℃로 5분 구워요.', minutes: 5},
      {text: '160℃로 낮춰 15분 더 구워요. 노른자와 흰자가 굳고 빵 속에 젖은 반죽이 없는지 확인해요. 덜 익었으면 조금 더 구워요.', minutes: 15}
    ],
    tip: '일반 종이컵 대신 에어프라이어에 쓸 수 있는 컵 틀을 준비하세요. 달걀을 올리고도 반죽이 부풀 공간이 남아야 해요.'
  },
  {
    id: 'brownie', kind: 'cakes', kindLabel: '브라우니', title: '초콜릿 브라우니', category: '과자', fat: '버터',
    device: '에어프라이어', temp: '160℃', minutes: 35,
    bake: '18~20분', firstCheck: '18분에 가장자리가 잡혔는지 봐요. 가운데는 촉촉하되 액체 반죽처럼 출렁이지 않아야 해요.',
    rating: 5, reviews: 14, source: 'olive magazine', author: 'Linzi Pucino',
    url: 'https://www.olivemagazine.com/recipes/baking-and-desserts/air-fryer-brownies/', region: '해외', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    description: '다크초콜릿을 버터와 함께 녹여 속이 진하고 쫀득해요.',
    yield: '12조각', tools: ['냄비', '내열 볼', '손거품기', '18cm 정사각 틀', '종이호일'],
    ingredients: [
      {name: '무염버터', amount: 140, unit: 'g'},
      {name: '무염버터(틀에 바를 용도)', amount: null, unit: '약간'},
      {name: '다크초콜릿(카카오 70%)', amount: 200, unit: 'g'},
      {name: '고운 설탕', amount: 200, unit: 'g'},
      {name: '달걀', amount: 3, unit: '개'},
      {name: '중력분', amount: 100, unit: 'g'},
      {name: '바닐라 페이스트', amount: 1, unit: '작은술'}
    ],
    steps: [
      {text: '틀이 기기 안에 여유 있게 들어가는지 먼저 확인해요. 틀에 버터를 얇게 바르고 종이호일을 틀 안쪽에 맞춰 깔아요.'},
      {text: '냄비에 물을 조금 끓이고 약불로 줄여요. 물에 닿지 않게 내열 볼을 걸치고 버터와 쪼갠 초콜릿을 6~8분간 저으며 녹여요.', minutes: 6},
      {text: '볼을 내려 한 김 식힌 뒤 설탕과 풀어 둔 달걀을 손거품기로 섞어요. 에어프라이어를 160℃로 예열해요.'},
      {text: '중력분과 바닐라 페이스트를 넣어 흰 가루가 사라질 때까지 섞고 틀에 고르게 부어요.'},
      {text: '160℃에서 18분 구워요. 가장자리가 굳고 가운데가 촉촉한 상태인지 확인한 뒤 필요하면 2분 정도 더 구워요.', minutes: 18},
      {text: '반죽이 액체처럼 출렁이지 않으면 꺼내요. 틀째 완전히 식힌 다음 먹기 좋은 크기로 잘라요.'}
    ],
    tip: '버터와 초콜릿이 뜨거울 때 달걀을 넣으면 익어 버릴 수 있어요. 손으로 볼 겉을 만질 수 있을 만큼 식혀 주세요.'
  },
  {
    id: 'banana-bread', kind: 'bread', kindLabel: '빵', title: '바나나 브레드', category: '빵', fat: '버터',
    device: '에어프라이어', temp: '170℃', minutes: 55,
    bake: '40~45분', firstCheck: '40분에 가운데와 주변을 꼬치로 찔러요. 젖은 반죽이 묻으면 더 구워요.',
    rating: 5, reviews: 2, source: 'Dani’s Cookings', author: 'Daniela Lambova',
    url: 'https://daniscookings.com/air-fryer-banana-bread/', region: '해외', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    description: '잘 익은 바나나를 포크로 으깨고 호두와 초코칩을 더해요.',
    yield: '10조각', tools: ['볼', '포크', '주걱', '18cm 원형 틀', '종이호일', '꼬치'],
    ingredients: [
      {name: '중력분', amount: 240, unit: 'g'},
      {name: '계핏가루', amount: 0.5, unit: '작은술'},
      {name: '베이킹파우더', amount: 2, unit: '작은술'},
      {name: '황설탕', amount: 100, unit: 'g'},
      {name: '큰 달걀', amount: 2, unit: '개'},
      {name: '녹인 버터', amount: 115, unit: 'g'},
      {name: '우유', amount: 120, unit: 'ml'},
      {name: '잘 익은 바나나', amount: 2, unit: '개'},
      {name: '다진 호두', amount: 60, unit: 'g'},
      {name: '초코칩', amount: 85, unit: 'g'},
      {name: '버터(틀에 바를 용도)', amount: null, unit: '약간'}
    ],
    steps: [
      {text: '틀 안쪽에 버터를 얇게 바르고 바닥 크기에 맞춰 종이호일을 깔아요. 바나나는 껍질을 벗겨 포크로 으깨요.'},
      {text: '볼에 중력분, 계핏가루, 베이킹파우더, 황설탕을 넣고 가루 색이 고르게 섞일 때까지 저어요.'},
      {text: '달걀을 하나씩 넣으며 주걱으로 섞어요. 미지근한 녹인 버터와 우유를 차례로 넣고 가볍게 섞어요.'},
      {text: '으깬 바나나를 섞고 마지막에 초코칩과 다진 호두를 넣어요. 틀에 옮겨 윗면을 고르게 펴요.'},
      {text: '170℃로 40분 구운 뒤 가운데와 주변을 꼬치로 찔러 봐요. 젖은 반죽이 나오면 5분 더 굽고 다시 확인해요.', minutes: 40},
      {text: '꼬치에 반죽이 묻지 않으면 틀을 꺼내 식혀요. 빵이 단단해지면 틀에서 빼고 조각으로 썰어요.'}
    ],
    tip: '갈색 점이 많은 바나나가 잘 으깨져요. 꼬치에 녹은 초콜릿만 묻었다면 옆을 다시 찔러 빵이 익었는지 보세요.'
  },
  {
    id: 'shortbread', kind: 'cookies', kindLabel: '쿠키', title: '버터 쇼트브레드', category: '과자', fat: '버터',
    device: '에어프라이어', temp: '160℃', minutes: 27,
    bake: '약 12분', firstCheck: '10분에 색을 먼저 보세요. 연한 금색이 돌면 꺼내 틀에서 식혀요.',
    rating: 4.58, reviews: 19, source: 'Liana’s Kitchen',
    url: 'https://lianaskitchen.co.uk/air-fryer-shortbread/', region: '해외', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    description: '밀가루와 버터, 설탕 세 가지만으로 굽는 고소한 쿠키예요.',
    yield: '12조각', tools: ['볼', '나무 숟가락', '체', '포크', '칼', '20cm 정사각 틀', '종이호일'],
    ingredients: [
      {name: '중력분', amount: 250, unit: 'g'},
      {name: '버터', amount: 150, unit: 'g'},
      {name: '고운 설탕', amount: 60, unit: 'g'}
    ],
    steps: [
      {text: '20cm 정사각 틀이 들어가는지 확인하고 바닥에 종이호일을 맞춰 깔아요. 실온에 둔 말랑한 버터와 설탕을 나무 숟가락으로 부드럽게 풀어요.'},
      {text: '중력분을 체에 내려 섞어요. 모래처럼 보슬보슬해지면 손으로 꾹꾹 눌러 한 덩어리로 모아요.'},
      {text: '에어프라이어를 160℃로 예열해요. 틀의 모서리까지 반죽을 펴서 숟가락 뒷면으로 평평하게 누르고 포크로 곳곳을 찔러요.'},
      {text: '160℃로 10분 구운 다음 색을 확인해요. 아직 하얗다면 약 2분 더 구워 연한 금색이 돌 때 꺼내요.', minutes: 10},
      {text: '틀에 둔 채 따뜻할 때 자를 선을 가볍게 그어 두세요. 5분 정도 식혀 단단해진 뒤 선을 따라 나눠요.', minutes: 5}
    ],
    tip: '뜨거울 때는 쿠키가 살짝 부드러워도 식으면 단단해져요. 더 큰 틀에 얇게 펴면 빨리 익으니 일찍 색을 확인하세요.'
  },
  {
    id: 'garlic-toast', kind: 'toast', kindLabel: '토스트', title: '마늘버터 토스트', category: '빵', fat: '버터',
    device: '에어프라이어', temp: '180℃', minutes: 10,
    bake: '약 6분', firstCheck: '5분에 색을 보고 집게로 뒤집어요. 마늘이 타기 전에 꺼내요.', aliases: ['마늘빵', '마늘러스크'],
    rating: 5, reviews: 28, reviewLabel: '후기', source: '만개의레시피', author: '열려라쿡',
    url: 'https://www.10000recipe.com/recipe/6912929', region: '국내', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    description: '숟가락으로 마늘버터를 쓱 발라 바삭하게 구워요.',
    yield: '12조각', tools: ['작은 볼', '숟가락', '주방 가위', '집게'],
    ingredients: [
      {name: '식빵', amount: 6, unit: '장'},
      {name: '버터', amount: 3, unit: '큰술'},
      {name: '다진 마늘', amount: 2, unit: '큰술'},
      {name: '설탕', amount: 2, unit: '큰술'},
      {name: '파슬리 가루', amount: 1, unit: '큰술'}
    ],
    steps: [
      {text: '버터를 따뜻한 물에 중탕해 녹여요. 다진 마늘, 설탕, 파슬리를 넣어 숟가락으로 골고루 섞어요.'},
      {text: '식빵을 반으로 잘라 한쪽 면에 마늘버터를 얇게 발라요. 버터를 바른 쪽이 위로 가게 한 층으로 놓아요.'},
      {text: '180℃에서 5분 구워요. 마늘이 빨리 갈색으로 변할 수 있으니 중간에 색을 살펴보세요.', minutes: 5},
      {text: '집게로 뒤집은 다음 180℃에서 약 1분 더 구워요. 남은 식빵도 같은 방법으로 구워요.', minutes: 1}
    ],
    tip: '식빵이 겹치면 가운데가 눅눅해져요. 처음엔 반 분량으로 만들어 팬에 몇 조각이 들어가는지 확인해 보세요.'
  },
  {
    id: 'cinnamon-rusk', kind: 'toast', kindLabel: '러스크', title: '시나몬 러스크', category: '과자', fat: '식용유',
    device: '에어프라이어', temp: '180℃', minutes: 10,
    bake: '약 8분', firstCheck: '중간인 4분에 집게로 뒤집고, 마지막에는 색을 살펴요.', aliases: ['시나몬파우더', '계피 러스크', '식빵 러스크'],
    rating: 5, reviews: 3, reviewLabel: '후기', source: '만개의레시피', author: '행운77',
    url: 'https://www.10000recipe.com/recipe/6930289', region: '국내', sourceCheck: {status: 'unverified', checkedOn: '', basis: '', note: ''},
    description: '남은 식빵을 한입 크기로 구워 향긋한 계피 설탕을 입혀요.',
    yield: '2인분', tools: ['큰 볼', '주방 가위', '숟가락', '집게'],
    ingredients: [
      {name: '식빵', amount: 4, unit: '장'},
      {name: '올리브유', amount: 4, unit: '큰술'},
      {name: '설탕', amount: 2.5, unit: '큰술'},
      {name: '계핏가루', amount: null, unit: '약간'}
    ],
    steps: [
      {text: '식빵을 한입 크기의 네모로 잘라 큰 볼에 담아요. 올리브유를 조금씩 나눠 뿌리며 골고루 뒤섞어요.'},
      {text: '빵을 겹치지 않게 펴고 180℃에서 4분 구워요.', minutes: 4},
      {text: '집게로 조각을 뒤집어 180℃에서 4분 더 구워요. 더 진한 색을 원하면 1분씩 상태를 보며 추가해요.', minutes: 4},
      {text: '뜨거운 빵을 내열 볼에 옮겨 설탕과 계핏가루를 고루 뿌려 섞어요. 넓게 펼쳐 잠시 식히면 더 바삭해져요.'}
    ],
    tip: '조각 크기가 비슷해야 골고루 익어요. 설탕은 구운 직후에 묻혀야 타지 않고 빵에 잘 붙어요.'
  }
];
