/* 작은숲의 블로그 — 테마 전환, 카테고리 필터, 글 검색 (외부 라이브러리 없음) */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ── GA4 익명 통계 헬퍼 ────────────────────
     태그가 없거나 차단된 환경에서도 오류가 나지 않도록 감싼다.
     개인을 식별할 수 있는 값은 보내지 않고, 어떤 주제·경로를 찾았는지 범주만 남긴다. */
  function gaEvent(action, params) {
    if (typeof window.gtag !== 'function') return;
    try { window.gtag('event', action, params || {}); } catch (e) {}
  }

  /* ── 테마 전환 ────────────────────────────── */
  var themeBtn = document.querySelector('[data-theme-toggle]');

  function isDark() {
    return root.getAttribute('data-theme') === 'dark';
  }

  function paintTheme(dark, persist) {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', dark ? '라이트 모드로 보기' : '다크 모드로 보기');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1115' : '#fbfaf8');
    if (persist) {
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      paintTheme(!isDark(), true);
    });
  }

  // 첫 화면의 테마 상태와 버튼 설명을 맞춥니다(라이트일 때는 별도 표시 없음).
  paintTheme(isDark(), false);

  /* ── 홈: 카테고리 필터 ────────────────────── */
  var filterGroup = document.querySelector('[data-filter-group]');

  if (filterGroup) {
    var chips = Array.prototype.slice.call(filterGroup.querySelectorAll('[data-filter]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-post-list] .post-card'));
    var emptyState = document.querySelector('[data-empty-state]');

    filterGroup.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-filter]');
      if (!chip) return;

      var filter = chip.getAttribute('data-filter');

      chips.forEach(function (item) {
        var on = item === chip;
        item.classList.toggle('is-active', on);
        item.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      var shown = 0;
      cards.forEach(function (card) {
        var cats = (card.getAttribute('data-categories') || '').split('|');
        var match = filter === 'all' || cats.indexOf(filter) !== -1;
        card.hidden = !match;
        if (match) shown += 1;
      });

      if (emptyState) emptyState.hidden = shown !== 0;
      gaEvent('blog_category_filter', { category: filter });
    });
  }

  /* ── 글 검색 ──────────────────────────────── */
  var modal = document.querySelector('[data-search-modal]');
  var input = document.querySelector('[data-search-input]');
  var resultsEl = document.querySelector('[data-search-results]');
  var hintEl = document.querySelector('[data-search-hint]');
  var openBtns = Array.prototype.slice.call(document.querySelectorAll('[data-search-open]'));
  var closeEls = Array.prototype.slice.call(document.querySelectorAll('[data-search-close]'));

  if (!modal || !input || !resultsEl) return;

  var index = null;
  var loading = false;
  var failed = false;
  var defaultHint = hintEl ? hintEl.innerHTML : '';

  function loadIndex() {
    if (index || loading) return;
    loading = true;

    var url = (window.SITE && window.SITE.searchUrl) || '/search.json';

    fetch(url, { credentials: 'omit' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        index = Array.isArray(data) ? data : [];
        loading = false;
        if (!modal.hidden) render();
      })
      .catch(function () {
        loading = false;
        failed = true;
        if (!modal.hidden) render();
      });
  }

  function makeResult(item) {
    var li = document.createElement('li');
    li.className = 'search-result';

    var link = document.createElement('a');
    link.href = item.url;

    var title = document.createElement('span');
    title.className = 'search-result-title';
    title.textContent = item.title || '(제목 없음)';

    var meta = document.createElement('span');
    meta.className = 'search-result-meta';
    meta.textContent = [item.date, (item.categories || []).join(' · ')]
      .filter(Boolean).join('  ·  ');

    link.appendChild(title);
    link.appendChild(meta);
    link.addEventListener('click', function () {
      gaEvent('blog_search_result_click', { link_path: item.url || '' });
    });
    li.appendChild(link);
    return li;
  }

  var searchTimer = null;
  function trackSearch(term, count) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      gaEvent('blog_search', {
        search_term: term.slice(0, 60),
        result_count: count
      });
    }, 900);
  }

  function render() {
    var query = (input.value || '').trim().toLowerCase();

    resultsEl.textContent = '';

    if (failed) {
      if (hintEl) hintEl.textContent = '검색 목록을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.';
      return;
    }

    if (hintEl) hintEl.innerHTML = defaultHint;

    if (!query) return;

    if (!index) {
      if (hintEl) hintEl.textContent = '검색 목록을 불러오는 중…';
      return;
    }

    var found = index.filter(function (item) {
      var haystack = [
        item.title,
        item.excerpt,
        item.content,
        (item.categories || []).join(' '),
        (item.tags || []).join(' ')
      ].join(' ').toLowerCase();
      return haystack.indexOf(query) !== -1;
    }).slice(0, 20);

    if (query.length >= 2) trackSearch(input.value.trim(), found.length);

    if (found.length === 0) {
      var none = document.createElement('li');
      none.className = 'search-result';
      none.innerHTML = '';
      var p = document.createElement('p');
      p.className = 'search-result-meta';
      p.style.padding = '.9rem .8rem';
      p.textContent = '“' + input.value.trim() + '”에 해당하는 글이 없습니다.';
      none.appendChild(p);
      resultsEl.appendChild(none);
      return;
    }

    found.forEach(function (item) {
      resultsEl.appendChild(makeResult(item));
    });
  }

  function openSearch() {
    modal.hidden = false;
    document.body.classList.add('search-open');
    loadIndex();
    render();
    window.setTimeout(function () { input.focus(); }, 30);
  }

  function closeSearch() {
    modal.hidden = true;
    document.body.classList.remove('search-open');
  }

  openBtns.forEach(function (btn) {
    btn.addEventListener('click', openSearch);
  });

  closeEls.forEach(function (el) {
    el.addEventListener('click', closeSearch);
  });

  input.addEventListener('input', render);

  // 첫 검색이 느리지 않도록 한가할 때 미리 불러옵니다.
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadIndex, { timeout: 4000 });
  } else {
    window.setTimeout(loadIndex, 2500);
  }

  document.addEventListener('keydown', function (event) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) ||
      document.activeElement.isContentEditable;

    if (event.key === 'Escape' && !modal.hidden) {
      closeSearch();
      return;
    }

    if ((event.key === '/' && !typing) ||
        ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      openSearch();
    }
  });
})();
