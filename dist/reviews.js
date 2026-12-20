'use strict';
// 레시피 리뷰·별점: 가입 없이 닉네임으로 보고 쓰기(Supabase REST).
(() => {
  const cfg = window.OVEN_REVIEWS || {};
  const base = String(cfg.url || '').replace(/\/+$/, '');
  const ready = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) && !!cfg.key;
  const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.8 3.2 6.6 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1Z"/></svg>';
  const stars = n => `<span class="rv-stars" aria-label="별 5개 중 ${n}개">${[1,2,3,4,5].map(i=>`<span class="${i<=Math.round(n)?'on':''}">${STAR}</span>`).join('')}</span>`;
  // 새 publishable 키(sb_publishable_…)는 apikey 머리말만, 예전 anon 키(JWT)는 Bearer도 같이 보내요.
  const headers = extra => Object.assign({apikey: cfg.key}, String(cfg.key).startsWith('eyJ') ? {Authorization: 'Bearer ' + cfg.key} : {}, extra);
  const store = {
    get(k, f) { try { return JSON.parse(localStorage.getItem('oven1.' + k)) ?? f; } catch { return f; } },
    set(k, v) { try { localStorage.setItem('oven1.' + k, JSON.stringify(v)); } catch {} }
  };
  const mine = () => { const m = store.get('reviewMine', {}); return m && typeof m === 'object' ? m : {}; };
  const reasons = {
    too_fast: '조금 전에 리뷰를 썼어요. 1분 뒤에 다시 써 주세요.',
    daily_limit: '오늘은 리뷰를 많이 썼어요. 내일 다시 써 주세요.',
    site_busy: '지금 리뷰가 너무 많이 올라오고 있어요. 잠시 뒤에 다시 써 주세요.'
  };
  const timeText = iso => {
    const d = new Date(iso), s = (Date.now() - d) / 1000;
    if (s < 60) return '방금';
    if (s < 3600) return Math.floor(s / 60) + '분 전';
    if (s < 86400) return Math.floor(s / 3600) + '시간 전';
    if (s < 86400 * 7) return Math.floor(s / 86400) + '일 전';
    return d.toLocaleDateString('ko-KR');
  };
  async function api(path, opts = {}) {
    const res = await fetch(base + '/rest/v1/' + path, Object.assign({}, opts, {headers: headers(opts.headers)}));
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) { const e = new Error(data?.message || res.status); e.code = data?.message; throw e; }
    return data;
  }

  window.mountReviews = (recipe, box) => {
    if (!box) return;
    const id = recipe.id;
    const alive = () => box.isConnected && box.dataset.recipe === id;
    box.dataset.recipe = id;
    box.innerHTML = `
      <div class="rv-head">
        <h3 id="reviewsTitle" tabindex="-1">리뷰와 별점</h3>
        <div class="rv-avg" id="rvAvg" aria-live="polite"></div>
      </div>
      ${ready ? `
      <form class="rv-form" id="rvForm" novalidate>
        <fieldset class="rv-pick">
          <legend>별점을 골라 주세요</legend>
          ${[1,2,3,4,5].map(i=>`<label><input type="radio" name="rating" value="${i}"><span title="${i}점">${STAR}</span><span class="sr-only">${i}점</span></label>`).join('')}
          <output id="rvPicked">아직 안 골랐어요</output>
        </fieldset>
        <div class="rv-fields">
          <label class="rv-nick"><span>닉네임</span><input name="nickname" maxlength="20" autocomplete="nickname" required placeholder="예: 빵순이"></label>
          <label class="rv-body"><span>한 줄 후기 <small>(선택, 500자까지)</small></span><textarea name="body" maxlength="500" rows="3" placeholder="어떻게 구워졌는지 알려 주세요. 우리 집 기기 온도·시간도 좋아요."></textarea></label>
          <label class="rv-trap" aria-hidden="true">홈페이지<input name="website" tabindex="-1" autocomplete="off"></label>
        </div>
        <div class="rv-submit"><small>가입 없이 누구나 볼 수 있어요. 개인정보는 쓰지 마세요.</small><button type="submit">리뷰 올리기</button></div>
      </form>` : `<p class="rv-off">리뷰 기능을 준비하고 있어요. 곧 별점과 후기를 남길 수 있어요.</p>`}
      <ul class="rv-list" id="rvList" aria-live="polite"></ul>`;
    if (!ready) return;
    const form = box.querySelector('#rvForm');
    const list = box.querySelector('#rvList');
    const avg = box.querySelector('#rvAvg');
    const picked = box.querySelector('#rvPicked');
    form.nickname.value = store.get('reviewNick', '') || '';
    form.addEventListener('change', e => {
      if (e.target.name !== 'rating') return;
      const n = +e.target.value;
      picked.textContent = n + '점';
      form.querySelectorAll('.rv-pick label').forEach((l, i) => l.classList.toggle('on', i < n));
    });

    async function load() {
      list.innerHTML = '<li class="rv-empty">리뷰를 불러오는 중이에요…</li>';
      try {
        const rows = await api(`reviews?recipe_id=eq.${encodeURIComponent(id)}&select=id,nickname,rating,body,created_at&order=created_at.desc&limit=100`);
        if (!alive()) return;
        const my = mine();
        if (rows.length) {
          const mean = rows.reduce((s, r) => s + r.rating, 0) / rows.length;
          avg.innerHTML = `${stars(mean)}<b>${mean.toFixed(1)}</b><span>리뷰 ${rows.length}${rows.length === 100 ? '+' : ''}개</span>`;
        } else avg.textContent = '';
        list.innerHTML = rows.length ? rows.map(r => `<li>
            <div class="rv-meta">${stars(r.rating)}<b>${esc(r.nickname)}</b><time datetime="${esc(r.created_at)}">${esc(timeText(r.created_at))}</time>
            ${my[r.id] ? `<button type="button" class="rv-del" data-del="${r.id}">내 리뷰 지우기</button>` : ''}</div>
            ${r.body ? `<p>${esc(r.body)}</p>` : ''}</li>`).join('')
          : '<li class="rv-empty">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요!</li>';
      } catch {
        if (alive()) { avg.textContent = ''; list.innerHTML = '<li class="rv-empty">리뷰를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</li>'; }
      }
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const say = window.message || alert;
      const rating = +(form.rating.value || 0);
      const nickname = form.nickname.value.trim();
      const body = form.body.value.trim();
      if (form.website.value) return;                       // 로봇이 채우는 숨은 칸
      if (!rating) return say('별점을 먼저 골라 주세요.');
      if (!nickname) { form.nickname.focus(); return say('닉네임을 써 주세요.'); }
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = '올리는 중…';
      const token = crypto.randomUUID ? crypto.randomUUID() : ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
      try {
        const rows = await api('reviews?select=id', {
          method: 'POST',
          headers: {'Content-Type': 'application/json', Prefer: 'return=representation'},
          body: JSON.stringify({recipe_id: id, nickname, rating, body, owner_token: token})
        });
        const m = mine(); if (rows?.[0]?.id) m[rows[0].id] = token; store.set('reviewMine', m);
        store.set('reviewNick', nickname);
        form.reset(); form.nickname.value = nickname; picked.textContent = '아직 안 골랐어요';
        form.querySelectorAll('.rv-pick label').forEach(l => l.classList.remove('on'));
        say('리뷰를 올렸어요. 고마워요!');
        load();
      } catch (err) {
        say(reasons[err.code] || '리뷰를 올리지 못했어요. 잠시 뒤에 다시 해 주세요.');
      } finally { btn.disabled = false; btn.textContent = '리뷰 올리기'; }
    });

    list.addEventListener('click', async e => {
      const b = e.target.closest('[data-del]');
      if (!b || !confirm('내가 쓴 이 리뷰를 지울까요?')) return;
      const m = mine(), rid = b.dataset.del;
      try {
        await api('rpc/delete_my_review', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({review_id: +rid, token: m[rid]})});
        delete m[rid]; store.set('reviewMine', m); load();
      } catch { (window.message || alert)('지우지 못했어요. 잠시 뒤에 다시 해 주세요.'); }
    });
    load();
  };
})();
