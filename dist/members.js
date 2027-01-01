'use strict';
// 회원 레시피: 보기는 누구나, 올리기·고치기·지우기는 로그인한 사람이 자기 글만(Supabase Auth + DB + Storage).
// 연결값은 reviews-config.js(window.OVEN_REVIEWS: url + publishable 키)를 같이 써요.
(() => {
  const cfg = window.OVEN_REVIEWS || {};
  const base = String(cfg.url || '').replace(/\/+$/, '');
  const ready = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) && !!cfg.key;
  const BUCKET = 'recipe-photos';
  const MAX_PHOTOS = 5, MAX_BYTES = 2 * 1024 * 1024, MAX_INPUT = 20 * 1024 * 1024, MAX_SIDE = 1600;
  const PAGE = 12;
  const CATS = {bread: '빵', cookies: '쿠키', muffins: '머핀', cakes: '케이크·브라우니', toast: '토스트·러스크', etc: '기타'};
  const DEVICES = ['에어프라이어'];
  const REPORTS = {spam: '광고·도배', copy: '남의 글·사진을 베낌', rude: '욕설·불쾌한 내용', private: '개인정보가 보여요', unsafe: '위험한 방법', etc: '기타'};
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const say = t => (window.message || alert)(t);
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const photoUrl = p => /^[0-9a-f-]{36}\/[a-z0-9-]{8,60}\.(webp|jpg)$/.test(p) ? `${base}/storage/v1/object/public/${BUCKET}/${p}` : '';
  const lines = t => String(t || '').split('\n').map(s => s.replace(/^\s*(?:[-*•·]|\d+[.)])\s*/, '').trim()).filter(Boolean);
  const dateText = iso => new Date(iso).toLocaleDateString('ko-KR', {year: 'numeric', month: 'long', day: 'numeric'});
  const SHARE = 'member-';
  // 소셜 로그인: 설정값이 맞는 곳만, http(s)에서만 보여요
  const SOCIAL = location.protocol === 'http:' || location.protocol === 'https:'
    ? [['kakao', '카카오톡으로'], ['naver', '네이버로'], ['google', '구글로']].filter(([key]) => typeof cfg.social?.[key] === 'string' && /^(custom:)?[a-z0-9:-]{2,50}$/.test(cfg.social[key]))
    : [];
  const errText = e => {
    const m = String(e?.message || e?.code || e || '');
    const map = [
      [/too_fast/, '조금 전에 레시피를 올렸어요. 1분 뒤에 다시 올려 주세요.'],
      [/daily_limit/, '오늘은 많이 올렸어요. 내일 다시 해 주세요.'],
      [/site_busy/, '지금 글이 너무 많이 올라오고 있어요. 잠시 뒤에 다시 해 주세요.'],
      [/bad_photo/, '사진 정보가 맞지 않아요. 사진을 다시 골라 주세요.'],
      [/own_recipe/, '내 글은 신고할 수 없어요.'],
      [/login_required|JWT|not authenticated/i, '로그인이 풀렸어요. 다시 로그인해 주세요.'],
      [/Invalid login credentials/i, '이메일이나 비밀번호가 맞지 않아요.'],
      [/Email not confirmed/i, '이메일 인증이 아직 안 됐어요. 메일함에서 인증 링크를 눌러 주세요.'],
      [/already registered|already been registered|user_already_exists/i, '이미 가입한 이메일이에요. 로그인해 주세요.'],
      [/Password should|weak_password/i, '비밀번호가 너무 쉬워요. 8자 이상으로 숫자와 글자를 섞어 주세요.'],
      [/rate limit|too many|429/i, '시도가 너무 많아요. 잠시 뒤에 다시 해 주세요.'],
      [/signup.*disabled|Signups not allowed/i, '지금은 회원가입을 잠시 막아 두었어요.'],
      [/provider is not enabled|Unsupported provider|custom_provider_not_found/i, '이 로그인 방법은 아직 준비하고 있어요. 다른 방법으로 해 주세요.'],
      [/invalid.*email|email_address_invalid/i, '이메일 주소를 다시 확인해 주세요.'],
      [/exceeded|maximum allowed size|Payload too large|413/i, '사진이 너무 커요. 다른 사진을 골라 주세요.'],
      [/row-level security|violates|policy/i, '사진을 더 올릴 수 없어요. 한 사람당 사진은 100장까지예요.'],
      [/Failed to fetch|NetworkError|Load failed/i, '인터넷 연결을 확인해 주세요.']
    ];
    for (const [re, text] of map) if (re.test(m)) return text;
    return '잘 안 됐어요. 잠시 뒤에 다시 해 주세요.';
  };

  // ---- Supabase 도구는 필요할 때만 불러와요(첫 화면을 가볍게) ----
  let clientPromise = null;
  function client() {
    if (!ready) return Promise.reject(new Error('not_ready'));
    if (!clientPromise) clientPromise = new Promise((resolve, reject) => {
      const go = () => {
        try {
          const sb = window.supabase.createClient(base, cfg.key, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'oven-spoon.member-auth'}});
          sb.auth.onAuthStateChange((_event, session) => { user = session?.user || null; renderAccount(); });
          resolve(sb);
        } catch (e) { reject(e); }
      };
      if (window.supabase?.createClient) return go();
      const s = document.createElement('script');
      s.src = 'vendor/supabase.js?v=2.120.1';
      s.onload = go;
      s.onerror = () => { clientPromise = null; reject(new Error('Failed to fetch')); };
      document.head.append(s);
    });
    return clientPromise;
  }
  let user = null;
  // 소셜 계정은 제공자 프로필(실제 이름 등)을 쓰지 않고 우리가 받은 닉네임만 보여요
  const isSocial = u => !!u?.app_metadata?.provider && u.app_metadata.provider !== 'email';
  const nick = () => {
    const m = user?.user_metadata;
    const own = String(m?.oven_nickname || '').trim();
    if (own) return own;
    if (!isSocial(user)) return String(m?.nickname || '').trim() || '이름 없는 제빵사';
    return '이름 없는 제빵사';
  };
  const needsProfile = u => isSocial(u) && !String(u?.user_metadata?.oven_nickname || '').trim();
  const LAST_KEY = 'oven-spoon.last-login';
  const LAST_NAMES = {kakao: '카카오톡', naver: '네이버', google: '구글', email: '이메일'};
  const providerKey = u => String(u?.app_metadata?.provider || '').replace(/^custom:/, '') || 'email';
  function saveLast(key, at) {
    try {
      if (!Object.hasOwn(LAST_NAMES, key)) return;
      localStorage.setItem(LAST_KEY, JSON.stringify({p: key, at: at || new Date().toISOString()}));
    } catch {}
  }
  function readLast() {
    try {
      const v = JSON.parse(localStorage.getItem(LAST_KEY) || 'null');
      if (!v || !Object.hasOwn(LAST_NAMES, v.p)) return null;
      return {p: v.p, at: v.at};
    } catch { return null; }
  }
  function clearLast() { try { localStorage.removeItem(LAST_KEY); } catch {} }
  async function currentUser() {
    const sb = await client();
    const {data} = await sb.auth.getSession();
    user = data.session?.user || null;
    return user;
  }

  // ---- 첫 화면 '회원 레시피' 칸 ----
  const section = $('#members');
  if (!section) return;
  const grid = $('#memberCards'), more = $('#moreMembers'), countEl = $('#memberCount');
  let rows = [], limit = PAGE, onlyMine = false, loaded = false, loading = null, loadFailed = false, onlineRetry = false;

  function renderAccount() {
    const hb = $('#headerAccount');
    if (hb) {
      hb.hidden = !ready;
      if (ready) {
        // 로그인하면 닉네임을 보여요. 닉네임이 아직 없으면 할 일을 알려요
        const m = user?.user_metadata, named = user && !needsProfile(user) && (m?.oven_nickname || m?.nickname);
        hb.textContent = !user ? '로그인' : named ? `${nick()}님` : needsProfile(user) ? '가입 마치기' : '내 계정';
        if (named) { hb.title = `${nick()}님의 내 계정`; hb.setAttribute('aria-label', hb.title); }
        else { hb.removeAttribute('title'); hb.removeAttribute('aria-label'); }
        hb.dataset.m = user ? 'account' : 'login';
      }
    }
    const box = $('#memberAccount');
    if (!box) return;
    if (!ready) { box.innerHTML = ''; return; }
    if (!user) {
      box.innerHTML = `<button type="button" class="text-button" data-m="login">로그인 · 회원가입</button>`;
      return;
    }
    if (needsProfile(user)) {
      box.innerHTML = `<span>닉네임을 정하면 가입이 끝나요</span>
         <button type="button" class="text-button" data-m="profile">가입 마치기</button>
         <button type="button" class="text-button" data-m="logout">로그아웃</button>`;
      return;
    }
    box.innerHTML = `<span><b>${esc(nick())}</b>님으로 로그인했어요</span>
         <button type="button" class="text-button" data-m="mine" aria-pressed="${onlyMine}">내 레시피만</button>
         <button type="button" class="text-button" data-m="account">내 계정</button>
         <button type="button" class="text-button" data-m="logout">로그아웃</button>`;
  }

  const card = r => {
    const cover = photoUrl(r.photos?.[0]);
    return `<article class="card m-card">
      <div class="card-cover">${cover ? `<img src="${esc(cover)}" alt="" loading="lazy" decoding="async">` : `<div class="m-nophoto" aria-hidden="true">사진 없음</div>`}
        ${r.hidden ? '<span class="photo-tag m-hidden-tag">숨겨진 글(나만 보여요)</span>' : ''}</div>
      <div class="card-copy">
        <p class="card-category">${esc(CATS[r.category] || '기타')}${r.device ? ` <span aria-hidden="true">·</span> ${esc(r.device)}` : ''}</p>
        <h3><button type="button" data-mopen="${esc(r.id)}">${esc(r.title)}</button></h3>
        <p class="card-description">${esc(r.summary || r.ingredients.slice(0, 4).join(', '))}</p>
        <div class="card-stats"><span>${esc(r.author_name)}</span><span>${esc(dateText(r.created_at))}</span></div>
      </div></article>`;
  };

  function renderList() {
    const items = onlyMine && user ? rows.filter(r => r.user_id === user.id) : rows;
    countEl.textContent = loaded ? items.length + (rows.length >= 300 && !onlyMine ? '+' : '') : '';
    more.hidden = items.length <= limit;
    if (!loaded) return;
    grid.innerHTML = items.length ? items.slice(0, limit).map(card).join('')
      : `<div class="empty m-empty"><h3>${onlyMine ? '아직 내가 올린 레시피가 없어요' : '아직 올라온 레시피가 없어요'}</h3>
         <p>내가 만든 빵·과자 레시피를 사진과 함께 처음으로 올려 보세요.</p>
         <button type="button" class="pill" data-m="write">내 레시피 올리기</button></div>`;
  }

  async function load() {
    if (!ready) {
      grid.innerHTML = '<p class="rv-off">회원 레시피 기능을 준비하고 있어요.</p>';
      return;
    }
    if (loading) return loading;
    grid.innerHTML = '<p class="rv-off">회원 레시피를 불러오는 중이에요…</p>';
    loading = (async () => {
      try {
        const sb = await client();
        await currentUser();
        const {data, error} = await sb.from('member_recipes')
          .select('id,user_id,author_name,title,category,device,minutes,temp,summary,ingredients,steps,photos,hidden,created_at,updated_at')
          .order('created_at', {ascending: false}).limit(300);
        if (error) throw error;
        rows = data || []; loaded = true; loadFailed = false; renderAccount(); renderList();
      } catch (e) {
        loadFailed = true;
        grid.innerHTML = `<p class="rv-off">회원 레시피를 불러오지 못했어요. ${esc(errText(e))}</p>`;
      } finally {
        loading = null;
        const retry = loadFailed && onlineRetry;
        onlineRetry = false;
        if (retry) load();
      }
    })();
    return loading;
  }

  // 다시 연결되면 실패했거나 진행 중이던 요청이 끝난 뒤 한 번만 다시 불러와요
  window.addEventListener('online', () => {
    if (loading) { onlineRetry = true; return; }
    if (loadFailed) load();
  });
  // 뒤로 가기로 돌아오면(bfcache) 소셜 버튼을 다시 살려요(한 번만 등록)
  window.addEventListener('pageshow', () => document.querySelectorAll('.m-soc').forEach(b => { b.disabled = false; }));

  // 화면 가까이 오면 불러와요
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, {rootMargin: '600px'});
    io.observe(section);
  } else load();
  renderAccount();
  // 저장된 로그인 세션이 있을 때만 먼저 확인해요(없으면 supabase.js를 미리 받지 않아요)
  let hasSavedAuth = false;
  try { hasSavedAuth = !!localStorage.getItem('oven-spoon.member-auth'); } catch {}
  if (hasSavedAuth) currentUser().then(renderAccount).catch(() => {});

  // ---- 큰 창(#panel)을 같이 써요 ----
  const open = (label, html) => { window.show(label, html); return $('#content'); };

  // 소셜 로그인 버튼(아이콘은 장식이라 aria-hidden)
  const SOC_ICON = {
    kakao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M12 3C6.9 3 3 6.1 3 10c0 2.4 1.6 4.5 4 5.8-.2.7-.6 1.9-.7 2.2-.1.3.1.3.3.2.2-.1 2.4-1.6 3.4-2.3.6.1 1.3.1 2 .1 5.1 0 9-3.1 9-7s-3.9-7-9-7z"/></svg>',
    naver: '<svg viewBox="4 5 16 14" aria-hidden="true"><path fill="#fff" d="M6 7h4.4l5.2 7.4V7H20v10h-4.4l-5.2-7.4V17H6z"/></svg>',
    google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285f4" d="M45.1 24.5c0-1.6-.1-2.8-.4-4.1H24v7.8h12c-.2 2-1.5 5-4.4 7l6.7 5.2c4-3.7 6.8-9.1 6.8-15.9z"/><path fill="#34a853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-6.7-5.2c-1.9 1.3-4.5 2.2-7.8 2.2-6 0-11-3.9-12.8-9.2l-7 5.4C7.9 41.1 15.4 46 24 46z"/><path fill="#fbbc05" d="M11.2 28.5c-.5-1.4-.8-2.9-.8-4.5s.3-3.1.8-4.5l-7-5.4C2.7 17 2 20.4 2 24s.7 7 2.2 9.9z"/><path fill="#ea4335" d="M24 10.7c4.2 0 7.1 1.8 8.7 3.4l6.4-6.2C35 4.2 29.9 2 24 2 15.4 2 7.9 6.9 4.2 14.1l7 5.4C13 14.6 18 10.7 24 10.7z"/></svg>'
  };
  const socialHtml = lastKey => SOCIAL.length ? `<div class="m-social">
      ${SOCIAL.map(([key, name]) => `<button type="button" class="m-soc m-soc-${key}" data-social="${key}">${SOC_ICON[key]}<span>${name} 시작하기</span>${key === lastKey ? '<small class="m-last-tag">지난번 로그인</small>' : ''}</button>`).join('')}
      <p class="m-hint">처음이면 회원가입, 이미 가입했으면 로그인이 돼요. 레시피 검색과 보기는 가입 없이도 할 수 있어요.</p>
    </div>
    <p class="m-or"><span>또는 이메일로</span></p>` : '';

  // 사진 지우기: 실패하면 한 번 더 해 보고, 그래도 안 되면 false
  async function removePhotos(sb, paths) {
    for (let i = 0; i < 2; i++) {
      try { const {error} = await sb.storage.from(BUCKET).remove(paths); if (!error) return true; } catch {}
    }
    return false;
  }

  // 로그인 · 회원가입
  function authView(mode = 'login', after, write = false) {
    const rec = mode === 'login' ? readLast() : null;
    const last = rec && (rec.p === 'email' || SOCIAL.some(([key]) => key === rec.p)) ? rec : null;
    let lastLine = '', emailTag = '';
    if (last) {
      const d = new Date(last.at);
      const date = last.at && !Number.isNaN(d.getTime()) ? ` <small>(${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일)</small>` : '';
      lastLine = `\n      <p class="m-last">지난번에는 <b>${LAST_NAMES[last.p]}</b>${last.p === 'kakao' ? '으로' : '로'} 로그인했어요.${date}</p>`;
      if (last.p === 'email') emailTag = '<small class="m-last-tag">지난번 로그인</small>';
    }
    const c = open('회원', `
      <h2 id="panelTitle">${mode === 'signup' ? '회원가입' : '로그인'}</h2>
      <div class="m-tabs" role="group" aria-label="로그인 또는 회원가입">
        <button type="button" data-tab="login" aria-pressed="${mode === 'login'}">로그인</button>
        <button type="button" data-tab="signup" aria-pressed="${mode === 'signup'}">회원가입</button>
      </div>${lastLine}
      ${socialHtml(last?.p)}
      <form class="m-form" id="mAuth" novalidate>
        ${mode === 'signup' ? `<label><span>닉네임 <small>(레시피에 보이는 이름, 20자까지)</small></span><input name="nickname" maxlength="20" required autocomplete="nickname" placeholder="예: 빵굽는곰"></label>` : ''}
        <label><span>이메일${emailTag}</span><input name="email" type="email" required autocomplete="email" inputmode="email" placeholder="name@example.com"></label>
        <label><span>비밀번호 ${mode === 'signup' ? '<small>(8자 이상, 숫자와 글자를 섞어 주세요)</small>' : ''}</span><input name="password" type="password" required minlength="8" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}"></label>
        ${mode === 'signup' ? `<label><span>비밀번호 한 번 더</span><input name="password2" type="password" required minlength="8" autocomplete="new-password"></label>
        <label class="m-check"><input type="checkbox" name="agree" required><span>이메일은 로그인에만 쓰고 다른 사람에게 보이지 않아요. 닉네임과 내가 올린 레시피·사진은 누구나 볼 수 있어요. 이 내용과 <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>에 동의해요.</span></label>
        <label class="m-check"><input type="checkbox" name="age" required><span>만 14세 이상이에요.</span></label>` : ''}
        <button type="submit" class="m-primary">${mode === 'signup' ? '가입하기' : '로그인'}</button>
        <p class="m-hint">${mode === 'signup' ? '가입하면 바로 레시피를 올릴 수 있어요. 언제든 ‘내 계정’에서 탈퇴할 수 있어요.' : '레시피 보기는 가입 없이 누구나 할 수 있어요. 올리려면 로그인해 주세요.'}</p>
      </form>`);
    c.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => authView(b.dataset.tab, after, write));
    const socBtns = [...c.querySelectorAll('.m-soc')];
    c.querySelectorAll('[data-social]').forEach(b => b.onclick = async () => {
      const provider = cfg.social?.[b.dataset.social];
      if (!provider) return;
      socBtns.forEach(x => x.disabled = true);
      try {
        const hash = new RegExp('^#' + SHARE + '[0-9a-f-]{36}$').test(location.hash) ? location.hash : '';
        try { sessionStorage.setItem('oven-spoon.social-after', JSON.stringify({hash, write: !!write, provider: b.dataset.social})); } catch {}
        const sb = await client();
        const {error} = await sb.auth.signInWithOAuth({provider, options: {redirectTo: location.origin + location.pathname}});
        if (error) throw error;
      } catch (err) {
        try { sessionStorage.removeItem('oven-spoon.social-after'); } catch {}
        say(errText(err));
        socBtns.forEach(x => x.disabled = false);
      }
    });
    const f = c.querySelector('#mAuth');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = f.email.value.trim(), password = f.password.value;
      if (mode === 'signup') {
        const nickname = f.nickname.value.trim();
        if (!nickname) { f.nickname.focus(); return say('닉네임을 써 주세요.'); }
        if (!/^\S+@\S+\.\S+$/.test(email)) { f.email.focus(); return say('이메일 주소를 다시 확인해 주세요.'); }
        if (password.length < 8 || !/\d/.test(password) || !/\D/.test(password)) { f.password.focus(); return say('비밀번호는 8자 이상, 숫자와 글자를 섞어 주세요.'); }
        if (password !== f.password2.value) { f.password2.focus(); return say('비밀번호 두 개가 서로 달라요.'); }
        if (!f.agree.checked) return say('안내 내용에 동의해 주세요.');
        if (!f.age.checked) return say('만 14세 이상만 가입할 수 있어요. 나이 칸을 확인해 주세요.');
      } else if (!email || !password) return say('이메일과 비밀번호를 써 주세요.');
      const btn = f.querySelector('[type=submit]'); btn.disabled = true;
      try {
        const sb = await client();
        if (mode === 'signup') {
          const signupNick = f.nickname.value.trim();
          const {data, error} = await sb.auth.signUp({email, password, options: {data: {oven_nickname: signupNick, nickname: signupNick, oven_agreed_at: new Date().toISOString(), oven_age14: true}, emailRedirectTo: location.origin + location.pathname}});
          if (error) throw error;
          if (!data.session) {
            if (data.user && !data.user.identities?.length) throw new Error('already registered');
            open('회원', `<h2 id="panelTitle">메일함을 확인해 주세요</h2><p>${esc(email)}로 인증 메일을 보냈어요. 메일의 링크를 누르면 가입이 끝나요. 그다음 여기서 로그인해 주세요.</p>`);
            return;
          }
          saveLast('email');
          user = data.session.user;
          say(`${nick()}님, 가입을 환영해요!`);
        } else {
          const {data, error} = await sb.auth.signInWithPassword({email, password});
          if (error) throw error;
          saveLast('email');
          user = data.user;
          say(`${nick()}님, 반가워요!`);
        }
        renderAccount(); await reload();
        if (after) after(); else $('#panel').close();
      } catch (err) { say(errText(err)); }
      finally { btn.disabled = false; }
    });
    if (!SOCIAL.length) f.querySelector('input')?.focus(); // 소셜 버튼이 있으면 키보드가 가리지 않게
  }

  async function needLogin(after, write) {
    try {
      if (await currentUser()) {
        if (needsProfile(user)) { profileView(after); return false; }
        return true;
      }
    } catch (e) { say(errText(e)); return false; }
    say('레시피를 올리려면 먼저 로그인해 주세요.');
    authView('login', after, write);
    return false;
  }

  async function reload() { loaded = false; await load(); }

  // ---- 사진 줄이기: 긴 쪽 1600px, WebP(안 되면 JPG), 2MB 아래로 ----
  async function shrink(file) {
    if (!/^image\//.test(file.type)) throw new Error('사진 파일만 올릴 수 있어요.');
    if (file.size > MAX_INPUT) throw new Error('사진 한 장은 20MB까지 고를 수 있어요.');
    let bmp;
    try { bmp = await createImageBitmap(file, {imageOrientation: 'from-image'}); }
    catch {
      bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('이 사진은 열 수 없어요. JPG나 PNG로 골라 주세요.')); i.src = URL.createObjectURL(file); });
    }
    let side = MAX_SIDE;
    for (let tries = 0; tries < 6; tries++) {
      const w0 = bmp.width, h0 = bmp.height, k = Math.min(1, side / Math.max(w0, h0));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w0 * k)); cv.height = Math.max(1, Math.round(h0 * k));
      const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bmp, 0, 0, cv.width, cv.height);
      const q = tries < 2 ? 0.82 : 0.72;
      let blob = await new Promise(r => cv.toBlob(r, 'image/webp', q));
      if (!blob || blob.type !== 'image/webp') blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', q + 0.04));
      if (blob && blob.size <= MAX_BYTES) return {blob, ext: blob.type === 'image/webp' ? 'webp' : 'jpg'};
      side = Math.round(side * 0.8);
    }
    throw new Error('사진을 2MB 아래로 줄이지 못했어요. 다른 사진을 골라 주세요.');
  }

  // ---- 올리기 · 고치기 ----
  async function editor(recipe) {
    if (!(await needLogin(() => editor(recipe), !recipe))) return;
    const r = recipe || {title: '', category: '', device: '', minutes: '', temp: '', summary: '', ingredients: [], steps: [], photos: []};
    const keep = [...(r.photos || [])];          // 그대로 둘 예전 사진(경로)
    const fresh = [];                             // 새로 고른 사진 {blob, ext, url}
    const c = open(recipe ? '레시피 고치기' : '내 레시피 올리기', `
      <h2 id="panelTitle">${recipe ? '레시피 고치기' : '내 레시피 올리기'}</h2>
      <p class="m-hint">글쓴이: <b>${esc(nick())}</b> · 내가 직접 만든 레시피와 직접 찍은 사진만 올려 주세요.</p>
      <form class="m-form" id="mEdit" novalidate>
        <label><span>레시피 이름 <small>(2~60자)</small></span><input name="title" maxlength="60" required value="${esc(r.title)}" placeholder="예: 에어프라이어 우유 식빵"></label>
        <div class="m-row">
          <label><span>분류</span><select name="category" required><option value="">골라 주세요</option>${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${r.category === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <label><span>굽는 기기 <small>(선택)</small></span><select name="device"><option value="">고르지 않음</option>${[...DEVICES, ...(r.device === '오븐' || r.device === '둘 다' ? [r.device] : [])].map(d => `<option ${r.device === d ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
          <label><span>전체 시간(분) <small>(선택)</small></span><input name="minutes" type="number" min="1" max="1440" inputmode="numeric" value="${esc(r.minutes ?? '')}" placeholder="예: 40"></label>
          <label><span>온도 <small>(선택)</small></span><input name="temp" maxlength="30" value="${esc(r.temp)}" placeholder="예: 160℃ 15분"></label>
        </div>
        <label><span>한 줄 소개 <small>(선택, 300자까지)</small></span><textarea name="summary" maxlength="300" rows="2" placeholder="어떤 맛인지, 어떤 점이 쉬운지 알려 주세요.">${esc(r.summary)}</textarea></label>
        <label><span>재료 <small>(한 줄에 하나씩, 40개까지)</small></span><textarea name="ingredients" rows="6" required placeholder="강력분 250g&#10;우유 170ml&#10;설탕 20g">${esc(r.ingredients.join('\n'))}</textarea></label>
        <label><span>만드는 순서 <small>(한 줄에 한 단계씩, 30단계까지)</small></span><textarea name="steps" rows="8" required placeholder="볼에 가루 재료를 넣고 섞어요.&#10;우유를 넣고 한 덩어리가 될 때까지 반죽해요.">${esc(r.steps.join('\n'))}</textarea></label>
        <fieldset class="m-photos"><legend>사진 <small>(5장까지, 첫 사진이 대표 사진이에요)</small></legend>
          <ul id="mThumbs" class="m-thumbs"></ul>
          <label class="m-add"><input type="file" id="mFile" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple><span>+ 사진 고르기</span></label>
          <p class="m-hint">큰 사진은 자동으로 줄여서 올려요(긴 쪽 1600px, 한 장 2MB 아래). 얼굴·집 주소·이름표가 보이지 않게 해 주세요.</p>
        </fieldset>
        <label class="m-check"><input type="checkbox" name="own" required ${recipe ? 'checked' : ''}><span>내가 만든 레시피이고, 사진도 내가 찍었어요. 다른 사이트의 글이나 사진을 베끼지 않았어요.</span></label>
        <div class="m-actions"><button type="button" class="pill" data-cancel>취소</button><button type="submit" class="m-primary">${recipe ? '고친 내용 저장' : '레시피 올리기'}</button></div>
      </form>`);
    const f = c.querySelector('#mEdit'), thumbs = c.querySelector('#mThumbs'), file = c.querySelector('#mFile');
    const total = () => keep.length + fresh.length;
    const drawThumbs = () => {
      thumbs.innerHTML = [...keep.map((p, i) => ({src: photoUrl(p), kind: 'keep', i})), ...fresh.map((p, i) => ({src: p.url, kind: 'fresh', i}))]
        .map((t, n) => `<li><img src="${esc(t.src)}" alt="사진 ${n + 1}">${n === 0 ? '<span>대표</span>' : ''}<button type="button" data-rm="${t.kind}:${t.i}" aria-label="사진 ${n + 1} 빼기">×</button></li>`).join('');
      file.closest('.m-add').hidden = total() >= MAX_PHOTOS;
    };
    drawThumbs();
    thumbs.onclick = e => {
      const b = e.target.closest('[data-rm]'); if (!b) return;
      const [kind, i] = b.dataset.rm.split(':');
      if (kind === 'keep') keep.splice(+i, 1); else URL.revokeObjectURL(fresh.splice(+i, 1)[0].url);
      drawThumbs();
    };
    file.onchange = async () => {
      const picked = [...file.files]; file.value = '';
      if (total() + picked.length > MAX_PHOTOS) say(`사진은 ${MAX_PHOTOS}장까지예요. 앞의 ${Math.max(0, MAX_PHOTOS - total())}장만 넣을게요.`);
      for (const p of picked.slice(0, Math.max(0, MAX_PHOTOS - total()))) {
        try { const s = await shrink(p); fresh.push({...s, url: URL.createObjectURL(s.blob)}); drawThumbs(); }
        catch (err) { say(err.message || '사진을 넣지 못했어요.'); }
      }
    };
    c.querySelector('[data-cancel]').onclick = () => recipe ? detail(recipe) : $('#panel').close();
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const data = {
        author_name: nick().slice(0, 20),
        title: f.title.value.trim(), category: f.category.value, device: f.device.value,
        minutes: f.minutes.value ? Math.round(+f.minutes.value) : null, temp: f.temp.value.trim(), summary: f.summary.value.trim(),
        ingredients: lines(f.ingredients.value), steps: lines(f.steps.value)
      };
      if (data.title.length < 2) { f.title.focus(); return say('레시피 이름을 2자 이상 써 주세요.'); }
      if (!data.category) { f.category.focus(); return say('분류를 골라 주세요.'); }
      if (data.minutes !== null && !(data.minutes >= 1 && data.minutes <= 1440)) { f.minutes.focus(); return say('시간은 1분부터 1440분까지 쓸 수 있어요.'); }
      if (!data.ingredients.length || data.ingredients.length > 40 || data.ingredients.some(x => x.length > 100)) { f.ingredients.focus(); return say('재료는 1~40줄, 한 줄 100자까지 써 주세요.'); }
      if (!data.steps.length || data.steps.length > 30 || data.steps.some(x => x.length > 600)) { f.steps.focus(); return say('만드는 순서는 1~30줄, 한 줄 600자까지 써 주세요.'); }
      if (!f.own.checked) return say('내가 만든 레시피인지 확인하고 체크해 주세요.');
      const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = '올리는 중…';
      const uploaded = [];
      try {
        const sb = await client();
        const me = await currentUser();
        if (!me) throw new Error('login_required');
        for (const [n, p] of fresh.entries()) {
          btn.textContent = `사진 올리는 중 ${n + 1}/${fresh.length}…`;
          const path = `${me.id}/${uuid()}.${p.ext}`;
          const {error} = await sb.storage.from(BUCKET).upload(path, p.blob, {contentType: p.blob.type, cacheControl: '31536000', upsert: false});
          if (error) throw error;
          uploaded.push(path);
        }
        data.photos = [...keep, ...uploaded];
        btn.textContent = '저장하는 중…';
        const q = recipe ? sb.from('member_recipes').update(data).eq('id', recipe.id) : sb.from('member_recipes').insert(data);
        const {data: saved, error} = await q.select().single();
        if (error) throw error;
        const removed = (recipe?.photos || []).filter(p => !keep.includes(p));
        if (removed.length) removePhotos(sb, removed);
        fresh.forEach(p => URL.revokeObjectURL(p.url));
        say(recipe ? '고친 내용을 저장했어요.' : '레시피를 올렸어요. 고마워요!');
        await reload();
        detail(saved);
      } catch (err) {
        if (uploaded.length) client().then(sb => sb.storage.from(BUCKET).remove(uploaded)).catch(() => {});
        say(errText(err));
      } finally { btn.disabled = false; btn.textContent = recipe ? '고친 내용 저장' : '레시피 올리기'; }
    });
    f.title.focus();
  }

  // ---- 자세히 보기 ----
  function detail(r) {
    const mineNow = user && user.id === r.user_id;
    const photos = (r.photos || []).map(photoUrl).filter(Boolean);
    const info = [r.device && ['굽는 기기', r.device], r.minutes && ['전체 시간', r.minutes + '분'], r.temp && ['온도', r.temp]].filter(Boolean);
    const c = open('회원 레시피', `
      <article class="m-detail">
        ${r.hidden ? '<p class="m-warn">이 글은 신고가 많거나 관리자가 숨겨서 나만 볼 수 있어요.</p>' : ''}
        <p class="card-category">${esc(CATS[r.category] || '기타')} · 회원 레시피</p>
        <h2 id="panelTitle">${esc(r.title)}</h2>
        <p class="m-by"><b>${esc(r.author_name)}</b> · ${esc(dateText(r.created_at))}${r.updated_at && new Date(r.updated_at) - new Date(r.created_at) > 60000 ? ' (고침)' : ''}</p>
        ${photos.length ? `<div class="m-gallery">${photos.map((u, i) => `<img src="${esc(u)}" alt="${esc(r.title)} 사진 ${i + 1}" loading="${i ? 'lazy' : 'eager'}" decoding="async">`).join('')}</div>` : ''}
        ${r.summary ? `<p class="m-summary">${esc(r.summary)}</p>` : ''}
        ${info.length ? `<dl class="m-info">${info.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
        <h3>재료</h3><ul class="m-ing">${r.ingredients.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <h3>만드는 순서</h3><ol class="m-steps">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <p class="m-hint">회원이 직접 올린 레시피예요. 에프 베이킹이 확인한 배합이 아니니, 처음에는 조금만 만들어 보세요.</p>
        <div class="m-actions">
          <button type="button" class="pill" data-share>링크 복사</button>
          ${mineNow ? `<button type="button" class="pill" data-edit>고치기</button><button type="button" class="pill m-danger" data-del>지우기</button>`
                    : `<button type="button" class="pill" data-report>신고하기</button>`}
        </div>
      </article>`);
    c.querySelector('[data-share]').onclick = async () => {
      const url = location.origin + location.pathname + '#' + SHARE + r.id;
      try { await navigator.clipboard.writeText(url); say('링크를 복사했어요.'); } catch { prompt('이 링크를 복사해 주세요.', url); }
    };
    c.querySelector('[data-edit]')?.addEventListener('click', () => editor(r));
    c.querySelector('[data-del]')?.addEventListener('click', async () => {
      if (!confirm('이 레시피와 사진을 지울까요? 지우면 되돌릴 수 없어요.')) return;
      try {
        const sb = await client();
        const {error} = await sb.from('member_recipes').delete().eq('id', r.id);
        if (error) throw error;
        const clean = !r.photos?.length || await removePhotos(sb, r.photos);
        $('#panel').close(); say(clean ? '레시피를 지웠어요.' : '레시피는 지웠는데 사진이 서버에 남았어요. 개인정보처리방침의 문의처로 알려 주세요.'); reload();
      } catch (err) { say(errText(err)); }
    });
    c.querySelector('[data-report]')?.addEventListener('click', () => report(r));
  }

  async function report(r) {
    if (!(await currentUser())) { say('신고하려면 로그인해 주세요. 장난 신고를 막기 위해서예요.'); return authView('login', () => report(r)); }
    if (needsProfile(user)) { profileView(() => report(r)); return; }
    const c = open('신고하기', `
      <h2 id="panelTitle">이 레시피 신고하기</h2>
      <p>“${esc(r.title)}”에 어떤 문제가 있나요? 서로 다른 3명이 신고하면 글이 자동으로 숨겨지고, 관리자가 확인해요.</p>
      <form class="m-form" id="mReport">
        <fieldset class="m-reasons"><legend>이유</legend>${Object.entries(REPORTS).map(([k, v]) => `<label class="m-check"><input type="radio" name="why" value="${k}"><span>${v}</span></label>`).join('')}</fieldset>
        <label><span>더 알려 줄 내용 <small>(선택, 200자까지)</small></span><textarea name="memo" maxlength="200" rows="3"></textarea></label>
        <div class="m-actions"><button type="button" class="pill" data-cancel>취소</button><button type="submit" class="m-primary">신고 보내기</button></div>
      </form>`);
    c.querySelector('[data-cancel]').onclick = () => detail(r);
    const f = c.querySelector('#mReport');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.why.value) return say('신고 이유를 골라 주세요.');
      try {
        const sb = await client();
        const {error} = await sb.rpc('report_member_recipe', {target: r.id, why: f.why.value, memo: f.memo.value.trim()});
        if (error) throw error;
        say('신고를 받았어요. 고마워요.'); $('#panel').close(); reload();
      } catch (err) { say(errText(err)); }
    });
  }

  // 소셜 가입 마무리: 제공자 이름 대신 닉네임을 직접 받아요
  function profileView(next) {
    const c = open('닉네임 정하기', `
      <h2 id="panelTitle">닉네임 정하기</h2>
      <p class="m-hint">레시피에 보일 닉네임을 정하고 안내에 동의해 주세요.</p>
      <form class="m-form" id="mProfile" novalidate>
        <label><span>닉네임 <small>(레시피에 보이는 이름, 20자까지)</small></span><input name="nickname" maxlength="20" required autocomplete="off" placeholder="예: 빵굽는곰"></label>
        <label class="m-check"><input type="checkbox" name="agree" required><span>카카오톡·네이버·구글에서 받은 정보는 로그인에만 쓰고 다른 사람에게 보이지 않아요. 닉네임과 내가 올린 레시피·사진은 누구나 볼 수 있어요. 이 내용과 <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>에 동의해요.</span></label>
        <label class="m-check"><input type="checkbox" name="age" required><span>만 14세 이상이에요.</span></label>
        <div class="m-actions"><button type="button" class="pill" data-cancel>가입 취소</button><button type="submit" class="m-primary">가입 마치기</button></div>
      </form>`);
    const f = c.querySelector('#mProfile');
    let busy = false;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const v = f.nickname.value.trim();
      if (!v) { f.nickname.focus(); return say('닉네임을 써 주세요.'); }
      if (!f.agree.checked) return say('안내 내용에 동의해 주세요.');
      if (!f.age.checked) return say('만 14세 이상만 가입할 수 있어요. 나이 칸을 확인해 주세요.');
      if (busy) return; busy = true;
      try {
        const sb = await client();
        const {data, error} = await sb.auth.updateUser({data: {oven_nickname: v, oven_agreed_at: new Date().toISOString(), oven_age14: true}});
        if (error) throw error;
        user = data.user;
        renderAccount();
        say(`${nick()}님, 가입을 환영해요!`);
        $('#panel').close();
        await reload();
        if (next) next();
      } catch (err) { say(errText(err)); }
      finally { busy = false; }
    });
    c.querySelector('[data-cancel]').onclick = async () => {
      if (!confirm('가입을 취소할까요? 방금 만든 계정을 지워요.')) return;
      try {
        const sb = await client();
        const {error} = await sb.rpc('delete_my_account');
        if (error) throw error;
        await sb.auth.signOut({scope: 'local'}).catch(() => {});
        clearLast();
        user = null; renderAccount(); $('#panel').close(); say('가입을 취소했어요.');
      } catch (err) { say(errText(err)); }
    };
    f.nickname.focus();
  }

  function accountView() {
    if (needsProfile(user)) return profileView();
    const p = String(user?.app_metadata?.provider || 'email').replace(/^custom:/, '');
    const pName = ({kakao: '카카오톡', naver: '네이버', google: '구글', email: '이메일'})[p] || '이메일';
    const c = open('내 계정', `
      <h2 id="panelTitle">내 계정</h2>
      <p>닉네임: <b>${esc(nick())}</b><br>가입 방법: ${esc(pName)}${user?.email ? `<br>이메일: ${esc(user.email)} <small>(나만 보여요)</small>` : ''}</p>
      <form class="m-form" id="mNick"><label><span>닉네임 바꾸기 <small>(앞으로 올리거나 고치는 글에 보여요)</small></span><input name="nickname" maxlength="20" value="${esc(nick())}"></label>
        <div class="m-actions"><button type="submit" class="pill">닉네임 저장</button></div></form>
      <h3>로그아웃</h3>
      <p>로그아웃해도 내가 올린 레시피와 계정은 그대로 남아요.</p>
      <div class="m-actions"><button type="button" class="pill" data-m="logout">로그아웃</button></div>
      <h3>탈퇴하기</h3>
      <p>탈퇴하면 내가 올린 레시피와 사진이 모두 지워지고 되돌릴 수 없어요.</p>
      <div class="m-actions"><button type="button" class="pill m-danger" data-leave>탈퇴하기</button></div>`);
    c.querySelector('#mNick').addEventListener('submit', async e => {
      e.preventDefault();
      const v = e.target.nickname.value.trim();
      if (!v) return say('닉네임을 써 주세요.');
      try { const sb = await client(); const {data, error} = await sb.auth.updateUser({data: {oven_nickname: v, nickname: v}}); if (error) throw error; user = data.user; renderAccount(); say('닉네임을 바꿨어요.'); }
      catch (err) { say(errText(err)); }
    });
    c.querySelector('[data-leave]').onclick = async () => {
      if (!confirm('정말 탈퇴할까요? 내 레시피와 사진이 모두 지워져요.')) return;
      try {
        const sb = await client();
        // 사진이 다 지워진 걸 확인한 뒤에만 계정을 지워요(사진만 서버에 남지 않게)
        const photos = async () => { const {data, error} = await sb.storage.from(BUCKET).list(user.id, {limit: 1000}); if (error) throw error; return data || []; };
        const files = await photos();
        if (files.length && (!await removePhotos(sb, files.map(x => `${user.id}/${x.name}`)) || (await photos()).length)) return say('사진을 다 지우지 못해서 탈퇴를 멈췄어요. 잠시 뒤에 다시 해 주세요.');
        const {error} = await sb.rpc('delete_my_account');
        if (error) throw error;
        await sb.auth.signOut({scope: 'local'}).catch(() => {});
        clearLast();
        user = null; onlyMine = false; renderAccount(); $('#panel').close(); say('탈퇴했어요. 그동안 고마웠어요.'); reload();
      } catch (err) { say(errText(err)); }
    };
  }

  async function logout() {
    if (user && !readLast()) saveLast(providerKey(user), user.last_sign_in_at);
    try { const sb = await client(); await sb.auth.signOut({scope: 'local'}); } catch {}
    user = null; onlyMine = false; renderAccount(); renderList();
    if ($('#panel').open) $('#panel').close();
    say('로그아웃했어요.');
  }

  // ---- 버튼 연결 ----
  document.addEventListener('click', async e => {
    const opener = e.target.closest('[data-mopen]');
    if (opener) { const r = rows.find(x => x.id === opener.dataset.mopen); if (r) detail(r); return; }
    const b = e.target.closest('[data-m]');
    if (!b) return;
    const what = b.dataset.m;
    if (what === 'write') return editor();
    if (what === 'profile') return profileView();
    if (what === 'login') return authView('login');
    if (what === 'account') return accountView();
    if (what === 'logout') return logout();
    if (what === 'mine') { onlyMine = !onlyMine; limit = PAGE; renderAccount(); renderList(); return; }
    if (what === 'jump') { load(); section.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); section.focus({preventScroll: true}); }
  });
  more.onclick = () => { limit += PAGE; renderList(); };

  // 공유 링크(#member-<번호>)로 들어오면 바로 열어요
  async function fromHash() {
    const m = location.hash.match(new RegExp('^#' + SHARE + '([0-9a-f-]{36})$'));
    if (!m || !ready) return;
    await load();
    let r = rows.find(x => x.id === m[1]);
    if (!r) {
      try { const sb = await client(); const {data} = await sb.from('member_recipes').select('*').eq('id', m[1]).maybeSingle(); r = data; } catch {}
    }
    if (r) detail(r); else say('이 회원 레시피를 찾지 못했어요. 지워졌을 수 있어요.');
  }
  // 제공자에서 돌아왔을 때: 주소에 code·error·error_code가 있으면 바로 처리해요
  function socialReturn() {
    const p = new URLSearchParams(location.search);
    if (!p.has('code') && !p.has('error') && !p.has('error_code')) return false;
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem('oven-spoon.social-after') || '{}') || {}; } catch {}
    const savedHash = /^#member-[0-9a-f-]{36}$/.test(String(saved.hash || '')) ? saved.hash : '';
    const write = !!saved.write;
    const drop = () => { try { sessionStorage.removeItem('oven-spoon.social-after'); } catch {} };
    (async () => {
      let signedIn = false;
      if (p.has('error') || p.has('error_code')) {
        say(p.get('error') === 'access_denied' ? '로그인을 취소했어요.' : '로그인하지 못했어요. 잠시 뒤에 다시 해 주세요.');
      } else {
        try { await client(); signedIn = !!(await currentUser()); } catch {}
        if (!signedIn) say('로그인하지 못했어요. 잠시 뒤에 다시 해 주세요.');
      }
      // 돌아온 값만 지우고 나머지 주소는 그대로 둬요
      const u = new URL(location.href);
      for (const k of ['code', 'error', 'error_code', 'error_description', 'state', 'sb']) u.searchParams.delete(k);
      if (/^#(?:error|sb)/.test(u.hash)) u.hash = '';
      if (savedHash) u.hash = savedHash;
      history.replaceState(null, '', u.pathname + u.search + u.hash);
      drop();
      const next = () => { if (signedIn && write) editor(); else if (savedHash) fromHash(); };
      if (!signedIn) return next();
      saveLast(Object.hasOwn(LAST_NAMES, saved.provider) ? saved.provider : providerKey(user));
      renderAccount();
      if (needsProfile(user)) { reload(); return profileView(next); }
      say(`${nick()}님, 반가워요!`);
      await reload();
      next();
    })();
    return true;
  }
  window.addEventListener('hashchange', fromHash);
  // 돌아온 처리와 공유 링크 열기가 겹치지 않게 한쪽만 실행해요
  if (!socialReturn()) fromHash();
})();
