const BTN_ID = 'yt-auto-scroll-btn';
const SCROLL_INTERVAL_MS = 500;
const MAX_STALL_CHECKS = 10; // 약 5초 동안 높이 변화가 없으면 바닥으로 간주

let scrollTimer = null;
let lastScrollHeight = 0;
let sameHeightCount = 0;

// SVG Icons
const ICON_ARROW_DOWN = `<svg class="yt-as-icon" viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>`;
const ICON_STOP = `<svg class="yt-as-icon" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>`;

function getButton() {
  return document.getElementById(BTN_ID);
}

function setButtonState(scrolling) {
  const btn = getButton();
  if (!btn) return;
  if (btn.classList.contains('scrolling') === scrolling && btn.firstChild) return;
  btn.innerHTML = scrolling ? ICON_STOP : ICON_ARROW_DOWN;
  btn.classList.toggle('scrolling', scrolling);
  btn.setAttribute('data-tooltip', scrolling ? 'Stop Scrolling' : 'Scroll to Bottom');
}

// 같은 id의 버튼이 둘 이상 남아 있으면 첫 번째만 남기고 제거
function dedupeButtons() {
  const all = document.querySelectorAll('#' + BTN_ID);
  for (let i = 1; i < all.length; i++) all[i].remove();
}

function createFloatingButton() {
  dedupeButtons();
  if (getButton()) {
    setButtonState(scrollTimer !== null); // 기존 버튼의 아이콘/상태도 현재 상태에 맞춤
    return;
  }
  if (!document.body) return;
  const btn = document.createElement('button');
  btn.id = BTN_ID;
  btn.addEventListener('click', toggleScroll);
  document.body.appendChild(btn);
  setButtonState(scrollTimer !== null); // 재생성되더라도 현재 스크롤 상태를 반영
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

  // 사용자가 휠을 위로 올리면 자동 스크롤 중단
  window.addEventListener('wheel', onUserScroll, { passive: true });

  scrollTimer = setInterval(() => {
    dedupeButtons();
    setButtonState(true); // 아이콘이 어긋나도 매 틱마다 ■로 복구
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
  lastScrollHeight = 0;
  sameHeightCount = 0;
  setButtonState(false);
}

// 모든 YouTube 페이지에서 버튼 표시
let lastPath = null;

function init() {
  // 같은 페이지에서 이벤트가 다시 발생해도 진행 중인 스크롤/버튼 상태를 건드리지 않음
  if (location.pathname !== lastPath) {
    lastPath = location.pathname;
    stopScrolling();
  }
  createFloatingButton();
}

// YouTube SPA 내비게이션 이벤트 (MutationObserver 대체)
document.addEventListener('yt-navigate-finish', init);

if (document.body) init();
else document.addEventListener('DOMContentLoaded', init, { once: true });
