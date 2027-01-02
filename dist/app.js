'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const recipes = [...window.RECIPES,...(window.NEW_RECIPES||[])];
const paths = {
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  heart:'<path d="M12 21C8 17.5 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-6 9.5-10 13Z"/>',
  oven:'<rect x="3" y="3" width="18" height="17.5" rx="3"/><path d="M4 9h16M8 12h8M7 6h3M15 6h.1M18 6h.1M6 21v.5M18 21v.5"/>',
  sort:'<path d="M7 20V4M3 8l4-4 4 4m6-4v16m-4-4 4 4 4-4"/>',
  up:'<path d="m5 11 7-7 7 7M12 5v15"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  bowl:'<path d="M3 12h18a9 9 0 0 1-18 0Zm3 0 10-8m-7 8 9-6m-10 15h8"/>',
  bread:'<path d="M5 13c-5-2-4-8 2-8 5 0 7 5 3 8v6H5Zm2-8 9-1c6 0 7 6 4 8v5l-10 2m0-6 10-1M11 5q3 0 4 3m0-4q3 0 4 3"/>',
  cookie:'<path d="M21.7 12.5A9.7 9.7 0 1 1 12 2q-.2 5 4.7 5.2-.5 4.5 5 5.3Z"/><path stroke-width="2.7" d="M7 10h.1M13 12h.1M9 16h.1M16 16h.1M19 4h.1"/>',
  butter:'<path d="m3 11 11-6 7 3v6l-11 6-7-3Zm0 0 7 3 11-6m-11 6v6m-2-11.7 7 3V17"/>',
  oil:'<path d="M9 3h6v4l2 3q1 1 1 3v6q0 2-2 2H8q-2 0-2-2v-6q0-2 1-3l2-3ZM9 6h6M7 12h10"/><path d="M12 14.5q3.5 4 0 4-3.5 0 0-4Z"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
  clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6.5v6l3.5 2"/>',
  reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1.5 7"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  print:'<path d="M6 18H2V8h20v10h-4M6 8V3h12v5m-12 6h12v7H6Zm12-3h.1"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  play:'<path d="M6 4v16l14-8Z"/>',
  star:'<path d="m12 1 3.4 7 7.6 1-5.5 5.5 1.3 7.5-6.8-3.5L5.2 22l1.3-7.5L1 9l7.6-1Z"/>',
  link:'<path d="M14 3h7v7m0-7L10 14M9 4H4v16h16v-5"/>',
  muffin:'<path d="M5 11h14l-2 9H7Z"/><path d="M4.5 11a7.5 6 0 0 1 15 0M9 11l.6 9M15 11l-.6 9M12 5V3"/>',
  cake:'<path d="M3 20h18M5 20v-7h14v7M5 16q2 1.5 3.5 0t3.5 0 3.5 0 3.5 0M12 13V9M12 6.5q-1.2-1.2 0-3 1.2 1.8 0 3Z"/>',
  toast:'<path d="M6 21V11a4 4 0 1 1 3-6.7A4 4 0 0 1 12 3h0a4 4 0 0 1 6 7.6V21Z"/><path d="M10 14h4"/>',
  temp:'<path d="M9 14V5a3 3 0 1 1 6 0v9a5 5 0 1 1-6 0ZM12 9v9M18 6h2m-2 4h1"/>'
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[key]}</svg>`;
all('[data-icon]').forEach(node => node.outerHTML = icon(node.dataset.icon));
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ext = (url,text) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ${icon('link')}</a>`;
const trimNumber = n => Number(n.toFixed(3));
const duration = m => [m>=60 && Math.floor(m/60)+'시간',Math.floor(m%60) && Math.floor(m%60)+'분',Math.round((m%1)*60) && Math.round((m%1)*60)+'초'].filter(Boolean).join(' ');
const timeText = m => m==null ? '원문 확인' : duration(m);
const approxTimeText = m => m==null ? '원문 확인' : '약 '+duration(m);
const findRecipe = id => recipes.find(r=>r.id===id);
/* 난이도: levels.js(build-levels.py가 만듦)의 이유 이름 -> 1 초급, 2 중급, 3 고급 */
const LEVELS=window.RECIPE_LEVELS||{recipes:{},levelOf:{},reasons:{}};
const LEVEL_NAME={1:'초급',2:'중급',3:'고급'};
const levelOf=r=>LEVELS.levelOf[LEVELS.recipes[r.id]]||0;
const levelReason=r=>LEVELS.reasons[LEVELS.recipes[r.id]]||'';
const levelBadge=r=>{const n=levelOf(r);return n?`<span class="level-badge lv${n}"><span class="sr-only">난이도 </span>${LEVEL_NAME[n]}</span>`:'';};
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('oven1.'+key)) ?? fallback; }
  catch { return fallback; }
}
function write(key,data) {
  try { localStorage.setItem('oven1.'+key,JSON.stringify(data)); return true; }
  catch { return false; }
}
let toastId;
function message(text) {
  $('#toast').textContent=text;
  clearTimeout(toastId);
  toastId=setTimeout(()=>$('#toast').textContent='',3000);
}
const filters={category:'',fat:'',favorites:false,simpleOnly:false};
/* v4 저장 구조: 즐겨찾기는 레시피마다 oven1.fav.<id>(1 저장, 0 해제), 상세 기록은
   oven1.prep.<id>(분량+체크를 한 묶음)와 oven1.note.<id>(메모)로 나눠 저장한다.
   새 키가 아직 없으면 V3의 oven1.saved / oven1.recipe.<id>를 그대로 읽고, 옛 키는 지우지 않는다. */
