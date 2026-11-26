/* =========================================================
   HTNS 메인 시안 C — main-c.js (라이브러리 없음, 순수 JS)
   1. 헤더  2. 히어로 확대  3. 등장 애니메이션  4. 숫자 카운트업  5. 경로선
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hd = document.getElementById('hd');
  var hero = document.querySelector('.hero');
  var media = document.getElementById('heroMedia');
  var toTop = document.querySelector('.to-top');

  /* ── 1. 헤더: 히어로를 지나면 흰 배경, 아래로 스크롤하면 숨김 ── */
  var lastY = window.scrollY;
  function updateHeader() {
    var y = window.scrollY;
    var pastHero = hero ? y > hero.offsetHeight - hd.offsetHeight : y > 10;
    hd.classList.toggle('is-solid', pastHero);
    if (toTop) toTop.classList.toggle('is-show', y > window.innerHeight);
    if (!hd.classList.contains('is-open')) {
      hd.classList.toggle('is-hidden', y > lastY && y > 300);
    }
    lastY = y;
  }

  var burger = hd.querySelector('.hd__burger');
  burger.addEventListener('click', function () {
    var open = hd.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  hd.querySelectorAll('.hd__menu a').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!hd.classList.contains('is-open')) return;
      hd.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', '메뉴 열기');
      document.body.style.overflow = '';
    });
  });

  /* ── 2. 히어로: 스크롤에 맞춰 카드 → 화면 전체로 확대 (화면 고정 없음) ── */
  // --p: 0 = 카드 상태, 1 = 화면 꽉 참. 이미지 윗변이 헤더 아래에 닿으면 1이 됨
  function updateHero() {
    if (!media) return;
    if (reduce) { media.style.setProperty('--p', 1); return; }
    var start = media.offsetTop - hd.offsetHeight;
    var p = start > 0 ? Math.min(Math.max(window.scrollY / start, 0), 1) : 1;
    media.style.setProperty('--p', p.toFixed(3));
  }

  /* ── 3. 등장 애니메이션: 0.35초, 12px (CSS --dur-enter, --move-enter) ── */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── 4. 숫자 카운트업 ──
     <b data-count="120">—</b> 처럼 data-count에 숫자를 넣으면 화면에 들어올 때 0부터 올라감.
     data-count가 비어 있으면 "—" 그대로 둠 (실제 수치 확인 전). */
  function formatNum(n) { return Math.round(n).toLocaleString('ko-KR'); }
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;
    if (reduce) { el.textContent = formatNum(target); return; }
    var dur = 1200, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / dur, 1);
      el.textContent = formatNum(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: .6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  /* ── 서비스 목록: 항목에 마우스·포커스가 가면 오른쪽 사진 자리 설명이 바뀜 ── */
  var svcPhoto = document.getElementById('svcPhoto');
  document.querySelectorAll('.svc').forEach(function (a, i, all) {
    if (i === 0) a.classList.add('is-active');
    function show() {
      all.forEach(function (o) { o.classList.toggle('is-active', o === a); });
      if (svcPhoto) svcPhoto.textContent = a.getAttribute('data-photo');
      // 실제 사진으로 바꾸면: 미리보기 <img>의 src를 data-photo 경로로 교체
    }
    a.addEventListener('mouseenter', show);
    a.addEventListener('focus', show);
  });

  /* ── 5. 경로선: 히어로 아래에서 CTA까지 선이 스크롤에 맞춰 그려지고, 섹션마다 점(거점)이 켜짐 ──
     점 위치는 [data-node]가 붙은 요소(섹션 라벨)의 높이를 따름 */
  var route = document.querySelector('.route');
  var routeFill = route && route.querySelector('.route__fill');
  var nodes = [];
  var routeTop = 0, routeH = 0;

  function mainTop() {
    return document.getElementById('main').getBoundingClientRect().top + window.scrollY;
  }

  function layoutRoute() {
    if (!route) return;
    var mt = mainTop();
    var end = document.querySelector('[data-route-end]');
    routeTop = hero ? hero.offsetTop + hero.offsetHeight - mt : 0;
    var endY = end ? end.getBoundingClientRect().top + window.scrollY - mt : document.getElementById('main').offsetHeight;
    routeH = Math.max(endY - routeTop, 0);
    route.style.top = routeTop + 'px';
    route.style.height = routeH + 'px';

    nodes.forEach(function (n) { n.dot.remove(); });
    nodes = [];
    document.querySelectorAll('[data-node]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      var y = r.top + window.scrollY - mt + r.height / 2 - routeTop;
      if (y < 0 || y > routeH) return;
      var dot = document.createElement('i');
      dot.className = 'route__node';
      dot.style.top = y + 'px';
      route.appendChild(dot);
      nodes.push({ dot: dot, y: y });
    });
  }

  function updateRoute() {
    if (!route || !routeH) return;
    // 화면 60% 지점까지 선이 그려짐
    var drawn = window.scrollY + window.innerHeight * 0.6 - (mainTop() + routeTop);
    var k = reduce ? 1 : Math.min(Math.max(drawn / routeH, 0), 1);
    routeFill.style.setProperty('--route', k.toFixed(4));
    nodes.forEach(function (n) { n.dot.classList.toggle('is-on', reduce || drawn >= n.y); });
  }

  /* ── 스크롤·크기 변경 ── */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      updateHeader(); updateHero(); updateRoute();
      ticking = false;
    });
  }
  function onResize() { layoutRoute(); onScroll(); }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', onResize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
  onResize();
})();
