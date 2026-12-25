'use strict';
/* 베이킹 학교: 강의 목록, 강의 보기, 퀴즈, 수료 배지.
   강의 글은 lessons.js, 레시피 난이도는 levels.js에 있어요. app.js 다음에 읽혀서 show·read·write 같은 함수를 같이 써요.
   배움 기록은 이 브라우저에만 저장해요: oven1.school.<강의 id> = {read:1, best:맞힌 개수(0~3)}
   받은 단계 배지는 oven1.school.badges = {"1":1} 형태로 저장해 강의가 늘어도 유지해요. */
(() => {
  const lessons = window.LESSONS || [];
  const badges = window.LESSON_BADGES || [];
  if (!lessons.length) return;
  const PASS = 2; // 3문제 중 2문제 이상 맞히면 통과
  const key = id => 'school.' + id;
  const progress = id => { const v = read(key(id), null); return v && typeof v === 'object' ? v : {}; };
  const passed = id => (progress(id).best || 0) >= PASS;
  const byLevel = n => lessons.filter(l => l.level === n);
  const numberOf = l => byLevel(l.level).indexOf(l) + 1;
  const badgeKey = 'school.badges';
  const legacyIds = {
    1: ['b01', 'b02', 'b03', 'b04', 'b05', 'b06', 'b07', 'b08', 'b09', 'b10'],
    2: ['m01', 'm02', 'm03', 'm04', 'm05', 'm06'],
    3: ['a01', 'a02', 'a03', 'a04']
  };
  const isRecord = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  let earnedLevels = read(badgeKey, null);
  if (!isRecord(earnedLevels)) {
    const raw = earnedLevels;
    earnedLevels = {};
    if (raw === null) {
      for (const n of [1, 2, 3]) {
        if (legacyIds[n].every(passed)) earnedLevels[n] = 1;
      }
    }
    write(badgeKey, earnedLevels);
  }
  const earned = n => {
    if (earnedLevels[n]) return true;
    const list = byLevel(n);
    return list.length > 0 && list.every(l => passed(l.id));
  };
  const levelTag = n => `<span class="level-badge lv${n}">${LEVEL_NAME[n]}</span>`;
  const findLesson = id => lessons.find(l => l.id === id);
  let screen = null; // 지금 대화상자에 보이는 학교 화면: {list:true} 또는 {lesson:id}

  const picked = new Map();
  function recipesFor(l) {
    if (picked.has(l.id)) return picked.get(l.id);
    const title = l.pick.title ? new RegExp(l.pick.title) : null;
    const list = recipes.filter(r => l.pick.reasons.includes(LEVELS.recipes[r.id]) && (!title || title.test(r.title)))
      .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0));
    const seen = new Set(), out = [];
    for (const r of list) {
      const base = r.title.replace(/\s*\(.*\)\s*$/, '');
      if (seen.has(base)) continue;
      seen.add(base); out.push(r);
      if (out.length === 4) break;
    }
    picked.set(l.id, out);
    return out;
  }

  /* 레시피 상세 화면에 '이 기술 배우기' 강의 연결을 붙여요(app.js가 부름). */
  window.lessonLinks = r => {
    const reason = LEVELS.recipes[r.id];
    const fit = lessons.filter(l => l.pick.reasons.includes(reason));
    const strong = fit.filter(l => l.pick.title && new RegExp(l.pick.title).test(r.title));
    const chosen = [...strong, ...fit.filter(l => !strong.includes(l))].slice(0, 3);
    if (!chosen.length) return '';
    return `<aside class="lesson-links"><b>베이킹 학교</b> 이 레시피 전에 보면 좋은 강의예요.
      <span class="lesson-link-row">${chosen.map(l => `<button type="button" data-lesson="${l.id}">${LEVEL_NAME[l.level]} ${numberOf(l)}강 · ${esc(l.title)}</button>`).join('')}</span></aside>`;
  };

  function badgeRow() {
    return `<ul class="school-badges" aria-label="수료 배지">${badges.map(b => {
      const done = earned(b.level), list = byLevel(b.level), count = list.filter(l => passed(l.id)).length;
      return `<li class="${done ? 'earned' : ''}"><span class="badge-icon" aria-hidden="true">${b.icon}</span>
        <span><strong>${esc(b.name)}</strong><small>${done ? esc(b.text) : `퀴즈 통과 ${count} / ${list.length}`}</small></span></li>`;
    }).join('')}</ul>`;
  }

  function listView() {
    return `<div class="school-view">
      <h2 id="panelTitle">베이킹 학교</h2>
      <p class="school-lead">초급부터 고급까지 차근차근 배워요. 강의를 읽고 퀴즈 3문제 중 2문제 이상 맞히면 통과예요. 한 단계의 강의를 모두 통과하면 수료 배지를 받아요.</p>
      ${badgeRow()}
      ${[1, 2, 3].map(n => `<section class="school-level" aria-labelledby="schoolLevel${n}">
        <h3 id="schoolLevel${n}" tabindex="-1">${levelTag(n)} ${LEVEL_NAME[n]} 강의 <small>${byLevel(n).length}강</small></h3>
        <ol class="lesson-list">${byLevel(n).map((l, i) => {
          const p = progress(l.id);
          const state = passed(l.id) ? '<span class="lesson-state pass">통과</span>' : p.read ? '<span class="lesson-state read">읽음</span>' : '';
          return `<li><button type="button" data-lesson="${l.id}"><span class="lesson-no">${i + 1}강</span><span class="lesson-text"><strong>${esc(l.title)}</strong><small>${esc(l.summary)}</small></span>${state}</button></li>`;
        }).join('')}</ol></section>`).join('')}
      <p class="hint">배움 기록은 이 브라우저에만 저장돼요. 다른 기기나 브라우저에서는 처음부터 보여요.</p>
    </div>`;
  }

  function stepsView(l) {
    if (!Array.isArray(l.steps) || !l.steps.length) return '';
    const total = l.steps.reduce((sum, g) => sum + (g.list || []).length, 0);
    let done = 0;
    const groups = l.steps.map(g => {
      const start = done + 1;
      done += (g.list || []).length;
      return `<div class="step-group"><h4>${esc(g.stage)}</h4><ol start="${start}">${(g.list || []).map(s =>
        `<li><p class="step-do"><strong>${esc(s.do)}</strong></p><p class="step-how">${esc(s.how)}</p><p class="step-check"><span>확인</span> ${esc(s.check)}</p></li>`).join('')}</ol></div>`;
    }).join('');
    return `<section class="lesson-steps" aria-labelledby="lessonStepsTitle">
      <h3 id="lessonStepsTitle">작업 순서 따라 하기</h3>
      <p class="steps-lead">모두 ${total}단계예요. 준비부터 마무리까지 차례대로 따라 해 봐요.</p>
      ${groups}
    </section>`;
  }

  function lessonView(l) {
    const list = byLevel(l.level), i = list.indexOf(l), prev = list[i - 1], next = list[i + 1] || byLevel(l.level + 1)[0];
    const best = progress(l.id).best;
    const cards = recipesFor(l);
    return `<div class="school-view lesson">
      <button type="button" class="school-back" data-school-list="${l.level}">← 강의 목록</button>
      <p class="lesson-kicker">${levelTag(l.level)} ${LEVEL_NAME[l.level]} ${i + 1}강${passed(l.id) ? ' · <b class="lesson-state pass">통과</b>' : ''}</p>
      <h2 id="panelTitle">${esc(l.title)}</h2>
      <p class="lesson-goal"><b>이번 강의 목표</b> ${esc(l.goal)}</p>
      ${l.sections.map(s => `<h3>${esc(s.h)}</h3>${s.p.map(t => `<p>${esc(t)}</p>`).join('')}`).join('')}
      ${stepsView(l)}
      <h3>자주 하는 실수</h3>
      <ul class="lesson-mistakes">${l.mistakes.map(m => `<li><span class="mk-bad">${esc(m.m)}</span><span class="mk-fix">${esc(m.fix)}</span></li>`).join('')}</ul>
      <h3 id="quizTitle">확인 퀴즈 <small>3문제 중 2문제 이상 맞히면 통과</small></h3>
      <form class="lesson-quiz" id="lessonQuiz" aria-labelledby="quizTitle">
        ${l.quiz.map((q, qi) => `<fieldset data-q="${qi}"><legend>${qi + 1}. ${esc(q.q)}</legend>
          ${q.options.map((o, oi) => `<label><input type="radio" name="q${qi}" value="${oi}"><span>${esc(o)}</span></label>`).join('')}
          <p class="quiz-why" hidden></p></fieldset>`).join('')}
        <div class="quiz-actions"><button type="submit" class="m-primary">채점하기</button><span id="quizResult" role="status">${Number.isInteger(best) ? `지난 최고 기록: 3문제 중 ${best}문제` : ''}</span></div>
      </form>
      ${cards.length ? `<h3>이 기술로 만들어 볼 레시피</h3>
      <ul class="lesson-recipes">${cards.map(r => `<li><button type="button" data-open="${esc(r.id)}"><span class="lr-cover">${recipeImage(r, false)}</span><span class="lr-text">${levelBadge(r)}<strong>${esc(r.title)}</strong><small>${esc(r.kindLabel)} · ${esc(r.device)} · 약 ${duration(r.minutes)}</small></span></button></li>`).join('')}</ul>` : ''}
      <nav class="lesson-nav" aria-label="강의 이동">
        ${prev ? `<button type="button" data-lesson="${prev.id}">← ${i}강 ${esc(prev.title)}</button>` : '<span></span>'}
        ${next ? `<button type="button" data-lesson="${next.id}">${next.level !== l.level ? LEVEL_NAME[next.level] + ' 1강' : (i + 2) + '강'} ${esc(next.title)} →</button>` : ''}
      </nav>
    </div>`;
  }

  function openList(level) {
    screen = { list: true }; activeRecipe = null;
    show('베이킹 학교', listView());
    if (level) {
      const head = document.getElementById('schoolLevel' + level);
      head?.focus({ preventScroll: true });
      head?.scrollIntoView({ block: 'start' });
    }
  }

  function openLesson(id) {
    const l = findLesson(id);
    if (!l) return;
    const p = progress(id);
    if (!p.read) write(key(id), { ...p, read: 1 });
    screen = { lesson: id }; activeRecipe = null;
    show('베이킹 학교 · ' + LEVEL_NAME[l.level], lessonView(l));
    $('#lessonQuiz').onsubmit = e => { e.preventDefault(); grade(l); };
    renderHome();
  }

  function grade(l) {
    const form = $('#lessonQuiz');
    const answers = l.quiz.map((q, qi) => form.querySelector(`input[name="q${qi}"]:checked`));
    if (answers.some(a => !a)) { message('세 문제 모두 답을 골라 주세요.'); return; }
    let score = 0;
    l.quiz.forEach((q, qi) => {
      const ok = +answers[qi].value === q.answer;
      if (ok) score++;
      const box = form.querySelector(`[data-q="${qi}"]`);
      box.classList.toggle('right', ok); box.classList.toggle('wrong', !ok);
      const why = box.querySelector('.quiz-why');
      why.hidden = false;
      why.textContent = (ok ? '정답이에요. ' : `아쉬워요. 정답은 '${q.options[q.answer]}'예요. `) + q.why;
    });
    const before = earned(l.level);
    const p = progress(l.id);
    write(key(l.id), { ...p, read: 1, best: Math.max(p.best || 0, score) });
    const pass = score >= PASS;
    const now = earned(l.level);
    if (now && !earnedLevels[l.level]) { earnedLevels[l.level] = 1; write(badgeKey, earnedLevels); }
    $('#quizResult').textContent = `3문제 중 ${score}문제 맞혔어요. ${pass ? '통과예요!' : '강의를 한 번 더 읽고 다시 풀어 보세요.'}`;
    if (!before && now) {
      const b = badges.find(x => x.level === l.level);
      message(`${b.icon} ${b.name} 배지를 받았어요!`);
    } else message(pass ? '퀴즈를 통과했어요.' : '다시 풀어 볼 수 있어요.');
    renderHome();
  }

  function renderHome() {
    const box = $('#schoolHome');
    if (!box) return;
    box.innerHTML = `<div class="school-home-copy">
        <h2 id="schoolTitle">베이킹 학교</h2>
        <p>계량부터 크루아상까지, 쉬운 강의와 퀴즈로 차근차근 배워요.</p>
      </div>
      <div class="school-steps">${[1, 2, 3].map(n => {
        const list = byLevel(n), count = list.filter(l => passed(l.id)).length, b = badges.find(x => x.level === n);
        return `<button type="button" class="school-step lv${n}" data-school-list="${n}">
          <span class="step-top">${levelTag(n)}${earned(n) ? `<span class="badge-icon" aria-label="${esc(b.name)}">${b.icon}</span>` : ''}</span>
          <strong>${LEVEL_NAME[n]} ${list.length}강</strong>
          <small>${esc(list.slice(0, 2).map(l => l.title).join(', '))} 등</small>
          <span class="step-bar" aria-hidden="true"><span style="width:${list.length ? Math.round(count / list.length * 100) : 0}%"></span></span>
          <span class="step-count">통과 ${count} / ${list.length}</span>
        </button>`;
      }).join('')}</div>`;
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('button');
    if (!el) return;
    if (el.dataset.open) screen = null;
    if (el.dataset.lesson) openLesson(el.dataset.lesson);
    else if (el.dataset.schoolList !== undefined) openList(+el.dataset.schoolList || 0);
  });
  if ($('#school')) $('#school').onclick = () => openList(0);
  panel.addEventListener('close', () => { screen = null; });
  window.addEventListener('storage', e => {
    if (e.storageArea !== localStorage || (e.key !== null && !e.key.startsWith('oven1.school.'))) return;
    renderHome();
    if (screen?.list && panel.open) { const y = panel.scrollTop; show('베이킹 학교', listView()); panel.scrollTop = y; }
  });
  renderHome();
})();
