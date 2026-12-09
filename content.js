const BTN_ID = 'yt-auto-scroll-btn';
const SCROLL_INTERVAL_MS = 500;
const MAX_STALL_CHECKS = 10; // 약 5초 동안 높이 변화가 없으면 바닥으로 간주

let scrollTimer = null;
let lastScrollHeight = 0;
let sameHeightCount = 0;

// SVG Icons
const ICON_ARROW_DOWN = `<svg class="yt-as-icon" viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>`;
const ICON_STOP = `<svg class="yt-as-icon" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>`;

function isChannelPage() {
  // 영상 시청/쇼츠 페이지만 제외하고 표시 (채널, 재생목록, 검색 등)
  return !/^\/(watch|shorts|embed|live)(\/|$)/.test(location.pathname);
}

function getButton() {
  return document.getElementById(BTN_ID);
}

function setButtonState(scrolling) {
  const btn = getButton();
  if (!btn) return;
  btn.innerHTML = scrolling ? ICON_STOP : ICON_ARROW_DOWN;
  btn.classList.toggle('scrolling', scrolling);
  btn.setAttribute('data-tooltip', scrolling ? 'Stop Scrolling' : 'Scroll to Bottom');
}

function createFloatingButton() {
  if (getButton() || !document.body) return;
  const btn = document.createElement('button');
  btn.id = BTN_ID;
  btn.innerHTML = ICON_ARROW_DOWN;
  btn.setAttribute('data-tooltip', 'Scroll to Bottom');
  btn.addEventListener('click', toggleScroll);
  document.body.appendChild(btn);
}

function removeFloatingButton() {
  const btn = getButton();
  if (btn) btn.remove();
}

function toggleScroll() {
  if (scrollTimer !== null) stopScrolling();
  else startScrolling();
}

// 위로 올리는 휠 동작만 사용자 개입으로 간주 (아래로 향하는 휠은 자동 스크롤 방향과 같음)
function onUserScroll(e) {
  if (e.deltaY < 0) stopScrolling();
}

function startScrolling() {
  if (scrollTimer !== null) return;
  lastScrollHeight = 0;
  sameHeightCount = 0;
  setButtonState(true);

  // 사용자가 직접 휠/터치로 스크롤하면 자동 스크롤 중단
  window.addEventListener('wheel', onUserScroll, { passive: true });
  window.addEventListener('touchmove', stopScrolling, { passive: true });

  scrollTimer = setInterval(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);

    const currentHeight = document.documentElement.scrollHeight;
    if (currentHeight === lastScrollHeight) {
      if (++sameHeightCount >= MAX_STALL_CHECKS) stopScrolling();
    } else {
      sameHeightCount = 0;
      lastScrollHeight = currentHeight;
    }
  }, SCROLL_INTERVAL_MS);
}

function stopScrolling() {
  if (scrollTimer !== null) {
    clearInterval(scrollTimer);
    scrollTimer = null;
  }
  window.removeEventListener('wheel', onUserScroll);
  window.removeEventListener('touchmove', stopScrolling);
  lastScrollHeight = 0;
  sameHeightCount = 0;
  setButtonState(false);
}

// 현재 페이지에 맞게 버튼 표시/제거
let lastPath = null;

function init() {
  // 같은 페이지에서 이벤트가 다시 발생해도 진행 중인 스크롤/버튼 상태를 건드리지 않음
  if (location.pathname !== lastPath) {
    lastPath = location.pathname;
    stopScrolling();
  }
  if (isChannelPage()) createFloatingButton();
  else removeFloatingButton();
}

// YouTube SPA 내비게이션 이벤트 (MutationObserver 대체)
document.addEventListener('yt-navigate-finish', init);

if (document.body) init();
else document.addEventListener('DOMContentLoaded', init, { once: true });
