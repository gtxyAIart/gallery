/* ============================================================
   画室 · 页面逻辑
   一般不需要改这个文件，改 data.js 就够了
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 数据兜底 ---------- */
  // data.js 写错了语法，这里会让页面空着而不是整页白屏
  var LIST = (typeof WORKS !== 'undefined' && Array.isArray(WORKS)) ? WORKS : [];
  var TOTAL = LIST.length;

  /* ---------- DOM ---------- */
  var gridEl = document.getElementById('grid');
  var filtersEl = document.getElementById('filters');
  var emptyEl = document.getElementById('empty');
  var emptyHintEl = document.getElementById('emptyHint');
  var resetBtn = document.getElementById('resetBtn');
  var countEl = document.getElementById('count');
  var searchInput = document.getElementById('searchInput');
  var clearBtn = document.getElementById('clearSearch');
  var themeBtn = document.getElementById('themeBtn');
  var galleryView = document.getElementById('galleryView');
  var detailView = document.getElementById('detailView');
  var detailEl = document.getElementById('detail');
  var pagerEl = document.getElementById('pager');
  var backBtn = document.getElementById('backBtn');

  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCaption = document.getElementById('lbCaption');
  var lbClose = document.getElementById('lbClose');

  /* ---------- 图标 ---------- */
  var ICON_FRAME =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/>' +
    '<circle cx="8.6" cy="10" r="1.7"/>' +
    '<path d="M4 16.5l4.8-4.2 3.7 3.2 3.1-2.6L20 16"/></svg>';

  /* ---------- 状态 ---------- */
  var state = { query: '', tag: '全部' };
  var homeScroll = 0;

  /* ============================================================
     主题
     ============================================================ */
  var THEME_KEY = 'huashi-theme';

  function initialTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) { /* 无痕模式下 localStorage 可能不可用 */ }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  document.documentElement.setAttribute('data-theme', initialTheme());

  themeBtn.addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme');
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });

  /* ============================================================
     工具
     ============================================================ */

  function fmtDate(v) {
    if (!v) return '';
    var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? m[1] + '.' + m[2] + '.' + m[3] : String(v);
  }

  // 图片加载失败时自动切成占位块，避免满屏破图
  function attachFallback(img, box) {
    img.addEventListener('error', function () {
      box.classList.add('is-placeholder');
    }, { once: true });
  }

  function placeholderNode(label) {
    var ph = document.createElement('div');
    ph.className = 'ph';
    ph.innerHTML = ICON_FRAME + '<span>' + label + '</span>';
    return ph;
  }

  /* ============================================================
     列表：封面 / 卡片
     ============================================================ */

  function createCover(work) {
    var box = document.createElement('div');
    box.className = 'cover';
    box.style.setProperty('--hue', String(work.hue == null ? 220 : work.hue));

    var img = document.createElement('img');
    img.alt = work.title || '作品图';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 800;
    img.height = 800;
    attachFallback(img, box);

    if (work.cover) {
      img.src = work.cover;
    } else {
      box.classList.add('is-placeholder');
    }

    box.appendChild(img);
    box.appendChild(placeholderNode('作品图'));
    return box;
  }

  function createCard(work, index) {
    var card = document.createElement('a');
    card.className = 'card';
    card.href = '#/work/' + encodeURIComponent(work.id);
    card.style.animationDelay = Math.min(index * 45, 400) + 'ms';

    card.appendChild(createCover(work));

    var body = document.createElement('div');
    body.className = 'card-body';

    var title = document.createElement('h2');
    title.className = 'card-title';
    title.textContent = work.title || '未命名';
    body.appendChild(title);

    var tags = (work.tags || []).slice(0, 2);
    if (tags.length) {
      var tagWrap = document.createElement('div');
      tagWrap.className = 'card-tags';
      tags.forEach(function (t) {
        var s = document.createElement('span');
        s.className = 'tag';
        s.textContent = t;
        tagWrap.appendChild(s);
      });
      body.appendChild(tagWrap);
    }

    var foot = document.createElement('div');
    foot.className = 'card-foot';
    var d = document.createElement('span');
    d.textContent = fmtDate(work.date);
    var t = document.createElement('span');
    t.textContent = work.tool || '';
    foot.appendChild(d);
    foot.appendChild(t);
    body.appendChild(foot);

    card.appendChild(body);
    return card;
  }

  /* ============================================================
     列表：筛选与渲染
     ============================================================ */

  function allTags() {
    var out = [];
    LIST.forEach(function (w) {
      (w.tags || []).forEach(function (t) {
        if (out.indexOf(t) === -1) out.push(t);
      });
    });
    return out;
  }

  function renderFilters() {
    filtersEl.innerHTML = '';
    var tags = ['全部'].concat(allTags());
    tags.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = t;
      btn.setAttribute('aria-pressed', state.tag === t ? 'true' : 'false');
      btn.addEventListener('click', function () {
        if (state.tag === t) return;
        state.tag = t;
        renderFilters();
        renderGrid();
      });
      filtersEl.appendChild(btn);
    });
  }

  function matches(work) {
    var tag = state.tag;
    if (tag !== '全部' && (work.tags || []).indexOf(tag) === -1) return false;

    var q = state.query;
    if (!q) return true;

    var hay = [work.title || '', work.tool || '']
      .concat(work.tags || [])
      .concat(work.desc || [])
      .join(' ')
      .toLowerCase();

    return hay.indexOf(q) !== -1;
  }

  function renderGrid() {
    var items = LIST.filter(matches);

    gridEl.innerHTML = '';

    items.forEach(function (work, i) {
      gridEl.appendChild(createCard(work, i));
    });

    countEl.textContent = String(items.length);

    if (items.length === 0) {
      emptyEl.hidden = false;
      if (TOTAL === 0) {
        emptyHintEl.textContent = '还没有作品。打开 data.js，照着注释里的例子加一条就可以。';
        resetBtn.hidden = true;
      } else if (state.query) {
        emptyHintEl.textContent = '没有找到和「' + state.query + '」相关的作品，换个关键词试试。';
        resetBtn.hidden = false;
      } else {
        emptyHintEl.textContent = '「' + state.tag + '」下还没有作品。';
        resetBtn.hidden = false;
      }
    } else {
      emptyEl.hidden = true;
    }
  }

  /* ---------- 搜索 ---------- */

  searchInput.addEventListener('input', function () {
    state.query = searchInput.value.trim().toLowerCase();
    clearBtn.hidden = state.query === '';
    renderGrid();
  });

  clearBtn.addEventListener('click', function () {
    searchInput.value = '';
    state.query = '';
    clearBtn.hidden = true;
    renderGrid();
    searchInput.focus();
  });

  resetBtn.addEventListener('click', function () {
    searchInput.value = '';
    state.query = '';
    state.tag = '全部';
    clearBtn.hidden = true;
    renderFilters();
    renderGrid();
  });

  /* ============================================================
     详情页
     ============================================================ */

  function createDetailFigure(work, src, i, total) {
    var fig = document.createElement('figure');
    fig.style.setProperty('--hue', String(work.hue == null ? 220 : work.hue));

    var img = document.createElement('img');
    img.alt = work.title + (total > 1 ? ' 第 ' + (i + 1) + ' 张' : '');
    img.loading = i === 0 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', function () {
      fig.classList.add('is-placeholder');
    }, { once: true });

    if (src) {
      img.src = src;
      img.addEventListener('click', function () {
        openLightbox(src, work.title + (total > 1 ? ' · ' + (i + 1) + '/' + total : ''));
      });
    } else {
      fig.classList.add('is-placeholder');
    }

    fig.appendChild(img);
    fig.appendChild(placeholderNode(total > 1 ? '详细图 ' + (i + 1) : '详细图'));
    return fig;
  }

  function renderDetail(id) {
    var idx = -1;
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) { idx = i; break; }
    }
    if (idx === -1) { location.replace('#/'); return; }

    var work = LIST[idx];
    detailEl.innerHTML = '';

    var title = document.createElement('h1');
    title.className = 'detail-title';
    title.textContent = work.title || '未命名';
    detailEl.appendChild(title);

    var meta = document.createElement('div');
    meta.className = 'detail-meta';
    [fmtDate(work.date), work.tool, work.size].forEach(function (v) {
      if (!v) return;
      var s = document.createElement('span');
      s.textContent = v;
      meta.appendChild(s);
    });
    if (meta.childNodes.length) detailEl.appendChild(meta);

    if ((work.tags || []).length) {
      var tagWrap = document.createElement('div');
      tagWrap.className = 'detail-tags';
      work.tags.forEach(function (t) {
        var s = document.createElement('span');
        s.className = 'tag';
        s.textContent = t;
        tagWrap.appendChild(s);
      });
      detailEl.appendChild(tagWrap);
    }

    var gal = (work.gallery && work.gallery.length) ? work.gallery.slice() : [];
    if (gal.length === 0 && work.cover) gal = [work.cover];
    if (gal.length === 0) gal = [null];

    gal.forEach(function (src, i) {
      detailEl.appendChild(createDetailFigure(work, src, i, gal.length));
    });

    if ((work.desc || []).length) {
      var desc = document.createElement('div');
      desc.className = 'detail-desc';
      work.desc.forEach(function (text) {
        var p = document.createElement('p');
        p.textContent = text;
        desc.appendChild(p);
      });
      detailEl.appendChild(desc);
    }

    renderPager(idx);
    document.title = (work.title || '作品') + ' · 画室';
  }

  function renderPager(idx) {
    pagerEl.innerHTML = '';
    if (LIST.length < 2) return;

    var prev = LIST[(idx - 1 + LIST.length) % LIST.length];
    var next = LIST[(idx + 1) % LIST.length];

    [
      { work: prev, label: '上一件', cls: 'prev' },
      { work: next, label: '下一件', cls: 'next' }
    ].forEach(function (item) {
      var a = document.createElement('a');
      a.className = item.cls;
      a.href = '#/work/' + encodeURIComponent(item.work.id);

      var l = document.createElement('span');
      l.className = 'p-label';
      l.textContent = item.label;

      var t = document.createElement('span');
      t.className = 'p-title';
      t.textContent = item.work.title || '未命名';

      a.appendChild(l);
      a.appendChild(t);
      pagerEl.appendChild(a);
    });
  }

  /* ============================================================
     看图放大
     ============================================================ */

  function openLightbox(src, caption) {
    if (typeof lightbox.showModal !== 'function') return;
    lbImg.src = src;
    lbImg.alt = caption || '';
    lbCaption.textContent = caption || '';
    lightbox.showModal();
  }

  lbClose.addEventListener('click', function () { lightbox.close(); });

  // 点击图片以外的区域（背板）关闭
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener('close', function () {
    lbImg.removeAttribute('src');
  });

  /* ============================================================
     路由
     ============================================================ */

  function parseRoute() {
    var h = location.hash || '';
    var m = h.match(/^#\/work\/(.+)$/);
    if (m) return { name: 'detail', id: decodeURIComponent(m[1]) };
    return { name: 'home' };
  }

  function scrollToY(y) {
    // 等一帧，让 DOM 高度先变化完再滚
    requestAnimationFrame(function () { window.scrollTo(0, y); });
  }

  function showHome() {
    detailView.hidden = true;
    galleryView.hidden = false;
    document.title = '画室 · AI 绘画作品集';
    scrollToY(homeScroll);
  }

  function showDetail(id) {
    // 先记位置，再隐藏列表（隐藏后页面变短，scrollY 会被重置）
    if (galleryView.hidden === false) homeScroll = window.scrollY;
    galleryView.hidden = true;
    detailView.hidden = false;
    renderDetail(id);
    scrollToY(0);
  }

  function route() {
    var r = parseRoute();
    if (r.name === 'detail') showDetail(r.id);
    else showHome();
  }

  backBtn.addEventListener('click', function () {
    if (history.length > 1 && location.hash.indexOf('#/work/') === 0) {
      history.back();
    } else {
      location.hash = '#/';
    }
  });

  window.addEventListener('hashchange', route);

  /* ============================================================
     启动
     ============================================================ */

  renderFilters();
  renderGrid();
  route();
})();
