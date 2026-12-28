'use strict';
// 에프 베이킹 앱 설치(PWA): 서비스 워커 등록, 설치 안내, 업데이트 안내, 오프라인 알림.
(() => {
  if (location.protocol === 'file:') return;
  const say = text => (typeof message === 'function' ? message(text) : null);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const HINT_KEY = 'oven1.installHint';
  const HINT_DAYS = 14;
  let deferred = null;

  const bar = document.createElement('div');
  bar.id = 'appBar';
  bar.hidden = true;
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', '앱 안내');
  bar.innerHTML = '<p></p><button type="button" class="app-action"></button><button type="button" class="app-close" aria-label="안내 닫기">&#x2715;</button>';
  document.body.append(bar);
  const text = bar.querySelector('p');
  const action = bar.querySelector('.app-action');
  let onAction = null;

  function show(msg, label, handler) {
    text.textContent = msg;
    action.textContent = label || '';
    action.hidden = !label;
    onAction = handler || null;
    bar.hidden = false;
  }
  function hide(remember) {
    bar.hidden = true;
    if (remember) try { localStorage.setItem(HINT_KEY, JSON.stringify(Date.now())); } catch {}
  }
  function snoozed() {
    try { const t = JSON.parse(localStorage.getItem(HINT_KEY)); return t && Date.now() - t < HINT_DAYS * 864e5; }
    catch { return false; }
  }
  action.addEventListener('click', () => onAction && onAction());
  bar.querySelector('.app-close').addEventListener('click', () => hide(bar.dataset.mode === 'install'));

  // 설치 안내 (Android·PC Chrome/Edge/삼성 인터넷)
  addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferred = event;
    if (standalone || snoozed() || bar.dataset.mode === 'update') return;
    bar.dataset.mode = 'install';
    show('홈 화면에 설치하면 앱처럼 열리고, 인터넷이 없어도 레시피를 볼 수 있어요.', '설치하기', async () => {
      if (!deferred) return;
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      hide(outcome !== 'accepted');
    });
  });
  addEventListener('appinstalled', () => { deferred = null; hide(false); say('홈 화면에 설치했어요.'); });

  // iPhone·iPad Safari는 설치 버튼이 없어 방법을 안내
  if (ios && !standalone && !snoozed()) {
    bar.dataset.mode = 'install';
    setTimeout(() => {
      if (bar.dataset.mode === 'install') show('Safari 아래 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 고르면 앱처럼 쓸 수 있어요.', '', null);
    }, 1500);
  }

  // 오프라인·온라인 알림
  addEventListener('offline', () => say('인터넷이 끊겼어요. 앱에 저장된 레시피는 계속 볼 수 있어요.'));
  addEventListener('online', () => say('인터넷에 다시 연결됐어요.'));

  if (!('serviceWorker' in navigator)) return;
  // 사용자가 [새로 고침]을 눌렀을 때만 다시 불러와요.
  // (처음 방문 때 clients.claim()으로도 이 이벤트가 생기는데, 그때 새로 고치면 쓰던 메모가 사라질 수 있어요.)
  let reloading = false;
  let updateRequested = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !updateRequested) return;
    reloading = true;
    location.reload();
  });
  // 새 버전이 이미 받아져 있으면 열거나 F5를 눌렀을 때 바로 바꿔요.
  // 화면을 이미 만지기 시작했거나, 창이 열렸거나, 로그인하고 막 돌아온 때는 바꾸지 않고 안내만 보여요.
  let touched = false;
  for (const type of ['pointerdown', 'keydown', 'input']) addEventListener(type, () => { touched = true; }, { capture: true, once: true, passive: true });
  const LOGIN_RETURN = /[?&#](code|error|access_token|sb)=/;
  const openedAt = location.href + ' ' + (performance.getEntriesByType('navigation')[0]?.name || '');
  function loginReturn() {
    try { return LOGIN_RETURN.test(openedAt) || sessionStorage.getItem('oven-spoon.social-after') !== null; } catch { return true; }
  }
  const calm = () => !touched && !loginReturn() && !document.querySelector('dialog[open]');
  function applyUpdate(worker) { updateRequested = true; worker.postMessage('SKIP_WAITING'); }
  function offerUpdate(worker) {
    bar.dataset.mode = 'update';
    show('새 버전이 준비됐어요. 지금 바꿀까요?', '새로 고침', () => applyUpdate(worker));
  }
  addEventListener('load', async () => {
    try {
      const firstInstall = !navigator.serviceWorker.controller;
      const reg = await navigator.serviceWorker.register('sw.js', { scope: './' });
      if (reg.waiting && navigator.serviceWorker.controller) (calm() ? applyUpdate : offerUpdate)(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state !== 'installed') return;
          if (navigator.serviceWorker.controller) offerUpdate(worker);
          else if (firstInstall) say('이제 인터넷 없이도 레시피를 볼 수 있어요.');
        });
      });
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      // 레시피 사진을 뒤에서 조금씩 받아 두어 오프라인에서도 보이게 해요(데이터 절약 모드면 건너뜀).
      const warm = () => { if (!(navigator.connection && navigator.connection.saveData) && navigator.onLine) navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage('WARM_PHOTOS')); };
      setTimeout(warm, 8000);
      addEventListener('online', warm);
    } catch (error) {
      console.warn('서비스 워커 등록 실패', error);
    }
  });
})();
