const {chromium}=require('playwright');
const U=process.argv[2]||'http://127.0.0.1:8080/';
const res=[];const ok=(n,c,d='')=>{res.push((c?'PASS':'FAIL')+' '+n+(d?' | '+d:''));};
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 const errs=[];
 // 1. 기존 V3 기록 불러오기
 let ctx=await b.newContext(); let A=await ctx.newPage(); A.on('pageerror',e=>errs.push(e.message));
 await A.goto(U); await A.evaluate(()=>{localStorage.clear();localStorage.setItem('oven1.saved',JSON.stringify(['choc-chip','brownie']));localStorage.setItem('oven1.recipe.choc-chip',JSON.stringify({scale:1,checked:[0,2],note:'V3 메모: 180도 9분'}));});
 await A.reload();
 ok('V3 즐겨찾기 2개 표시',(await A.textContent('#savedCount'))==='2');
 await A.click('#cards [data-open="choc-chip"]');
 ok('V3 메모 불러옴',(await A.inputValue('#note'))==='V3 메모: 180도 9분');
 const ch=await A.$$eval('#checklist input',l=>l.map(x=>x.checked));
 ok('V3 체크 불러옴',ch[0]&&!ch[1]&&ch[2],JSON.stringify(ch.slice(0,3)));
 const keys0=await A.evaluate(()=>Object.keys(localStorage).sort().join(','));
 ok('옛 키 보존',keys0.includes('oven1.saved')&&keys0.includes('oven1.recipe.choc-chip'),keys0);
 await A.fill('#note','V4에서 고친 메모');
 await A.reload();await A.click('#cards [data-open="choc-chip"]');
 ok('새 키 우선 + 새로고침 유지',(await A.inputValue('#note'))==='V4에서 고친 메모');
 await ctx.close();
 // 2. 리뷰 재현 1: 두 탭 즐겨찾기
 ctx=await b.newContext(); A=await ctx.newPage(); A.on('pageerror',e=>errs.push(e.message));
 await A.goto(U); await A.evaluate(()=>localStorage.clear()); await A.reload();
 const B=await ctx.newPage(); B.on('pageerror',e=>errs.push(e.message)); await B.goto(U);
 await A.click('#cards [data-save="choc-chip"]');
 await B.click('#cards [data-save="blueberry-muffin"]');
 await A.waitForTimeout(300);
 ok('A탭 개수 2',(await A.textContent('#savedCount'))==='2');
 ok('B탭 개수 2',(await B.textContent('#savedCount'))==='2');
 ok('A탭 머핀 하트 켜짐',(await A.getAttribute('#cards [data-save="blueberry-muffin"]','aria-pressed'))==='true');
 await A.reload(); ok('새로고침 후 2개',(await A.textContent('#savedCount'))==='2');
 await B.click('#cards [data-save="choc-chip"]'); await A.waitForTimeout(300);
 ok('B에서 해제 → A 반영',(await A.textContent('#savedCount'))==='1');
 // 저장 목록 화면에서 동기화
 await A.click('#favorites'); await B.click('#cards [data-save="brownie"]'); await A.waitForTimeout(300);
 const favIds=await A.$$eval('#cards [data-open]',l=>l.map(x=>x.dataset.open));
 ok('저장 목록 화면 실시간 갱신',favIds.includes('brownie')&&favIds.includes('blueberry-muffin')&&favIds.length===2,favIds.join());
 await A.click('#browse');
 // 3. 리뷰 재현 2: 메모 + 체크
 await A.click('#cards [data-open="choc-chip"]'); await B.click('#cards [data-open="choc-chip"]');
 await A.fill('#note','A탭 메모');
 await B.waitForTimeout(200);
 await B.locator('#checklist input').first().check();
 await A.waitForTimeout(300);
 const st=await A.evaluate(()=>({n:JSON.parse(localStorage.getItem('oven1.note.choc-chip')),p:JSON.parse(localStorage.getItem('oven1.prep.choc-chip'))}));
 ok('저장소에 메모·체크 모두',st.n==='A탭 메모'&&st.p.checked.join()==='0',JSON.stringify(st));
 ok('B탭 화면에 A 메모 반영',(await B.inputValue('#note'))==='A탭 메모');
 ok('A탭 화면에 B 체크 반영',await A.locator('#checklist input').first().isChecked());
 // 분량 변경 동기화
 B.once('dialog',d=>d.accept()); await B.click('[data-scale="2"]');
 await A.waitForTimeout(300);
 ok('분량+체크 묶음 동기화',(await A.getAttribute('[data-scale="2"]','aria-pressed'))==='true'&&!(await A.locator('#checklist input').first().isChecked()));
 // 4. 동시 편집 충돌
 await A.bringToFront(); await A.focus('#note'); await A.type('#note',' 추가');
 await B.evaluate(()=>{const t=document.querySelector('#note');t.value='B탭이 쓴 다른 메모';t.dispatchEvent(new Event('input'));});
 await A.waitForTimeout(300);
 const vis=await A.isVisible('#noteConflict');
 ok('충돌 안내 표시',vis);
 ok('A 입력 유지',(await A.inputValue('#note'))==='A탭 메모 추가');
 const bk=await A.evaluate(()=>JSON.parse(localStorage.getItem('oven1.noteBackup.choc-chip')||'[]').map(x=>x.text));
 ok('B 내용 보관',bk.includes('B탭이 쓴 다른 메모'),JSON.stringify(bk));
 await A.locator('#noteConflict').scrollIntoViewIfNeeded();await A.screenshot({path:'./box.png'});if(vis){await A.click('[data-conflict="merge"]');}
 const merged=await A.inputValue('#note');
 ok('합치기',merged.includes('A탭 메모 추가')&&merged.includes('B탭이 쓴 다른 메모'),JSON.stringify(merged));
 await B.waitForTimeout(300);
 ok('합친 결과 B 반영',(await B.inputValue('#note'))===merged);
 await A.screenshot({path:'./conflict.png',fullPage:false});
 ok('JS 오류 없음',!errs.length,errs.join(' / '));
 console.log(res.join('\n'));await b.close();
})().catch(e=>{console.log(res.join('\n'));console.error(e);process.exit(1)});