const favKey=id=>'fav.'+id, prepKey=id=>'prep.'+id, noteKey=id=>'note.'+id, backupKey=id=>'noteBackup.'+id;
function loadSaved(){
  const legacy=read('saved',[]);
  const legacySet=new Set(Array.isArray(legacy)?legacy:[]);
  return recipes.filter(r=>{
    const v=read(favKey(r.id),null);
    return v===null?legacySet.has(r.id):v===1;
  }).map(r=>r.id);
}
function loadRecord(id){
  const legacy=read('recipe.'+id,null);
  const prep=read(prepKey(id),null)??legacy;
  const note=read(noteKey(id),null);
  return {scale:prep?.scale,checked:prep?.checked,note:typeof note==='string'?note:legacy?.note};
}
const saved=new Set(loadSaved());
/* 최근 본 레시피: oven1.recent = 레시피 id 배열(최근 것이 앞, 최대 12개) */
const RECENT_MAX=12;
const loadRecent=()=>{const v=read('recent',[]);return Array.isArray(v)?v.filter(id=>typeof id==='string'&&findRecipe(id)).slice(0,RECENT_MAX):[];};
function renderRecent(){
  const box=$('#recent');if(!box)return;
  const list=loadRecent();
  box.hidden=!list.length;
  $('#recentList').innerHTML=list.map(id=>{const r=findRecipe(id);return `<li><button class="recent-item" data-open="${esc(r.id)}"><span class="recent-cover">${recipeImage(r,false)}</span><span class="recent-title">${esc(r.title)}</span><span class="recent-meta">${esc(r.kindLabel)} · ${esc(r.device)}</span></button></li>`;}).join('');
}
function rememberRecent(id){
  const list=[id,...loadRecent().filter(x=>x!==id)].slice(0,RECENT_MAX);
  write('recent',list);
  renderRecent();
}
let activeRecipe=null;
const query=$('#query'),time=$('#time'),region=$('#region'),sort=$('#sort'),level=$('#level');
all('.select select').forEach(node=>{
  node.insertAdjacentHTML('beforebegin','<span aria-hidden="true"></span>');
  node.onchange=render;
});
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g,'')
  .replace(/(?:시나몬|계피(?:ㅅ)?)(?:파우더|가루)?|계핏가루/g,'계피')
  .replaceAll('달걀','계란').replaceAll('초콜릿','초코')
  .replaceAll('베이킹소다','식소다');
function matches(r) {
  if(level.value && levelOf(r)!==+level.value)return false;
  if(filters.simpleOnly && r.ingredients.length>5)return false;
  if ((filters.favorites && !saved.has(r.id)) || (time.value && (r.minutes==null || r.minutes>+time.value))) return false;
  if ((region.value && region.value!==r.region) || (filters.category && r.kind!==filters.category) || (filters.fat && r.fat!==filters.fat)) return false;
  const haystack=normalize([r.title,r.category,r.kindLabel,r.fat,r.device,r.source,r.region,r.temp,r.author,...(r.aliases||[]),...r.tools,...r.ingredients.map(i=>i.name)].join(' '))
    .replace(/([중박강])력분/g,'$1력분밀가루');
  return haystack.includes(normalize(query.value)) ||
    query.value.trim().split(/\s+/).every(q=>haystack.includes(normalize(q)));
}
const compare={
  default:()=>0,
  rating:(a,b)=>(b.rating||0)-(a.rating||0)||(b.reviews||0)-(a.reviews||0),
  length:(a,b)=>(a.minutes??Infinity)-(b.minutes??Infinity)||0,
  simple:(a,b)=>a.ingredients.length-b.ingredients.length,
  level:(a,b)=>levelOf(a)-levelOf(b)
};
const meta = r => `<div class="meta">
  ${r.own?'':`<span class="rating" aria-label="${r.rating?'별점 '+r.rating:'평점 없음'}">${icon('star')}${r.rating?(Number.isInteger(r.rating)?r.rating.toFixed(1):r.rating):'평점 없음'}</span>`}
  <span>${icon('clock')}${approxTimeText(r.minutes)}</span>
  ${r.temp?`<span>${icon('temp')}${esc(r.tempDisplay||r.temp)}</span>`:''}
  <span>${icon(r.fat==='버터'?'butter':'oil')}${esc(r.fatUse||r.fat)}</span>
</div>`;
const saveButton=r=>`<button class="save" data-save="${r.id}" aria-label="${esc(r.title)} 저장" aria-pressed="${saved.has(r.id)}">${icon('heart')}</button>`;
const ratingText=r=>!r.rating?'평점 없음':r.rating.toFixed(Number.isInteger(r.rating)?1:2).replace(/(\.\d)0$/,'$1');
const ratingCount=r=>r.reviews?`${esc(r.reviewLabel||'평가')} ${r.reviews.toLocaleString('ko-KR')}개`:'';
const snapshot = window.RECIPE_PHOTOS || {recipes:{}, assets:{}};
const photoFor = r => snapshot.assets[snapshot.recipes[r.id]];
const photoCredit = p => p ? `사진: ${ext(p.page,p.credit)} · ${p.licenseUrl ? ext(p.licenseUrl,p.license) : esc(p.license)} · 크기 조정·화면에 맞춰 표시` : '';
const recipeImage = (r, detail) => {
  const p = photoFor(r);
  if (!p) return '';
  return `<img ${detail ? '' : 'loading="lazy" '}decoding="async" alt="${detail ? esc(r.title)+(p.ai?' AI 생성 참고 사진':' 관련 실물 참고 사진') : ''}" src="${esc(p.src)}">`;
};
const photoFigure = r => {
  const p = photoFor(r);
  return p ? `<figure class="recipe-photo">${recipeImage(r,true)}<figcaption>${p.ai?'AI로 만든 참고 사진이에요. 실제 완성품과 모양·색이 다를 수 있어요.':r.own?'참고 사진이에요. 실제 완성품과 모양·색이 다를 수 있어요.':'참고 사진이에요. 원문 완성 사진과 달라요.'}</figcaption></figure>` : '';
};
/* 출처(사진 작가·라이선스, 레시피 원문 링크)는 화면 맨 아래 '사진·레시피 출처' 버튼에서 모두 보여 줘요. */
const creditsView=()=>{
  const used=new Set(Object.values(snapshot.recipes||{}));
  if(snapshot.hero)used.add(snapshot.hero);
  const items=Object.entries(snapshot.assets||{}).filter(([k,p])=>used.has(k)&&!p.ai).sort((a,b)=>a[0].localeCompare(b[0]));
  const aiItems=Object.entries(snapshot.assets||{}).filter(([k,p])=>used.has(k)&&p.ai);
  return `<h2 id="panelTitle">사진·레시피 출처</h2>
    <p>레시피는 각 원문을 참고해 재료·양·온도·시간 같은 정보만 옮기고, 설명은 초보자용으로 새로 썼어요. 원문 링크는 아래 '레시피 원문'에 모아 두었어요. 에프 베이킹에서 직접 만든 배합은 원문이 없어요.</p>
    <h3>사진 (위키미디어 공용, 무료 라이선스)</h3>
    <p class="hint">모든 사진은 크기를 줄이고 화면에 맞춰 잘라서 보여 줘요. 레시피 원문의 완성 사진이 아니에요.</p>
    <ul class="credit-list">${items.map(([,p])=>`<li>${ext(p.page,p.file||p.credit)} · ${esc(p.credit)} · ${p.licenseUrl?ext(p.licenseUrl,p.license):esc(p.license)}</li>`).join('')}</ul>
    ${aiItems.length?`<h3>AI 생성 사진</h3><p class="hint">맞는 무료 사진이 없는 메뉴는 AI(Canva)로 만든 사진을 써요. 카드에 'AI 사진' 표시가 있고, 실제 완성품과 모양·색이 다를 수 있어요.</p>
    <ul class="credit-list">${aiItems.map(([,p])=>`<li>${esc(p.file||'AI 사진')} · ${esc(p.credit)}</li>`).join('')}</ul>`:''}
    <h3>레시피 원문</h3>
    <details class="credit-recipes"><summary>레시피 ${recipes.length}개의 원문 링크 보기</summary>
    <ul class="credit-list">${[...recipes].sort((a,b)=>a.title.localeCompare(b.title,'ko')).map(r=>`<li>${esc(r.title)} · ${r.own?'직접 만든 배합 (에프 베이킹)':(r.url?ext(r.url,(r.source||'원문')+' 원문'):esc(r.source||''))}${r.own?'':(r.author?' · '+esc(r.author):'')}</li>`).join('')}</ul></details>
    <h3>글꼴</h3><p>Pretendard (SIL Open Font License 1.1)</p>`;
};
if($('#credits')) $('#credits').onclick=()=>show('출처',creditsView());
all('[data-footer]').forEach(b=>b.onclick=()=>$('#'+b.dataset.footer)?.click());
const methodView = r => r.methodGuide ? `<ol class="method-list">${r.methodGuide.map((m,i)=>`<li id="step${i}"><h4>${esc(m.label)}</h4><p>${esc(m.text)}</p>${m.checks?.length ? `<div class="step-checks">${m.checks.map(c=>`<p><b>${esc(c.label)}</b> ${esc(c.text)}</p>`).join('')}</div>` : ''}</li>`).join('')}</ol>` :
  `<ol class="method-list">${r.steps.map((step,i)=>`<li id="step${i}"><p>${esc(step.text)}</p>${step.minutes>0?`<div><button class="start" data-step="${i}">${icon('clock')}${duration(step.minutes)} 뒤 확인</button></div>`:''}</li>`).join('')}</ol>`;
