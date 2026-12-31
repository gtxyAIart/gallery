/* ============================================================
   攻藤新一 AIart · 页面逻辑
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
  var searchBtn = document.getElementById('searchBtn');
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

  var qrDialog = document.getElementById('qrDialog');
  var qrImg = document.getElementById('qrImg');
  var qrCaption = document.getElementById('qrCaption');
  var qrClose = document.getElementById('qrClose');

  var cartFab = document.getElementById('cartFab');
  var cartCountEl = document.getElementById('cartCount');
  var cartTotalEl = document.getElementById('cartTotal');
  var cartDialog = document.getElementById('cartDialog');
  var cartClose = document.getElementById('cartClose');
  var cartListEl = document.getElementById('cartList');
  var cartNoneEl = document.getElementById('cartNone');
  var cartFootEl = document.getElementById('cartFoot');
  var cartNoteEl = document.getElementById('cartNote');
  var cartPromoEl = document.getElementById('cartPromo');
  var cartSumCountEl = document.getElementById('cartSumCount');
  var cartSumTotalEl = document.getElementById('cartSumTotal');
  var cartClearBtn = document.getElementById('cartClear');
  var cartCopyBtn = document.getElementById('cartCopy');

  /* ---------- 图标 ---------- */
  var ICON_FRAME =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/>' +
    '<circle cx="8.6" cy="10" r="1.7"/>' +
    '<path d="M4 16.5l4.8-4.2 3.7 3.2 3.1-2.6L20 16"/></svg>';

  var ICON_AI =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M11 3.5l1.6 4.2 4.2 1.6-4.2 1.6L11 15.1l-1.6-4.2L5.2 9.3l4.2-1.6z"/>' +
    '<path d="M18 15.2l.75 2.05L20.8 18l-2.05.75L18 20.8l-.75-2.05L15.2 18l2.05-.75z"/></svg>';

  var ICON_PLUS =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" ' +
    'stroke-linecap="round" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>';

  var ICON_CHECK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 12.6l4.3 4.3L19 7.2"/></svg>';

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
     图片：清单 / 尺寸 / 失败兜底
     ------------------------------------------------------------
     images.manifest.js 由 tools/optimize.py 生成，记录每张图的 WebP
     缩略图和大图路径。没有这个文件页面照样能用，只是直接加载原图。
     ============================================================ */

  var MANIFEST =
    (typeof IMG_MANIFEST !== 'undefined' && IMG_MANIFEST && typeof IMG_MANIFEST === 'object')
      ? IMG_MANIFEST
      : {};

  // 栅格每格的实际宽度，让浏览器按屏幕挑合适尺寸的缩略图
  var THUMB_SIZES =
    '(min-width: 1180px) 220px, (min-width: 900px) 24vw, ' +
    '(min-width: 620px) 31vw, 46vw';

  function manifestKey(p) {
    return String(p || '').replace(/^\.?\//, '');
  }

  function entryFor(src) {
    var m = MANIFEST[manifestKey(src)];
    return (m && typeof m === 'object') ? m : null;
  }

  // "2048 × 2048" → { w: 2048, h: 2048 }，用于占住位置避免布局抖动
  function dimsFrom(work) {
    var m = String((work && work.size) || '').match(/(\d+)\s*[×xX]\s*(\d+)/);
    return m ? { w: parseInt(m[1], 10), h: parseInt(m[2], 10) } : null;
  }

  function isAI(work) {
    return !work || work.ai !== false;
  }

  // 加载失败：先退回原图，原图也挂掉才切成占位块，避免满屏破图
  function attachFallback(img, box) {
    img.addEventListener('error', function onError() {
      var fallback = img.getAttribute('data-fallback');
      if (fallback && img.getAttribute('data-retried') !== '1') {
        img.setAttribute('data-retried', '1');
        // 不摘掉 srcset 的话，浏览器还会按 srcset 重新挑那张 404 的图
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.src = fallback;
        return;
      }
      img.removeEventListener('error', onError);
      box.classList.add('is-placeholder');
    });
  }

  /* kind: 'thumb' 列表缩略图 / 'view' 详情图 / 'full' 灯箱大图 */
  function makeImage(src, kind, opts) {
    opts = opts || {};

    var entry = entryFor(src);
    var dims = dimsFrom(opts.work) || {};
    var img = document.createElement('img');

    img.alt = opts.alt || '作品图';
    img.loading = opts.eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    if (opts.eager) img.setAttribute('fetchpriority', 'high');
    img.width = (entry && entry.w) || dims.w || 800;
    img.height = (entry && entry.h) || dims.h || 800;

    if (opts.box) attachFallback(img, opts.box);

    if (!src) return img;

    // 原图留着兜底：WebP 万一缺失，自动回落到 jpg/png
    img.setAttribute('data-fallback', src);

    if (kind === 'thumb' && entry && entry.thumb && entry.thumb.length) {
      img.srcset = entry.thumb.map(function (t) {
        return t[1] + ' ' + t[0] + 'w';
      }).join(', ');
      img.sizes = opts.sizes || THUMB_SIZES;
      img.src = entry.thumb[entry.thumb.length - 1][1];
      return img;
    }

    if (entry) {
      var derived = (kind === 'full' ? entry.full : entry.view) || entry.view;
      if (derived) {
        img.src = derived;
        return img;
      }
    }

    img.src = src;
    return img;
  }

  function aiBadge() {
    var badge = document.createElement('span');
    badge.className = 'ai-badge';
    badge.textContent = 'AI 生成';
    return badge;
  }

  function placeholderNode(label) {
    var ph = document.createElement('div');
    ph.className = 'ph';
    ph.innerHTML = ICON_FRAME + '<span>' + label + '</span>';
    return ph;
  }

  /* ============================================================
     购物车
     ------------------------------------------------------------
     纯前端，只记作品 id：价格按 data.js 里 SITE.prices 现算，
     刷新后靠 localStorage 记住。没有任何下单 / 付款流程。
     ============================================================ */

  var CART_KEY = 'huashi-cart';
  var PRICES = (typeof SITE !== 'undefined' && SITE && SITE.prices) ? SITE.prices : {};

  function workById(id) {
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return LIST[i];
    }
    return null;
  }

  // 作品的单价：先看 tags 里有没有哪个系列在 prices 里挂了价，没有就返回 null
  function workPrice(work) {
    if (!work) return null;
    if (typeof work.price === 'number') return work.price;
    var tags = work.tags || [];
    for (var i = 0; i < tags.length; i++) {
      if (typeof PRICES[tags[i]] === 'number') return PRICES[tags[i]];
    }
    return null;
  }

  function workSeries(work) {
    var tags = (work && work.tags) || [];
    for (var i = 0; i < tags.length; i++) {
      if (typeof PRICES[tags[i]] === 'number') return tags[i];
    }
    return '';
  }

  function priceText(p) {
    return typeof p === 'number' ? '¥' + p : '价格待定';
  }

  var cart = (function () {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      var out = [];
      raw.forEach(function (id) {
        if (typeof id === 'string' && workById(id) && out.indexOf(id) === -1) out.push(id);
      });
      return out;
    } catch (e) {
      return [];
    }
  })();

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  function inCart(id) { return cart.indexOf(id) !== -1; }

  function cartTotal() {
    var sum = 0;
    cart.forEach(function (id) {
      var p = workPrice(workById(id));
      if (typeof p === 'number') sum += p;
    });
    return sum;
  }

  function addCart(id) {
    if (!id || inCart(id)) return;
    cart.push(id);
    saveCart();
    updateCart();
  }

  function removeCart(id) {
    var i = cart.indexOf(id);
    if (i === -1) return;
    cart.splice(i, 1);
    saveCart();
    updateCart();
  }

  // 卡片上的圆形「+」和详情页的文字按钮都带这个类，状态在同一个地方同步
  function syncCartButtons() {
    var btns = document.querySelectorAll('.js-cart-toggle');
    Array.prototype.forEach.call(btns, function (btn) {
      var on = inCart(btn.getAttribute('data-cart-id'));
      btn.classList.toggle('is-in', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (btn.getAttribute('data-variant') === 'text') {
        btn.textContent = on ? '已加入 · 点此移除' : '加入购物车';
      } else {
        btn.innerHTML = on ? ICON_CHECK : ICON_PLUS;
      }
    });
  }

  function cartItemNode(work) {
    var price = workPrice(work);
    var series = workSeries(work);

    var li = document.createElement('li');
    li.className = 'cart-item';

    var href = '#/work/' + encodeURIComponent(work.id);

    var link = document.createElement('a');
    link.className = 'cart-thumb';
    link.href = href;
    link.tabIndex = -1;
    link.setAttribute('aria-hidden', 'true');

    var box = document.createElement('div');
    box.className = 'cart-thumb-box';
    box.style.setProperty('--hue', String(work.hue == null ? 220 : work.hue));
    box.appendChild(makeImage(work.cover, 'thumb', {
      alt: '', box: box, work: work, sizes: '80px'
    }));
    box.appendChild(placeholderNode('图'));
    link.appendChild(box);

    var info = document.createElement('div');
    info.className = 'cart-info';

    var name = document.createElement('a');
    name.className = 'cart-name';
    name.href = href;
    name.textContent = work.title || '未命名';

    var meta = document.createElement('span');
    meta.className = 'cart-meta';
    meta.textContent = series || '未归系列';

    info.appendChild(name);
    info.appendChild(meta);

    var amount = document.createElement('span');
    amount.className = 'cart-price';
    amount.textContent = priceText(price);

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'cart-del';
    del.setAttribute('data-cart-id', work.id);
    del.setAttribute('aria-label', '把「' + (work.title || '这件作品') + '」移出购物车');
    del.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    li.appendChild(link);
    li.appendChild(info);
    li.appendChild(amount);
    li.appendChild(del);
    return li;
  }

  function renderCartList() {
    if (!cartListEl) return;
    cartListEl.innerHTML = '';
    cart.forEach(function (id) {
      var w = workById(id);
      if (w) cartListEl.appendChild(cartItemNode(w));
    });
  }

  function updateCart() {
    var n = cart.length;
    var total = cartTotal();

    if (cartCountEl) {
      cartCountEl.textContent = String(n);
      cartCountEl.hidden = n === 0;
    }
    if (cartTotalEl) cartTotalEl.textContent = '¥' + total;
    if (cartFab) cartFab.classList.toggle('is-empty', n === 0);

    if (cartSumCountEl) cartSumCountEl.textContent = String(n);
    if (cartSumTotalEl) cartSumTotalEl.textContent = '¥' + total;
    if (cartFootEl) cartFootEl.hidden = n === 0;
    if (cartNoneEl) cartNoneEl.hidden = n !== 0;

    renderCartList();
    syncCartButtons();
  }

  function openCart() {
    updateCart();
    if (!cartDialog) return;
    if (typeof cartDialog.showModal === 'function') cartDialog.showModal();
    else cartDialog.setAttribute('open', '');
    // 焦点落在面板本身，别默认跳到关闭按钮（会顶出一个焦点框）
    var panel = cartDialog.querySelector('.cart-panel');
    if (panel && typeof panel.focus === 'function') panel.focus();
  }

  function closeCart() {
    if (!cartDialog) return;
    if (typeof cartDialog.close === 'function') cartDialog.close();
    else cartDialog.removeAttribute('open');
  }

  function cartText() {
    var lines = ['攻藤新一 AIart · 购物车清单', ''];
    cart.forEach(function (id, i) {
      var w = workById(id);
      if (!w) return;
      lines.push((i + 1) + '. ' + (w.title || '未命名') + '　' + priceText(workPrice(w)));
    });
    lines.push('');
    lines.push('合计 ' + cart.length + ' 件：¥' + cartTotal());
    lines.push('（本站不能在线付款，加微信 / QQ 联系我购买）');
    return lines.join('\n');
  }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  // 所有「加购 / 取消」按钮走同一个委托，卡片重渲染也不用重新绑定
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.js-cart-toggle') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var id = btn.getAttribute('data-cart-id');
    if (inCart(id)) removeCart(id);
    else addCart(id);
  });

  // 抽屉里每条自带的移除按钮
  if (cartListEl) {
    cartListEl.addEventListener('click', function (e) {
      var del = e.target.closest ? e.target.closest('.cart-del') : null;
      if (!del) return;
      removeCart(del.getAttribute('data-cart-id'));
    });

    // 点标题 / 缩略图去详情页，顺手把抽屉关掉
    cartListEl.addEventListener('click', function (e) {
      var go = e.target.closest ? e.target.closest('.cart-thumb, .cart-name') : null;
      if (go) closeCart();
    });
  }

  if (cartFab) cartFab.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);

  if (cartDialog) {
    cartDialog.addEventListener('click', function (e) {
      if (e.target === cartDialog) closeCart();
    });
  }

  if (cartNoteEl) {
    cartNoteEl.textContent = (typeof SITE !== 'undefined' && SITE && SITE.cartNote)
      ? SITE.cartNote
      : '本站只帮你算总价，不能在线付款。确认后从上方联系方式找我购买。';
  }

  // 优惠提示：和上面的说明分开一行，单独用强调色，方便一眼看到
  if (cartPromoEl) {
    var promo = (typeof SITE !== 'undefined' && SITE) ? SITE.cartPromo : '';
    if (promo) {
      cartPromoEl.textContent = promo;
      cartPromoEl.hidden = false;
    } else {
      cartPromoEl.hidden = true;
    }
  }

  var clearArmed = 0;
  if (cartClearBtn) {
    cartClearBtn.addEventListener('click', function () {
      if (cart.length === 0) return;
      var now = Date.now();
      if (now - clearArmed > 2500) {
        clearArmed = now;
        cartClearBtn.textContent = '再点一次清空';
        cartClearBtn.classList.add('is-armed');
        window.setTimeout(function () {
          if (Date.now() - clearArmed >= 2400) {
            cartClearBtn.textContent = '清空';
            cartClearBtn.classList.remove('is-armed');
          }
        }, 2600);
        return;
      }
      cart = [];
      saveCart();
      updateCart();
      cartClearBtn.textContent = '清空';
      cartClearBtn.classList.remove('is-armed');
    });
  }

  if (cartCopyBtn) {
    cartCopyBtn.addEventListener('click', function () {
      if (cart.length === 0) return;
      var old = cartCopyBtn.textContent;
      copyText(cartText(), function () {
        cartCopyBtn.textContent = '已复制，去发给我吧';
        cartCopyBtn.classList.add('is-done');
        window.setTimeout(function () {
          cartCopyBtn.textContent = old;
          cartCopyBtn.classList.remove('is-done');
        }, 2200);
      });
    });
  }

  /* ============================================================
     列表：封面 / 卡片
     ============================================================ */

  function createCover(work, eager) {
    var box = document.createElement('div');
    box.className = 'cover';
    box.style.setProperty('--hue', String(work.hue == null ? 220 : work.hue));

    var img = makeImage(work.cover, 'thumb', {
      alt: work.title || '作品图',
      box: box,
      work: work,
      eager: !!eager
    });

    if (!work.cover) box.classList.add('is-placeholder');

    box.appendChild(img);
    box.appendChild(placeholderNode('作品图'));
    if (isAI(work)) box.appendChild(aiBadge());
    return box;
  }

  function createCard(work, index) {
    var card = document.createElement('article');
    card.className = 'card';
    card.style.animationDelay = Math.min(index * 45, 400) + 'ms';

    // 整张卡片是一个链接（铺满的 .card-link），加购按钮浮在它上面，
    // 这样按钮不用嵌在 <a> 里，点加号也不会顺手跳详情页
    var link = document.createElement('a');
    link.className = 'card-link';
    link.href = '#/work/' + encodeURIComponent(work.id);
    link.setAttribute('aria-label', (work.title || '作品') + '，查看详情');

    link.appendChild(createCover(work, index === 0));

    var body = document.createElement('div');
    body.className = 'card-body';

    var title = document.createElement('h2');
    title.className = 'card-title';
    title.textContent = work.title || '未命名';
    body.appendChild(title);

    // 卡片上显示全部标签；标签多了会自动换行，不截断
    var tags = work.tags || [];
    if (tags.length) {
      var tagWrap = document.createElement('div');
      tagWrap.className = 'card-tags';
      tags.forEach(function (t) {
        var s = document.createElement('span');
        s.className = 'tag';
        s.textContent = tagLabel(t);
        tagWrap.appendChild(s);
      });
      body.appendChild(tagWrap);
    }

    link.appendChild(body);
    card.appendChild(link);

    var addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'cart-add js-cart-toggle';
    addBtn.setAttribute('data-cart-id', work.id);
    addBtn.setAttribute('data-variant', 'icon');
    addBtn.setAttribute('aria-pressed', 'false');
    addBtn.setAttribute('aria-label', '把「' + (work.title || '这件作品') + '」加入购物车');
    addBtn.innerHTML = ICON_PLUS;
    card.appendChild(addBtn);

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

  /* ---------- 开头界面 ---------- */

  function introCard(item, big) {
    var isLink = !!item.href;
    var isQr = !isLink && !!item.qr;
    var el = document.createElement(isLink ? 'a' : (isQr ? 'button' : 'div'));
    el.className = 'icard' + (big ? ' icard-lg' : '') +
      (item.brand ? ' icard-brand icard--' + item.brand : '');
    if (isLink) {
      el.href = item.href;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
      el.setAttribute('aria-label',
        (item.label || '') + ' ' + (item.value || '') + '（新窗口打开）');
    } else if (isQr) {
      el.type = 'button';
      el.setAttribute('aria-label',
        (item.label || '') + ' ' + (item.value || '') + '，查看二维码');
      el.addEventListener('click', function () { openQr(item); });
    }

    var k = document.createElement('span');
    k.className = 'icard-k';
    // 标题里如果有中文括号，括号部分压暗一档、另起一行，别跟主标题抢
    var labelText = item.label || '';
    var pCut = labelText.indexOf('（');
    if (pCut > 0) {
      k.appendChild(document.createTextNode(labelText.slice(0, pCut)));
    } else {
      k.appendChild(document.createTextNode(labelText));
    }

    // 群名后面的存量徽标，比如「目前 2400+ 张图」；没配就不渲染
    if (item.count) {
      var kCount = document.createElement('span');
      kCount.className = 'icard-count';
      kCount.textContent = item.count;
      k.appendChild(kCount);
    }

    if (pCut > 0) {
      var kSub = document.createElement('span');
      kSub.className = 'icard-k-sub';
      kSub.textContent = labelText.slice(pCut);
      k.appendChild(kSub);
    }

    var v = document.createElement('span');
    v.className = 'icard-v';
    v.textContent = item.value || '';

    el.appendChild(k);
    el.appendChild(v);

    if (item.note) {
      var note = document.createElement('span');
      note.className = 'icard-note';
      note.textContent = item.note;
      el.appendChild(note);
    }

    // 卡片底部统一加一行小字：能点的写清楚点下去会发生什么
    if (item.brand || isQr) {
      var canClick = isLink || isQr;
      var customText = !!item.cta;
      var cta = document.createElement('span');
      cta.className = 'icard-cta' +
        (canClick ? '' : (customText ? ' icard-cta--hint' : ' icard-cta--off')) +
        (item.brand ? '' : ' icard-cta--qr');
      cta.appendChild(document.createTextNode(
        item.cta || (isQr ? '点击看二维码' : (isLink ? '点击跳转' : '链接待补充'))));
      if (canClick) {
        var ctaArrow = document.createElement('span');
        ctaArrow.className = 'icard-cta-arrow';
        ctaArrow.setAttribute('aria-hidden', 'true');
        ctaArrow.textContent = '↗';
        cta.appendChild(ctaArrow);
      }
      el.appendChild(cta);
    }

    // 平台卡片用底部小字代替右上角圆圈，避免两个箭头重复
    if (isLink && !item.brand) {
      var arrow = document.createElement('span');
      arrow.className = 'icard-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      el.appendChild(arrow);
    }
    return el;
  }

  function introSection(title, cards, mod) {
    var sec = document.createElement('section');
    sec.className = 'intro-sec';

    var h = document.createElement('h2');
    h.className = 'intro-label';
    // 标题里如果有中文括号，括号部分缩成小字当操作提示（如「（点击卡片跳转页面）」）
    var pCut = title.indexOf('（');
    if (pCut > 0) {
      h.appendChild(document.createTextNode(title.slice(0, pCut)));
      var hint = document.createElement('span');
      hint.className = 'sec-hint';
      hint.textContent = title.slice(pCut);
      h.appendChild(hint);
    } else {
      h.textContent = title;
    }
    sec.appendChild(h);

    var row = document.createElement('div');
    row.className = 'intro-cards' + (mod ? ' intro-cards--' + mod : '');
    cards.forEach(function (c) { row.appendChild(c); });
    sec.appendChild(row);
    return sec;
  }

  function renderIntro() {
    var el = document.getElementById('intro');
    if (!el || typeof SITE === 'undefined' || !SITE) return;

    // 左上角小标签
    var chip = document.createElement('p');
    chip.className = 'intro-chip';
    var dot = document.createElement('i');
    dot.setAttribute('aria-hidden', 'true');
    chip.appendChild(dot);
    chip.appendChild(document.createTextNode(SITE.tagline || ''));
    el.appendChild(chip);

    // 大字标题
    var h1 = document.createElement('h1');
    h1.className = 'intro-title';
    h1.appendChild(document.createTextNode(SITE.name || ''));
    if (SITE.nameAccent) {
      var acc = document.createElement('span');
      acc.className = 'intro-accent';
      acc.textContent = ' ' + SITE.nameAccent;
      h1.appendChild(acc);
    }
    el.appendChild(h1);

    // 一句话介绍（留空则不显示）
    if (SITE.intro) {
      var lede = document.createElement('p');
      lede.className = 'intro-lede';
      lede.textContent = SITE.intro;
      el.appendChild(lede);
    }

    // 发货方式提示：压在「联系方式」上方，橙色大字（留空则不显示）
    if (SITE.shipping) {
      var ship = document.createElement('p');
      ship.className = 'intro-ship';
      ship.textContent = SITE.shipping;
      el.appendChild(ship);
    }

    // 发货方式下面那行声明：字号跟着「联系方式」标题走，颜色压一档（留空则不显示）
    if (SITE.nsfwNote) {
      var nsfw = document.createElement('p');
      nsfw.className = 'intro-nsfw';
      nsfw.textContent = SITE.nsfwNote;
      el.appendChild(nsfw);
    }

    // 联系方式上方那行提醒：颜色同发货提示（橙色），字号同 nsfwNote（留空则不显示）
    if (SITE.priceNote) {
      var pnote = document.createElement('p');
      pnote.className = 'intro-price-note';
      pnote.textContent = SITE.priceNote;
      el.appendChild(pnote);
    }

    if ((SITE.contacts || []).length) {
      el.appendChild(introSection('联系方式（点击卡片弹出二维码）', SITE.contacts.map(function (c) {
        return introCard(c, true);
      }), 'wide'));
    }

    if ((SITE.membership || []).length) {
      el.appendChild(introSection('成为发电会员', SITE.membership.map(function (m) {
        return introCard(m, true);
      }), 'wide'));
    }

    // 会员说明：紧跟在金色卡片下面，一段一条
    // 每项可以是字符串，也可以是 { text, tone }，tone 用来强调某一段
    if ((SITE.membershipNote || []).length) {
      var terms = document.createElement('div');
      terms.className = 'member-terms';
      SITE.membershipNote.forEach(function (item) {
        var p = document.createElement('p');
        if (item && typeof item === 'object') {
          p.textContent = item.text || '';
          if (item.tone === 'strong') p.className = 'is-strong';
          else if (item.tone === 'warn') p.className = 'is-warn';
        } else {
          p.textContent = item;
        }
        terms.appendChild(p);
      });
      el.appendChild(terms);
    }
  }

  /* 筛选栏要显示的标签。
     SITE.filters 有就用它（顺序、文案完全按配置来）；
     没配就退回「从所有作品里自动收集」，保持旧行为。
     配置项可以是字符串，也可以是 { label, tag }：
     label 是按钮上显示的字，tag 是它去匹配作品 tags 用的值。 */
  function filterDefs() {
    var list = (typeof SITE !== 'undefined' && SITE && SITE.filters) || null;
    if (list && list.length) {
      return list.map(function (f) {
        if (typeof f === 'string') return { label: f, tag: f };
        return { label: f.label || f.tag, tag: f.tag || f.label };
      });
    }
    return allTags().map(function (t) { return { label: t, tag: t }; });
  }

  /* 作品标签的显示文案。
     筛选栏里给某个 tag 配了 label 的（比如 B系列 → B系列8元），
     卡片和详情页上的标签也显示同一个文案，两处就不会打架。
     没配过的 tag（原神、莱欧斯利这类）原样显示。 */
  var TAG_LABEL_MAP = null;

  function tagLabel(tag) {
    if (!TAG_LABEL_MAP) {
      TAG_LABEL_MAP = {};
      filterDefs().forEach(function (d) {
        if (!TAG_LABEL_MAP[d.tag]) TAG_LABEL_MAP[d.tag] = d.label;
      });
    }
    return TAG_LABEL_MAP[tag] || tag;
  }

  function renderFilters() {
    filtersEl.innerHTML = '';
    var defs = [{ label: '全部', tag: '全部' }].concat(filterDefs());
    defs.forEach(function (d) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = d.label;
      btn.setAttribute('aria-pressed', state.tag === d.tag ? 'true' : 'false');
      btn.addEventListener('click', function () {
        if (state.tag === d.tag) return;
        state.tag = d.tag;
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

    // 标签的显示文案也进搜索词，搜「B系列8元」同样能命中
    var hay = [work.title || '', work.tool || '']
      .concat(work.tags || [])
      .concat((work.tags || []).map(tagLabel))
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

    // 筛选 / 搜索会重建卡片，已加入的作品要重新点亮加号
    syncCartButtons();

    if (countEl) countEl.textContent = String(items.length);

    if (items.length === 0) {
      emptyEl.hidden = false;
      if (TOTAL === 0) {
        emptyHintEl.textContent = '还没有作品。打开 data.js，照着注释里的例子加一条就可以。';
        resetBtn.hidden = true;
      } else if (state.query) {
        emptyHintEl.textContent = '没有找到和「' + state.query + '」相关的作品，换个关键词试试。';
        resetBtn.hidden = false;
      } else {
        emptyHintEl.textContent = '「' + tagLabel(state.tag) + '」下还没有作品。';
        resetBtn.hidden = false;
      }
    } else {
      emptyEl.hidden = true;
    }
  }

  /* ---------- 搜索 ---------- */

  // 窄屏输入框只有 120 多像素宽，长提示词会被截掉半个字，
  // 所以手机上换成等义的短提示词，宽屏保持完整的一句
  var narrowMq = window.matchMedia('(max-width: 560px)');
  function applySearchPlaceholder() {
    var text = narrowMq.matches ? '搜索角色' : '搜索喜欢的角色';
    if (searchInput.placeholder !== text) {
      searchInput.placeholder = text;
      searchInput.setAttribute('aria-label', text);
    }
  }
  applySearchPlaceholder();
  if (narrowMq.addEventListener) narrowMq.addEventListener('change', applySearchPlaceholder);

  searchInput.addEventListener('input', function () {
    state.query = searchInput.value.trim().toLowerCase();
    clearBtn.hidden = state.query === '';
    renderGrid();
  });

  // 搜索按钮：输入时本来就已经实时筛了，这里负责「按下确认」的动作
  // —— 收起手机键盘，并把结果列表带回视野
  if (searchBtn) {
    searchBtn.addEventListener('click', function () {
      state.query = searchInput.value.trim().toLowerCase();
      clearBtn.hidden = state.query === '';
      renderGrid();
      searchInput.blur();
      if (state.query) {
        var y = gridEl.getBoundingClientRect().top + window.pageYOffset - 88;
        scrollToY(Math.max(0, y));
      }
    });
  }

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

    var caption = work.title + (total > 1 ? ' · ' + (i + 1) + '/' + total : '');

    // 三种 / 四种对比拼图这类超宽图：手机上整幅缩小会看不清，
    // 改成「按 760px 宽渲染 + 容器横向滚动」，手指左右滑即可看细节
    var entry = entryFor(src);
    var isWide = !!(entry && entry.w && entry.h && entry.w / entry.h >= 1.5);
    if (isWide) fig.classList.add('is-wide');

    var img = makeImage(src, 'view', {
      alt: work.title + (total > 1 ? ' 第 ' + (i + 1) + ' 张' : ''),
      box: fig,
      work: work,
      eager: i === 0
    });

    if (src) {
      img.addEventListener('click', function () {
        openLightbox(src, caption);
      });
    } else {
      fig.classList.add('is-placeholder');
    }

    var scrollBox = document.createElement('div');
    scrollBox.className = 'fig-scroll';
    scrollBox.appendChild(img);
    fig.appendChild(scrollBox);

    fig.appendChild(placeholderNode(total > 1 ? '详细图 ' + (i + 1) : '详细图'));
    if (isAI(work)) fig.appendChild(aiBadge());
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

    if ((work.tags || []).length) {
      var tagWrap = document.createElement('div');
      tagWrap.className = 'detail-tags';
      work.tags.forEach(function (t) {
        var s = document.createElement('span');
        s.className = 'tag';
        s.textContent = tagLabel(t);
        tagWrap.appendChild(s);
      });
      detailEl.appendChild(tagWrap);
    }

    // 加购区：只有单价和加购按钮，没有任何下单 / 付款入口
    var price = workPrice(work);

    // 价格上方一行：这个图集包含什么。
    // 优先用作品自己的 packNote（比如某一件图集包单独说明），否则按系列取 SITE.packNote
    var packSeries = workSeries(work);
    var packMap = (typeof SITE !== 'undefined' && SITE && SITE.packNote) || {};
    var packText = work.packNote || (packSeries ? packMap[packSeries] : '');
    if (packText) {
      var packNote = document.createElement('p');
      packNote.className = 'pack-note';
      packNote.textContent = packText;
      detailEl.appendChild(packNote);
    }

    var buy = document.createElement('div');
    buy.className = 'buy-row';

    var priceBox = document.createElement('span');
    priceBox.className = 'buy-price' + (typeof price === 'number' ? '' : ' buy-price--tbd');
    priceBox.textContent = priceText(price);

    var buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'buy-btn js-cart-toggle';
    buyBtn.setAttribute('data-cart-id', work.id);
    buyBtn.setAttribute('data-variant', 'text');
    buyBtn.setAttribute('aria-pressed', 'false');
    buyBtn.textContent = inCart(work.id) ? '已加入 · 点此移除' : '加入购物车';

    buy.appendChild(priceBox);
    buy.appendChild(buyBtn);
    detailEl.appendChild(buy);

    var buyHint = document.createElement('p');
    buyHint.className = 'buy-hint';
    buyHint.textContent = '加购只是先把总价算出来，本站不能付款；确认后找我微信 / QQ 购买。';
    detailEl.appendChild(buyHint);

    // AI 生成标识（显式）：固定文案，不带工具名，所有作品统一这一句
    if (isAI(work)) {
      var note = document.createElement('p');
      note.className = 'ai-note';
      note.innerHTML = ICON_AI;
      var noteText = document.createElement('span');
      noteText.textContent = '本作品由AI生成，非手绘原作。';
      note.appendChild(noteText);
      detailEl.appendChild(note);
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
    syncCartButtons();
    document.title = (work.title || '作品') + ' · 攻藤新一 AIart';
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

    var entry = entryFor(src);
    var big = (entry && entry.full) || src;

    lbImg.setAttribute('data-fallback', src || '');
    lbImg.removeAttribute('data-retried');
    lbImg.src = big;
    lbImg.alt = caption || '';
    lbCaption.textContent = caption || '';
    lightbox.showModal();
  }

  // 灯箱大图同样带兜底：大图缺失就退回详情页那张
  lbImg.addEventListener('error', function () {
    var fallback = lbImg.getAttribute('data-fallback');
    if (fallback && lbImg.getAttribute('data-retried') !== '1') {
      lbImg.setAttribute('data-retried', '1');
      lbImg.src = fallback;
    }
  });

  lbClose.addEventListener('click', function () { lightbox.close(); });

  // 点击图片以外的区域（背板）关闭
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener('close', function () {
    lbImg.removeAttribute('src');
  });

  /* ============================================================
     二维码弹窗（QQ / 微信）
     点联系方式卡片时打开，图片路径来自 data.js 的 qr 字段
     ============================================================ */

  function openQr(item) {
    // 太老的浏览器不支持 dialog，就直接新标签打开图片
    if (!qrDialog || typeof qrDialog.showModal !== 'function') {
      window.open(item.qr, '_blank', 'noopener');
      return;
    }
    qrImg.src = item.qr;
    qrImg.alt = (item.label || '') + ' 二维码';
    qrCaption.textContent = (item.label || '') + ' · ' + (item.value || '') + '，扫一扫添加';
    qrDialog.showModal();
  }

  if (qrDialog) {
    qrClose.addEventListener('click', function () { qrDialog.close(); });

    // 点遮罩关闭（内容区有自己的背景，点不到 dialog 本身）
    qrDialog.addEventListener('click', function (e) {
      if (e.target === qrDialog) qrDialog.close();
    });

    qrDialog.addEventListener('close', function () {
      qrImg.removeAttribute('src');
    });

    qrImg.addEventListener('error', function () {
      qrCaption.textContent = '二维码图片没找到，检查 images/qr/ 里的文件名';
    });
  }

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
    document.title = '攻藤新一 AIart';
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

  renderIntro();
  renderFilters();
  renderGrid();
  route();
  updateCart();
})();