const coreNotes = {
  'choc-chip':'큰 조각과 작은 조각을 섞어 한 판에 올리면 작은 반죽이 먼저 탈 수 있어요. 팬에서 들 수 있을 만큼 굳힌 뒤 옮기세요.',
  'blueberry-muffin':'꼬치가 블루베리를 지나가면 과즙이 묻을 수 있어요. 반죽색이 나는 젖은 덩어리인지, 과즙인지 헷갈리면 중심 가까운 옆쪽을 다시 확인해요.',
  'egg-bread':'반죽이나 달걀이 틀에서 넘치지 않도록 먼저 한 개를 담아 여유를 확인해요. 다 구웠을 때 흰자는 불투명하고 흐르지 않아야 해요.',
  'brownie':'틀 모서리가 익어 보여도 가운데가 액체처럼 움직이는지 먼저 확인해요. 자를 칼을 매번 닦으면 식힌 브라우니 단면이 깨끗해요.',
  'banana-bread':'으깬 바나나에는 작은 덩어리가 남아도 괜찮아요. 가장 두꺼운 가운데를 확인하고, 틀에서 꺼낸 뒤에는 식힘망에 둬요.',
  'shortbread':'팬 바닥까지 반죽 두께를 같게 만들고, 뜨거울 때는 자르는 대신 선만 그어요. 가장자리보다 가운데가 부드러울 수 있으니 식은 뒤 나누세요.',
  'garlic-toast':'마늘버터는 모서리까지 얇게 펴요. 덩어리로 얹으면 두꺼운 부분만 빨리 탈 수 있으니 두 번째 면은 색을 특히 주의해요.',
  'cinnamon-rusk':'작은 식빵 조각부터 색이 나요. 너무 작은 부스러기는 미리 걸러내고, 구운 조각은 펼쳐 식혀 겉의 바삭함을 확인하세요.'
};
const CHECK_LABEL={verified:'원문 확인됨',partial:'일부 확인',unverified:'원문 미확인',own:'직접 만든 배합'};
const OWN_LABEL={yes:'만들어 봄',part:'일부 만들어 봄',no:'시험 전 배합'};
const checkStatus=r=>CHECK_LABEL[r.sourceCheck?.status]?r.sourceCheck.status:'unverified';
const checkBadge=r=>{const st=checkStatus(r);const label=st==='own'?(OWN_LABEL[r.tested]||CHECK_LABEL.own):CHECK_LABEL[st];return `<span class="check-badge check-${st}">${label}</span>`;};
const checkDetail=r=>{const c=r.sourceCheck||{},st=checkStatus(r);
  if(st==='own'){const msg={yes:'직접 만든 배합이고 만들어 본 기록이 있어요. 굽는 시간은 기기마다 달라요.',part:'직접 만든 배합이에요. 만들어 본 적은 있지만 지금 적힌 온도와 시간은 아직 확인하지 않았어요.',no:'직접 만든 배합이고 아직 구워 보지 않았어요. 2~3개나 적은 양만 먼저 구워 보세요.'}[r.tested]||'직접 만든 배합이에요.';return `<p class="check-detail check-own">${checkBadge(r)} ${msg}</p>`;}
  const head=st==='verified'?`${esc(c.checkedOn)}에 원문과 맞춰 봤어요.`:st==='partial'?`${esc(c.checkedOn)}에 일부만 원문과 맞춰 봤어요.`:'아직 원문과 하나하나 맞춰 보지 않았어요. 만들기 전에 원문을 같이 보세요.';
  return `<p class="check-detail check-${st}">${checkBadge(r)} ${head}${c.basis?` <span>근거: ${esc(c.basis)}.</span>`:''}${c.note?` <span>${esc(c.note)}</span>`:''}</p>`;};
const card=r=>`<article class="card">
  <div class="card-cover">${recipeImage(r, false)}<span class="photo-tag" aria-hidden="true">${photoFor(r)?.ai?'AI 사진':'참고 사진'}</span></div>
  <div class="card-copy">
    <p class="card-category">${levelBadge(r)}${esc(r.kindLabel)} <span aria-hidden="true">·</span> ${esc(r.device)} <span aria-hidden="true">·</span> ${esc(r.region)}</p>
    <h3><button data-open="${r.id}">${esc(r.title)}</button></h3>
    <p class="card-description">${esc(r.description)}</p>
    ${r.own?`<p class="card-check">${checkBadge(r)}</p>`:''}
    <div class="card-stats">
      ${r.own?'<span hidden></span>':`<span>${icon('star')} <span class="sr-only">원문 평점 </span><strong>${ratingText(r)}</strong><span class="card-count">${ratingCount(r)}</span></span>`}
      <span>${icon('clock')}<span class="sr-only">전체 예상 시간 </span>${timeText(r.minutes)}</span>
    </div>
    <p class="card-fat">${icon(r.fat==='버터'?'butter':'oil')} ${esc(r.fatUse||r.fat)}</p>
  </div>
  ${saveButton(r)}
</article>`;
function updateSaved(){
  $('#savedCount').hidden=!saved.size;
  $('#savedCount').textContent=saved.size;
  all('[data-save]').forEach(b=>b.setAttribute('aria-pressed',saved.has(b.dataset.save)));
}
const pageSize=24;
let visibleLimit=pageSize,lastFilter='';
function render(){
  const signature=JSON.stringify([filters,query.value,time.value,region.value,sort.value,level.value]);
  if(signature!==lastFilter){visibleLimit=pageSize;lastFilter=signature;}
  const items=recipes.filter(matches).sort(compare[sort.value]);
  const hiddenCount=items.length-visibleLimit;
  const more=$('#moreRecipes');
  more.hidden=hiddenCount<=0;
  more.textContent=hiddenCount>0?`레시피 ${Math.min(pageSize,hiddenCount)}개 더 보기`:'레시피 더 보기';
  const emptySaved=filters.favorites&&!saved.size;
  $('#heading').textContent=filters.favorites?'저장한 레시피':'레시피 둘러보기';
  $('#count').textContent=items.length;
  const status=items.length+'개 레시피';
  if($('#resultStatus').textContent!==status) $('#resultStatus').textContent=status;
  $('#favorites').setAttribute('aria-pressed',filters.favorites);
  all('[data-navcat]').forEach(b=>b.setAttribute('aria-pressed',!filters.favorites&&filters.category===b.dataset.navcat));
  $('#clearSearch span').textContent='검색어 “'+query.value.trim()+'”';
  $('#clearSearch').hidden=!query.value.trim();
  all('[data-shortcut]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.shortcut==='quick'?time.value==='15':filters.simpleOnly));
  all('.select select').forEach(node=>{
    node.previousElementSibling.textContent=node.selectedOptions[0].text;
    node.parentElement.classList.toggle('active',!!node.value);
  });
  all('[data-fat]').forEach(b=>b.setAttribute('aria-pressed',filters.fat===b.dataset.fat));
  $('#cards').setAttribute('aria-labelledby','tab-'+(filters.category||'all'));
  all('[data-category]').forEach(tab=>{
    const selected=filters.category===tab.dataset.category;
    tab.setAttribute('aria-selected',selected);
    tab.tabIndex=selected?0:-1;
  });
  $('#cards').innerHTML=items.length?items.slice(0,visibleLimit).map(card).join(''):`<div class="empty">
    ${icon(emptySaved?'heart':'search')}
    <h3>${emptySaved?'아직 저장한 레시피가 없어요':'조건에 맞는 레시피가 없어요'}</h3>
    <p>${emptySaved?'마음에 드는 레시피의 하트를 눌러 보세요.':'검색어를 바꾸거나 필터를 줄여 보세요.'}</p>
    <button class="pill" id="again">${emptySaved?'레시피 둘러보기':'검색과 필터 초기화'}</button></div>`;
  updateSaved();
  if(!items.length) $('#again').onclick=()=>reset(emptySaved?false:filters.favorites);
}
function reset(favorites){
  Object.assign(filters,{favorites,category:'',fat:'',simpleOnly:false});
  visibleLimit=pageSize;
  time.value=region.value=level.value=query.value='';
  sort.value='default';
  render();
}
function applyShortcut(which){
  if(which==='quick')time.value=time.value==='15'?'':'15';
  if(which==='pantry')filters.simpleOnly=!filters.simpleOnly;
  render();
}
all('[data-shortcut]').forEach(b=>b.onclick=()=>applyShortcut(b.dataset.shortcut));
function jump(){
  $('#catalog').focus({preventScroll:true});
  $('#catalog').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
all('[data-navcat]').forEach(b=>b.onclick=()=>{reset(false);selectCategory(b.dataset.navcat);jump();});
$('#favorites').onclick=()=>{reset(!filters.favorites);jump();};
$('#clearSearch').onclick=()=>{query.value='';render();};
$('#reset').onclick=()=>reset(filters.favorites);
$('#moreRecipes').onclick=()=>{
  const y=visibleLimit;
  visibleLimit+=pageSize;
  render();
  all('#cards [data-open]')[y]?.focus();
};
$('#search').onsubmit=e=>{e.preventDefault();query.blur();render();jump();};
query.oninput=render;
function selectCategory(kind){
  filters.category=kind;
  render();
}
const categoryTabs=all('[data-category]');
all('[data-count]').forEach(n=>{const k=n.dataset.count;n.textContent=(k?recipes.filter(r=>r.kind===k):recipes).length;});
categoryTabs.forEach((tab,i)=>{
  tab.onclick=()=>selectCategory(tab.dataset.category);
  tab.onkeydown=e=>{
    const n=categoryTabs.length;
    const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
    if(!Number.isInteger(next))return;
    e.preventDefault();
    const destination=categoryTabs[next];
    selectCategory(destination.dataset.category);
    destination.focus();
  };
});
all('[data-fat]').forEach(b=>b.onclick=()=>{
  filters.fat=filters.fat===b.dataset.fat?'':b.dataset.fat;
  render();
});
document.addEventListener('click',event=>{
  const el=event.target.closest('button');
  if(!el) return;
  const {save,open}=el.dataset;
  if(open) showRecipe(findRecipe(open));
  if(save){
    saved.has(save)?saved.delete(save):saved.add(save);
    const ok=write(favKey(save),saved.has(save)?1:0);
    message(ok?(saved.has(save)?'레시피를 저장했어요.':'저장 목록에서 뺐어요.'):'브라우저 저장이 제한되어 이 탭에서만 반영돼요.');
    if(filters.favorites && !panel.open){
      const visible=all('#cards [data-save]');
      const index=visible.indexOf(el);
      render();
      const next=all('#cards [data-save]');
      (next[Math.min(Math.max(index,0),next.length-1)]||$('#again')||$('#catalog')).focus();
    }else{
      if(filters.favorites) render();
      updateSaved();
    }
  }
});
render();
renderRecent();
if($('#clearRecent'))$('#clearRecent').onclick=()=>{write('recent',[]);renderRecent();message('최근 본 레시피를 지웠어요.');};
window.addEventListener('storage',e=>{
  if(e.storageArea!==localStorage)return;
  if(e.key!==null&&!e.key.startsWith('oven1.'))return;
  const key=e.key===null?null:e.key.slice(6);
  if(key===null||key==='saved'||key.startsWith('fav.')){
    const next=loadSaved();
    if(next.join()!==[...saved].join()){
      saved.clear();next.forEach(id=>saved.add(id));
      if(filters.favorites)render();else updateSaved();
    }
  }
  if(key===null||key==='recent')renderRecent();
  activeRecipe?.onRemote(key);
});

const panel=$('#panel'), content=$('#content');
function show(label,body,isRecipe=false){
  $('#panelLabel').textContent=label;
  $('#print').hidden=!isRecipe;
  panel.classList.toggle('recipe',isRecipe);
  content.innerHTML=body;
  panel.append($('#feedback'));
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
  $('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>panel.close();
panel.onclose=()=>{activeRecipe=null;document.body.append($('#feedback'));};
panel.onclick=e=>{
  if(e.target!==panel)return;
  const rect=panel.getBoundingClientRect();
  if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) panel.close();
};
$('#print').onclick=()=>window.print();
$('#guide').onclick=()=>show('초보자 가이드',`
  <h2 id="panelTitle">16L 에어프라이어 첫 베이킹</h2>
  <h3>작은 양부터 구워 보세요</h3>
  <p>같은 16L라도 열선과 팬 위치에 따라 굽는 속도가 달라요. 레시피의 온도와 시간은 원문 참고값이며, 16L 특정 모델에서는 미검증이에요. 한 판만 먼저 구워 보고 첫 확인 시점에 색과 속을 살펴보세요. 다음 번에 참고할 온도와 시간을 레시피 하단에 기록할 수 있어요.</p>
  <h3>설명서부터 확인해 주세요</h3>
  <p>사용 가능한 틀과 예열 방법은 기기 설명서를 따르세요. 틀 주위에는 바람이 지날 틈을 두고, 반죽이 부풀어도 열선에 닿지 않게 여유를 남겨요. 종이호일만 넣고 예열하면 바람에 날려 열선에 닿을 수 있어요. 사용을 허용하는 제품에서만 음식으로 눌러 주세요.</p>
  <h3>먼저 재료를 계량해 두세요</h3>
  <p>큰 볼, 주걱이나 포크, 계량스푼과 저울을 준비하세요. 레시피에서 분량을 선택하고, 각 재료를 잴 때마다 체크하면 빠뜨리기 쉬운 소금까지 챙길 수 있어요.</p>
  <h3>버터의 상태도 중요해요</h3>
  <p>실온 버터는 손으로 눌렀을 때 살짝 들어갈 정도로 준비해요. 녹인 버터는 뜨거운 기운을 식힌 뒤 달걀과 섞어요. 버터와 식용유는 질감과 수분이 달라서 각 레시피에 적힌 재료를 쓰는 게 좋아요.</p>
  <div class="refs">${ext('https://www.philips.co.kr/c-f/XC000003625/-','필립스 제빵 시트 안내')} ${ext('https://www.philips.co.kr/c-f/XC000015318/-','제빵 용기 안내')} ${ext('https://www.kingarthurbaking.com/blog/2024/12/06/cookies-in-air-fryer','King Arthur Baking 쿠키 팁')}</div>`);
$('#convert').onclick=()=>{
  show('계량 도우미',`<h2 id="panelTitle">부피를 바꿔 보세요</h2>
    <p>한 칸에 양을 입력하면 다른 단위로 계산해 드려요.</p>
    <div id="units">${[['mL',1],['작은술',5],['큰술',15],['컵 (200mL)',200]].map(([label,size])=>`
      <label><input type="number" inputmode="decimal" min="0" step="any" data-volume="${size}">${label}</label>`).join('')}</div>
    <h3>계량스푼으로 평평하게</h3>
    <p>가루는 수북하게 담은 뒤 칼등으로 윗면을 평평하게 밀어 주세요. 한 큰술은 15mL, 한 작은술은 5mL 기준이에요. 해외 레시피는 컵 크기가 다를 수 있으니 원문을 확인해 주세요.</p>
    <p>같은 부피라도 재료마다 무게가 달라요. g으로 표시한 재료는 저울로 재세요. ⅛ 작은술은 ¼ 작은술 계량스푼의 절반이에요.</p>`);
  const inputs=all('[data-volume]');
  for(const input of inputs)input.oninput=()=>{
    const ml=input.valueAsNumber*+input.dataset.volume;
    for(const other of inputs)if(other!==input)other.value=Number.isFinite(ml)&&ml>=0?trimNumber(ml/+other.dataset.volume):'';
  };
  inputs[2].value=1;
  inputs[2].oninput();
};
const portionText=(text,multiplier)=>{
  if(multiplier===1)return text;
  if(!/\d/.test(text))return text+' × '+multiplier;
  return text.replace(/\d+(\.\d+)?/g,n=>trimNumber(+n*multiplier));
};
function formatAmount(amount,unit=''){
  if(typeof amount!=='number')return (amount??'')+unit;
  const n=trimNumber(amount);
  const fractions=['','⅛','¼','⅜','½','⅝','¾','⅞'];
  const eighths=Math.round(n*8);
  const pretty=eighths/8===n && eighths%8
    ? (Math.floor(n)?Math.floor(n)+' ':'')+fractions[eighths%8] : String(n);
  if(unit==='ml')return n+' mL';
  if(unit==='g')return n+' g';
  return pretty+(['작은술','큰술','꼬집'].includes(unit)?' ':'')+unit;
}
function readRecipeState(raw,scales,count){
  const scale=scales.includes(raw?.scale)?raw.scale:1;
  return {
    scale,
    checked:raw?.scale===scale&&Array.isArray(raw.checked)
      ? [...new Set(raw.checked.filter(i=>Number.isInteger(i)&&i>=0&&i<count))] : [],
    note:typeof raw?.note==='string'?raw.note.slice(0,2000):''
  };
}
function showRecipe(r){
  const wholeBatch=['egg-bread','banana-bread','brownie','shortbread'].includes(r.id);
  const scales=r.catalog?[1]:wholeBatch?[1,2]:[0.5,1,1.5,2];
  const state=readRecipeState(loadRecord(r.id),scales,r.ingredients.length);
  const fail=()=>message('이 브라우저에서는 기록을 저장할 수 없어요.');
  const persist=()=>{if(!write(prepKey(r.id),{scale:state.scale,checked:state.checked}))fail();};
  let lastNote=state.note, editedHere=false;
  const reviewText=r.reviews?` · ${esc(r.reviewLabel||'평가')} ${r.reviews.toLocaleString('ko-KR')}개`:'';const airHint=r.own?`16L 에어프라이어 기준으로 정한 첫 시험 값이에요. 첫 확인 시간부터 상태를 봐 주세요.${r.bakeGuess?' 비슷한 쿠키를 보고 추정한 값이에요.':''}`:(r.airBasis?({계산:`원문의 오븐 값(${esc(r.ovenOriginal)})을 비교해 계산한 값이에요. 직접 구워 본 값이 아니니 확인 시간을 꼭 지켜 주세요.`,추정:'원문에 굽는 시간이 없어 비슷한 레시피와 비교해 추정한 값이에요. 확인 시간을 꼭 지켜 주세요.',후기:`원문 후기에 나온 에어프라이어 값이에요. 원래 오븐 값은 ${esc(r.ovenOriginal)}이에요. 기기마다 다르니 색을 보며 구워 주세요.`,원문:'원문에 적힌 에어프라이어 값이에요. 기기마다 다르니 색을 보며 구워 주세요.'}[r.airBasis]||''):(r.catalog?"원문 참고값이며 16L 기기의 실측값이 아니에요. 여러 온도가 있으면 예열·굽기 구분과 각 구간을 원문에서 확인하세요.":"한 판 기준의 원문 참고값으로, 16L 모델별 실측값은 아니에요. 여러 판이나 완전 냉각에는 시간이 더 걸려요."));
  show('레시피 · '+r.kindLabel,`
    <div class="summary">
      ${photoFigure(r)}
      <div>
        <div class="row"><h2 id="panelTitle">${esc(r.title)}</h2>${saveButton(r)}</div>
        ${levelOf(r)?`<p class="level-line">${levelBadge(r)} <span>${esc(levelReason(r))}</span></p>`:''}
        ${meta(r)}
        <p>${esc(r.description)}</p>
        <div class="source">${esc(r.device)} · ${esc(r.region)}${reviewText}</div>
        ${r.own?checkDetail(r):''}
      </div>
    </div>
    <div class="recipe-jumps" role="group" aria-label="레시피 바로가기">
      <button data-section="ingredientTitle">재료로 이동</button>
      <button data-section="methodTitle">순서로 이동</button>
      <button data-section="notesTitle">기록으로 이동</button>
      <button data-section="reviewsTitle">리뷰로 이동</button>
    </div>
    <section class="bake-summary" aria-labelledby="bakeTitle">
      <h3 id="bakeTitle">굽기 전에 확인</h3>
      <dl>
        <div><dt>전체 예상</dt><dd>${approxTimeText(r.minutes)}</dd></div>
        <div><dt>${r.catalog&&!r.airBasis&&!r.own?"원문 조리 시간":"굽는 시간"}</dt><dd>${esc(r.bakeDisplay||r.bake)}</dd></div>
        <div><dt>${r.catalog&&!r.airBasis&&!r.own?"원문 온도":"온도"}</dt><dd>${esc(r.tempDisplay||r.temp)}</dd></div>
      </dl>
      <p><strong>${r.catalog&&!r.airBasis&&!r.own?"기기 확인:":"첫 확인:"}</strong> ${esc(r.firstCheck)}</p>
      <p class="hint">${airHint}</p>${r.airCaution?`<p class="air-caution"><strong>주의</strong> ${esc(r.airCaution)}. 처음에는 적은 양만 구워 보세요.</p>`:''}
    </section>
    <p class="tools"><strong>준비 도구</strong> ${r.tools.map(esc).join(' · ')}</p>
    <div class="row ingredients"><h3 id="ingredientTitle" tabindex="-1">재료 <span id="portion"></span></h3>
      <div id="scale" role="group" aria-label="분량 선택" ${r.catalog?"hidden":""}>${scales.map(n=>`<button data-scale="${n}">${n}배</button>`).join('')}</div>
    </div>
    ${r.catalog?(r.own?`<p class="hint">직접 만든 배합 1배합이에요. 적힌 분량 그대로 만들어요.</p>`:`<p class="hint">원문 1배합이에요. 작은술·컵·온스 등은 원문 단위를 유지했어요. 용기 크기나 분할량을 임의로 환산하지 않았어요.</p>`):""}
    <p id="scaleHint" class="hint" hidden>${wholeBatch?'한 번에 한 배씩 두 번 나눠 구워 주세요.':'반죽 크기와 굽는 시간은 유지하고 나눠 구워 주세요. 달걀이 반 개 등으로 표시되면 풀어서 필요한 비율만 덜어 쓰세요. 작은 분량을 정확히 잴 도구가 없다면 1배로 만드세요.'}</p>
    <div id="checklist">${r.ingredients.map((item,i)=>`<label>
      <input type="checkbox" ${state.checked.includes(i)?'checked':''}><span>${esc(item.name)}</span><strong></strong></label>`).join('')}</div>
    <div class="row progress"><span id="checked" aria-live="polite"></span><button id="uncheck">${icon('reset')}체크 해제</button></div>
    <h3 id="methodTitle" tabindex="-1">만드는 순서</h3>
    <p class="hint">${r.catalog ? (r.own ? `에프 베이킹에서 직접 만든 배합을 초보자가 따라 하기 쉽게 단계별로 정리했어요.` : (r.methodMode==='source-rewrite' ? `원문 작업 순서를 초보자가 따라가기 쉽게 다시 썼어요. 참고: ${ext(r.url,"레시피 원문")}` : `초보자용 작업 가이드와 원문에서 확인한 단계를 함께 담았어요. 레시피마다 다른 틀 규격·분량·휴지 조건은 ${ext(r.url,"레시피 원문")}을 우선하세요.`)) : "열선과 틀 사이에 여유를 두고, 종이호일만 넣어 예열하지 마세요. 타이머는 완료가 아니라 상태를 확인할 시점을 알려줘요."}</p>
    ${methodView(r)}
    ${coreNotes[r.id] ? `<aside class="core-check"><b>익힘·식힘 확인</b> ${esc(coreNotes[r.id])}</aside>` : ""}
    ${window.lessonLinks?.(r)||''}
    <aside><b>베이킹 팁</b> ${esc(r.tip)} ${r.flourGuide?ext(r.flourGuide,'밀가루 대체 가이드'):''}</aside>
    <h3 id="notesTitle" tabindex="-1"><label for="note">나의 베이킹 기록</label></h3>
    <textarea id="note" maxlength="2000" placeholder="우리 집 기기에서 잘 구워진 온도와 시간을 기록하세요."></textarea>
    <div id="noteConflict" class="note-conflict" role="alert" hidden>
      <p><b>다른 탭에서 같은 메모가 바뀌었어요.</b> 두 내용 모두 보관해 두었어요. 어떻게 할까요?</p>
      <pre id="noteRemote"></pre>
      <div class="row"><button data-conflict="merge">두 내용 합치기</button><button data-conflict="remote">다른 탭 내용 쓰기</button><button data-conflict="local">지금 내용 유지</button></div>
    </div>
    <small>이 브라우저에 자동 저장되고, 같은 브라우저의 다른 탭에도 바로 반영돼요.</small>
    <details id="noteBackups" class="note-backups" hidden><summary>보관된 이전 메모 <span></span>건</summary><ol></ol><button id="clearBackups">보관 메모 지우기</button></details>
    <section id="reviews" class="reviews" aria-labelledby="reviewsTitle"></section>
    <p class="print-source">${r.own?'직접 만든 배합 · 에프 베이킹':`원문 ${esc(r.url)}`}</p>`,true);
  rememberRecent(r.id);
  window.mountReviews?.(r,$('#reviews'));
  const checks=all('#checklist input');
  function progress(){
    $('#checked').textContent=`${checks.length}개 중 ${state.checked.length}개 준비 완료`;
    $('#uncheck').disabled=!state.checked.length;
  }
  function scale(){
    $('#portion').textContent=portionText(r.yield,state.scale);
    $('#scaleHint').hidden=state.scale===1;
    all('[data-scale]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.scale===state.scale));
    all('#checklist strong').forEach((el,i)=>{
      const {amount,unit}=r.ingredients[i];
      el.textContent=formatAmount(typeof amount==='number'?amount*state.scale:amount,unit);
    });
  }
  function resetChecks(){
    state.checked=[];
    checks.forEach(box=>box.checked=false);
    progress(); persist();
  }
  checks.forEach(box=>box.onchange=()=>{
    state.checked=checks.flatMap((input,i)=>input.checked?[i]:[]);
    progress();persist();
  });
  $('#uncheck').onclick=resetChecks;
  all('[data-scale]').forEach(b=>b.onclick=()=>{
    if(state.scale===+b.dataset.scale)return;
    if(state.checked.length&&!confirm('분량을 변경하면 재료 체크가 해제돼요. 변경할까요?'))return;
    state.scale=+b.dataset.scale;
    resetChecks();scale();
  });
  const note=$('#note');
  note.value=state.note;
  const storedNote=()=>{const v=read(noteKey(r.id),null);return typeof v==='string'?v:(read('recipe.'+r.id,null)?.note??'');};
  function backup(text){
    if(!text)return;
    const list=read(backupKey(r.id),[]);
    const items=(Array.isArray(list)?list:[]).filter(b=>b?.text!==text);
    items.unshift({at:Date.now(),text});
    write(backupKey(r.id),items.slice(0,5));
    showBackups();
  }
  function showBackups(){
    const list=read(backupKey(r.id),[]);
    const items=Array.isArray(list)?list.filter(b=>typeof b?.text==='string'):[];
    const box=$('#noteBackups');
    box.hidden=!items.length;
    box.querySelector('span').textContent=items.length;
    box.querySelector('ol').innerHTML=items.map(b=>`<li><time>${esc(new Date(b.at).toLocaleString('ko-KR'))}</time><pre>${esc(b.text)}</pre></li>`).join('');
  }
  $('#clearBackups').onclick=()=>{if(confirm('보관된 이전 메모를 지울까요?')){write(backupKey(r.id),[]);showBackups();}};
  let remoteText='';
  function conflict(text){
    remoteText=text;
    backup(text);
    $('#noteRemote').textContent=text||'(빈 메모)';
    $('#noteConflict').hidden=false;
  }
  function saveNote(){
    const current=storedNote();
    if(current!==lastNote&&current!==note.value)conflict(current);
    state.note=note.value;
    if(!write(noteKey(r.id),state.note))fail();
    lastNote=state.note;
  }
  note.oninput=()=>{editedHere=true;saveNote();};
  all('[data-conflict]').forEach(b=>b.onclick=()=>{
    const mine=note.value;
    if(b.dataset.conflict==='merge'&&remoteText&&!mine.includes(remoteText))note.value=mine+(mine?'\n\n':'')+'[다른 탭 기록]\n'+remoteText;
    if(b.dataset.conflict==='remote'){backup(mine);note.value=remoteText;}
    lastNote=storedNote();
    saveNote();
    $('#noteConflict').hidden=true;
    if(note.value.length>2000)message('합친 메모가 2000자를 넘었어요. 다시 열면 앞의 2000자만 보여요. 원래 내용은 보관 메모에 있어요.');
    note.focus();
  });
  showBackups();
  activeRecipe={id:r.id,onRemote(key){
    if(key===null||key===prepKey(r.id)||key==='recipe.'+r.id){
      const next=readRecipeState(loadRecord(r.id),scales,r.ingredients.length);
      if(next.scale!==state.scale||next.checked.join()!==state.checked.join()){
        state.scale=next.scale;state.checked=next.checked;
        checks.forEach((box,i)=>box.checked=state.checked.includes(i));
        scale();progress();
      }
    }
    if(key===null||key===noteKey(r.id)||key==='recipe.'+r.id){
      const text=storedNote();
      if(text===note.value){lastNote=text;return;}
      // 이 탭에서 지금 메모를 쓰고 있으면 덮어쓰지 않고 다른 탭 내용을 보관한 뒤 선택하게 한다.
      if(editedHere&&document.hasFocus()&&document.activeElement===note){conflict(text);lastNote=text;return;}
      if(note.value&&note.value!==text&&!text.includes(note.value))backup(note.value);
      note.value=text;state.note=text;lastNote=text;
      message('다른 탭에서 바뀐 메모를 불러왔어요.');
    }
    if(key===null||key===backupKey(r.id))showBackups();
  }};
  all('[data-step]').forEach(b=>b.onclick=()=>startTimer(r,+b.dataset.step));
  all('[data-section]').forEach(b=>b.onclick=()=>{
    const target=document.getElementById(b.dataset.section);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  });
  scale();progress();
}

const storedTimer=read('timer',null);
let timer=storedTimer && Number.isInteger(storedTimer.index) &&
  findRecipe(storedTimer.id)?.steps[storedTimer.index]?.minutes>0 &&
  Number.isFinite(storedTimer.remaining) && storedTimer.remaining>=0 &&
  Number.isFinite(storedTimer.end) && storedTimer.end>=0 ? storedTimer : null;
let audio;
function ring(){
  if(!audio || audio.state!=='running')return;
  for(const delay of [0,.38,.76]){
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.connect(gain).connect(audio.destination);
    const t=audio.currentTime+delay;
    osc.frequency.value=760;
    gain.gain.setValueAtTime(.13,t);
    gain.gain.exponentialRampToValueAtTime(.001,t+.32);
    osc.start(t);osc.stop(t+.33);
  }
}
function enableSound(){
  try{
    audio??=new AudioContext();
    audio.resume().catch(()=>{});
  }catch{}
}
function startTimer(r,index){
  updateTimer();
  if(timer&&timer.remaining>0&&!confirm('현재 타이머를 끝내고 새 타이머를 시작할까요?'))return;
  enableSound();
  const remaining=Math.round(r.steps[index].minutes*60000);
  timer={id:r.id,index,remaining,end:Date.now()+remaining};
  write('timer',timer);
  updateTimer();
  message('브라우저 알림은 소리가 나지 않을 수 있어요. 기기 타이머도 함께 설정하세요.');
}
function updateTimer(){
  const box=$('#timer');
  box.hidden=!timer;
  if(!timer)return;
  const r=findRecipe(timer.id);
  if(!r){timer=null;box.hidden=true;return;}
  if(timer.end){
    timer.remaining=Math.max(0,timer.end-Date.now());
    if(timer.remaining===0){
      timer.end=0;
      write('timer',timer);
      ring();
      message('타이머가 끝났어요. 구움 상태를 확인하세요.');
    }
  }
  const left=Math.ceil(timer.remaining/1000);
  const label=r.title+' · '+(timer.index+1)+'단계';
  const display=left?`${Math.floor(left/60).toString().padStart(2,'0')}:${(left%60).toString().padStart(2,'0')}`:'시간 종료';
  const status=timer.end?'pause':'play';
  if(box.dataset.status!==status){
    box.dataset.status=status;
    $('#pause').innerHTML=icon(status);
    $('#pause').setAttribute('aria-label',timer.end?'타이머 일시정지':'타이머 계속');
  }
  $('#pause').hidden=!left;
  if($('#timerDetail span').textContent!==label)$('#timerDetail span').textContent=label;
  if($('#timerDetail strong').textContent!==display)$('#timerDetail strong').textContent=display;
  box.classList.toggle('done',!left);
}
$('#pause').onclick=()=>{
  updateTimer();
  if(!timer?.remaining)return;
  if(!timer.end)enableSound();
  timer.end=timer.end?0:Date.now()+timer.remaining;
  write('timer',timer);
  updateTimer();
};
$('#stop').onclick=()=>{
  if(timer?.remaining&&!confirm('타이머를 종료할까요?'))return;
  timer=null;
  write('timer',null);
  updateTimer();
};
$('#timerDetail').onclick=()=>{
  if(!timer)return;
  enableSound();
  showRecipe(findRecipe(timer.id));
  $('#step'+timer.index)?.scrollIntoView({block:'center'});
};
updateTimer();
setInterval(()=>{if(timer?.end)updateTimer();},300);
