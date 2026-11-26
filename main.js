/* 4Ac Autoparts — Interacción: intro, idioma, precios, carrito, formularios y animaciones */
(function () {
  'use strict';

  /* =========================================================
     CONFIGURACIÓN — reemplaza aquí los datos reales de la empresa
     ========================================================= */
  var CONFIG = {
    email: 'sales@4acautoparts.example',
    phone: '',          // Ej.: '+52 442 123 4567'  (vacío = se muestra como provisional)
    whatsapp: '',       // Solo dígitos con lada internacional. Ej.: '524421234567'
    instagram: '',      // URL completa. Ej.: 'https://www.instagram.com/4acautoparts'
    tiktok: '',         // URL completa. Ej.: 'https://www.tiktok.com/@4acautoparts'
    retailMax: 99,      // Máximo de piezas por pedido al menudeo
    wholesaleMin: 100,  // Mínimo de piezas para precio de mayoreo / cotización
    /* Videos promocionales: copia los .mp4 a assets/video/ y escribe aquí sus rutas.
       Ej.: ['assets/video/4ac-video-1.mp4', 'assets/video/4ac-video-2.mp4']
       Si la lista está vacía se muestra la secuencia animada de imágenes. */
    videos: []
  };

  /* Precios (enteros: KRW en wones; MXN y USD en centavos) */
  var PRICES = {
    retail:    { krw: 51747n, mxn: 74995n, usd: 3750n },
    wholesale: { krw: 34776n, mxn: 50400n, usd: 2520n }
  };
  /* Moneda principal según idioma */
  var CUR_ORDER = { ko: ['krw', 'mxn', 'usd'], en: ['usd', 'krw', 'mxn'], es: ['mxn', 'krw', 'usd'] };

  var I18N = window.I18N;
  var LANGS = ['ko', 'en', 'es'];
  var LANG_KEY = '4ac-lang';
  var CART_KEY = '4ac-cart';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;
  var state = { lang: 'ko', cart: 0 };

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function t(key) {
    var dict = I18N[state.lang] || I18N.ko;
    var s = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : (I18N.ko[key] || key);
    return s.replace(/\{email\}/g, CONFIG.email);
  }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Formato monetario ---------- */
  function group(n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function cents(c) { return group(c / 100n) + '.' + (c % 100n).toString().padStart(2, '0'); }
  function fmt(cur, v) {
    if (cur === 'krw') return '₩' + group(v);
    if (cur === 'mxn') return '$' + cents(v) + ' MXN';
    return '$' + cents(v) + ' USD';
  }
  function priceMain(kind, qty) {
    var cur = CUR_ORDER[state.lang][0];
    return fmt(cur, PRICES[kind][cur] * BigInt(qty));
  }
  function priceAlt(kind, qty) {
    return CUR_ORDER[state.lang].slice(1).map(function (cur) {
      return fmt(cur, PRICES[kind][cur] * BigInt(qty));
    }).join(' · ');
  }
  function priceAll(kind, qty) {
    return ['krw', 'mxn', 'usd'].map(function (cur) { return fmt(cur, PRICES[kind][cur] * BigInt(qty)); }).join(' · ');
  }
  function renderPrices() {
    $$('[data-price]').forEach(function (el) { el.textContent = priceMain(el.getAttribute('data-price'), 1); });
    $$('[data-price-alt]').forEach(function (el) { el.textContent = priceAlt(el.getAttribute('data-price-alt'), 1); });
  }

  /* ---------- Idioma ---------- */
  function applyLang(lang) {
    if (LANGS.indexOf(lang) === -1) lang = 'ko';
    state.lang = lang;
    root.lang = lang;
    document.title = t('meta.title');
    var md = $('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));

    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':');
        if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    $$('.lang-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    var mainImg = $('#gallery-main-img');
    var activeThumb = $('.thumb.is-active');
    if (mainImg && activeThumb) mainImg.alt = t(activeThumb.getAttribute('data-alt'));

    renderPrices();
    updateBuyBox();
    renderCart();
    updateEstimate();
    updateMenuLabel();
    updateFilmLabel();
    refreshMessages();
    store(LANG_KEY, lang);
  }
  $$('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
  });

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastTimer;
  function toast(key) {
    toastEl.textContent = t(key);
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }

  /* ---------- Menú móvil ---------- */
  var header = $('.site-header');
  var toggle = $('.menu-toggle');
  var nav = $('#main-nav');
  function isMenuOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }
  function updateMenuLabel() { toggle.setAttribute('aria-label', t(isMenuOpen() ? 'a11y.menuClose' : 'a11y.menuOpen')); }
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('no-scroll', open);
    updateMenuLabel();
  }
  toggle.addEventListener('click', function () { setMenu(!isMenuOpen()); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { if (isMenuOpen()) setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isMenuOpen()) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1181px)').addEventListener('change', function (m) { if (m.matches && isMenuOpen()) setMenu(false); });

  /* ---------- Desplazamiento: encabezado, progreso, parallax ---------- */
  var progress = $('.scroll-progress span');
  var heroImg = $('.hero-img');
  var heroCopy = $('.hero-copy');
  var routeBg = $('.route-bg');
  var routeBand = $('#route-band');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    header.classList.toggle('is-scrolled', y > 30);
    var max = document.documentElement.scrollHeight - vh;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (!reduceMotion.matches) {
      if (y < vh * 1.2) {
        if (heroImg) heroImg.style.setProperty('--py', (y * 0.18).toFixed(1) + 'px');
        if (heroCopy) { heroCopy.style.transform = 'translate3d(0,' + (y * 0.08).toFixed(1) + 'px,0)'; heroCopy.style.opacity = String(Math.max(0, 1 - y / (vh * 0.85))); }
      }
      if (routeBg && routeBand) {
        var r = routeBand.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          routeBg.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -0.15).toFixed(1) + 'px,0) scale(1.18)';
        }
      }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });

  /* ---------- Menú activo ---------- */
  var navLinks = $$('.nav-link');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) {
          var on = l.getAttribute('href') === '#' + en.target.id;
          l.classList.toggle('is-active', on);
          if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'product', 'compatibility', 'about', 'quality', 'contact'].forEach(function (id) {
      var s = document.getElementById(id); if (s) secObs.observe(s);
    });
  }

  /* ---------- Animaciones al desplazar ---------- */
  var animEls = $$('[data-anim]');
  function startRoute() {
    routeBand.classList.add('is-visible');
    if (reduceMotion.matches) return;
    var m = document.getElementById('ship-motion');
    if (m && typeof m.beginElement === 'function') { try { m.beginElement(); } catch (e) { /* SMIL no disponible */ } }
    $$('.count', routeBand).forEach(function (el) {
      var to = parseInt(el.getAttribute('data-to'), 10), start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1400, 1);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    root.classList.add('js-anim');
    ['.feature-list', '.pillars', '.mvv', '.route', '.audience', '.steps', '.faq-list', '.contact-list', '.pay-list'].forEach(function (sel) {
      $$(sel).forEach(function (g) {
        $$('[data-anim]', g).forEach(function (el, i) { el.style.transitionDelay = (i * 100) + 'ms'; });
      });
    });
    var animObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    animEls.forEach(function (el) { animObs.observe(el); });
    var routeObs = new IntersectionObserver(function (entries, obs) {
      if (entries[0].isIntersecting) { startRoute(); obs.disconnect(); }
    }, { threshold: 0.3 });
    routeObs.observe(routeBand);
  } else {
    animEls.forEach(function (el) { el.classList.add('in'); });
    startRoute();
  }

  /* ---------- Galería del producto ---------- */
  var mainImg = $('#gallery-main-img');
  $$('.thumb').forEach(function (th) {
    th.addEventListener('click', function () {
      if (th.classList.contains('is-active')) return;
      $$('.thumb').forEach(function (o) { o.classList.remove('is-active'); o.setAttribute('aria-pressed', 'false'); });
      th.classList.add('is-active'); th.setAttribute('aria-pressed', 'true');
      mainImg.classList.add('is-swapping');
      setTimeout(function () {
        var ss = th.getAttribute('data-srcset');
        if (ss) mainImg.setAttribute('srcset', ss); else mainImg.removeAttribute('srcset');
        mainImg.src = th.getAttribute('data-src');
        mainImg.alt = t(th.getAttribute('data-alt'));
        mainImg.onload = function () { mainImg.classList.remove('is-swapping'); };
        setTimeout(function () { mainImg.classList.remove('is-swapping'); }, 400);
      }, reduceMotion.matches ? 0 : 220);
    });
  });

  /* ---------- Cantidades ---------- */
  function clampQty(v) {
    var n = parseInt(String(v).replace(/\D/g, ''), 10);
    if (!n || n < 1) n = 1;
    return Math.min(n, CONFIG.retailMax);
  }

  /* ---------- Compra directa ---------- */
  var buyQty = $('#buy-qty');
  var buyFeedback = $('#buy-feedback');
  function updateBuyBox() {
    if (!buyQty) return;
    $('#buy-subtotal').textContent = priceMain('retail', clampQty(buyQty.value));
  }
  $$('.buy-box .qty-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = clampQty(buyQty.value) + parseInt(b.getAttribute('data-step'), 10);
      if (next > CONFIG.retailMax) buyFeedback.textContent = t('shop.max');
      buyQty.value = clampQty(next);
      updateBuyBox();
    });
  });
  buyQty.addEventListener('input', updateBuyBox);
  buyQty.addEventListener('change', function () {
    if (parseInt(buyQty.value, 10) > CONFIG.retailMax) buyFeedback.textContent = t('shop.max'); else buyFeedback.textContent = '';
    buyQty.value = clampQty(buyQty.value);
    updateBuyBox();
  });

  function setCart(q) {
    state.cart = Math.max(0, Math.min(q, CONFIG.retailMax));
    store(CART_KEY, String(state.cart));
    renderCart();
  }
  function addToCart(q) {
    var total = state.cart + q;
    if (total > CONFIG.retailMax) { buyFeedback.textContent = t('shop.max'); total = CONFIG.retailMax; }
    else buyFeedback.textContent = '';
    setCart(total);
    var badge = $('.cart-count');
    badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
  }
  $('#btn-add-cart').addEventListener('click', function () {
    addToCart(clampQty(buyQty.value));
    toast('shop.added');
  });
  $('#btn-buy-now').addEventListener('click', function () {
    var q = clampQty(buyQty.value);
    setCart(q);
    openCheckout();
  });

  /* ---------- Carrito ---------- */
  var cartDialog = $('#cart-dialog');
  var cartQty = $('#cart-qty');
  function renderCart() {
    var q = state.cart;
    var badge = $('.cart-count');
    badge.textContent = String(q);
    badge.hidden = q === 0;
    $('.cart-btn').setAttribute('aria-label', t('a11y.cart') + (q ? ' (' + q + ')' : ''));
    $('#cart-empty').hidden = q > 0;
    $('#cart-item').hidden = q === 0;
    $('#cart-foot').hidden = q === 0;
    if (q > 0) {
      cartQty.value = q;
      $('#cart-subtotal').textContent = priceMain('retail', q);
      $('#cart-subtotal-alt').textContent = priceAlt('retail', q);
    }
    renderSummary();
  }
  function openDialog(d) { if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); }
  function closeDialog(d) { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); }
  $$('.js-open-cart').forEach(function (b) { b.addEventListener('click', function () { renderCart(); openDialog(cartDialog); }); });
  $$('.js-close-cart').forEach(function (b) { b.addEventListener('click', function () { closeDialog(cartDialog); }); });
  $$('[data-cart-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = state.cart + parseInt(b.getAttribute('data-cart-step'), 10);
      if (next < 1) return;
      if (next > CONFIG.retailMax) { toast('shop.max'); return; }
      setCart(next);
    });
  });
  cartQty.addEventListener('change', function () {
    if (parseInt(cartQty.value, 10) > CONFIG.retailMax) toast('shop.max');
    setCart(clampQty(cartQty.value));
  });
  $('#cart-remove').addEventListener('click', function () { setCart(0); });
  $('#btn-checkout').addEventListener('click', function () { closeDialog(cartDialog); openCheckout(); });

  /* ---------- Checkout ---------- */
  var coDialog = $('#checkout-dialog');
  var coForm = $('#checkout-form');
  function renderSummary() {
    var q = Math.max(state.cart, 1);
    $('#co-qty').textContent = String(q);
    $('#co-sub').textContent = priceMain('retail', q);
    $('#co-total').textContent = priceMain('retail', q);
    $('#co-alt').textContent = priceAlt('retail', q);
  }
  function openCheckout() {
    if (state.cart < 1) setCart(1);
    renderSummary();
    $('#co-status').hidden = true;
    openDialog(coDialog);
  }
  $$('.js-close-checkout').forEach(function (b) { b.addEventListener('click', function () { closeDialog(coDialog); }); });
  [cartDialog, coDialog, $('#privacy-dialog')].forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); });
  });

  /* ---------- Validación genérica ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function parseQty(raw) {
    var s = String(raw || '').replace(/[\s,]/g, '');
    if (!/^\d+$/.test(s)) return { ok: false, reason: s ? 'err.qty' : 'err.required' };
    if (s.replace(/^0+/, '').length > 12) return { ok: false, reason: 'err.qtyMax' };
    var n = BigInt(s);
    if (n < 1n) return { ok: false, reason: 'err.qty' };
    return { ok: true, value: n };
  }
  function errorFor(input) {
    var v = input.value.trim();
    if (input.id === 'f-qty') {
      var q = parseQty(v);
      if (!q.ok) return q.reason;
      return q.value < BigInt(CONFIG.wholesaleMin) ? 'err.qtyMin' : '';
    }
    if (!v) return input.required ? 'err.required' : '';
    if (input.type === 'email' && !EMAIL_RE.test(v)) return 'err.email';
    if (input.id === 'c-year') { var y = parseInt(v, 10); if (!/^\d{4}$/.test(v) || y < 1950 || y > 2035) return 'err.year'; }
    return '';
  }
  function showError(input, key) {
    var box = document.getElementById(input.getAttribute('aria-describedby'));
    if (key) { input.setAttribute('aria-invalid', 'true'); if (box) { box.dataset.key = key; box.textContent = t(key); } }
    else { input.removeAttribute('aria-invalid'); if (box) { delete box.dataset.key; box.textContent = ''; } }
  }
  function validateField(input) { var k = errorFor(input); showError(input, k); return !k; }
  function validateSet(inputs, alertEl) {
    var first = null;
    inputs.forEach(function (f) { if (!validateField(f) && !first) first = f; });
    if (alertEl) {
      alertEl.hidden = !first;
      if (first) { alertEl.dataset.key = 'err.summary'; alertEl.textContent = t('err.summary'); }
    }
    if (first) first.focus();
    return !first;
  }
  function wireLive(inputs) {
    inputs.forEach(function (f) {
      f.addEventListener('blur', function () { if (f.value.trim() || f.getAttribute('aria-invalid')) validateField(f); });
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') validateField(f); });
      f.addEventListener('change', function () { if (f.getAttribute('aria-invalid') === 'true') validateField(f); });
    });
  }
  function setStatus(el, key) { el.dataset.key = key; el.textContent = t(key); el.hidden = false; }
  function refreshMessages() {
    $$('.field-error[data-key], .form-alert[data-key], .form-status[data-key]').forEach(function (el) {
      if (!el.hidden) el.textContent = t(el.dataset.key);
    });
  }
  function download(text, name) {
    var blob = new Blob(['﻿' + text.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function mail(subject, body) {
    window.location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function today() { return new Date().toISOString().slice(0, 10); }

  /* ---------- Checkout: envío ---------- */
  var coFields = ['co-name', 'co-email', 'co-phone', 'co-country', 'co-city', 'co-zip', 'co-address'].map(function (id) { return document.getElementById(id); });
  wireLive(coFields);
  function orderText() {
    var q = state.cart;
    var pay = $('input[name="pay"]:checked', coForm);
    var payLabel = pay ? $('strong', pay.parentNode).textContent : '';
    var country = $('#co-country');
    var lines = [
      t('doc.orderHeading'), t('doc.date') + ': ' + today(), '',
      t('product.name'),
      t('doc.unit') + ': ' + priceAll('retail', 1),
      t('doc.qty') + ': ' + q,
      t('checkout.total') + ': ' + priceAll('retail', q),
      t('shop.shipping') + ': ' + t('shop.shippingTbd'), '',
      t('checkout.shipping'),
      t('checkout.name') + ': ' + $('#co-name').value.trim(),
      t('checkout.email') + ': ' + $('#co-email').value.trim(),
      t('checkout.phone') + ': ' + $('#co-phone').value.trim(),
      t('checkout.country') + ': ' + country.options[country.selectedIndex].text,
      t('checkout.city') + ': ' + $('#co-city').value.trim(),
      t('checkout.zip') + ': ' + $('#co-zip').value.trim(),
      t('checkout.address') + ': ' + $('#co-address').value.trim(), '',
      t('checkout.payment') + ': ' + payLabel
    ];
    var notes = $('#co-notes').value.trim();
    if (notes) lines.push('', t('checkout.notes') + ': ' + notes);
    lines.push('', t('checkout.noPayment'));
    return lines.join('\n');
  }
  coForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateSet(coFields, $('#co-alert'))) return;
    mail(t('doc.orderSubject') + ' — ' + $('#co-name').value.trim(), orderText());
    setStatus($('#co-status'), 'checkout.statusMail');
  });
  $('#co-download').addEventListener('click', function () {
    if (!validateSet(coFields, $('#co-alert'))) return;
    download(orderText(), '4ac-autoparts-order-' + today() + '.txt');
    setStatus($('#co-status'), 'checkout.statusDownload');
  });

  /* ---------- Compatibilidad ---------- */
  var compatForm = $('#compat-form');
  var compatFields = [$('#c-make'), $('#c-model'), $('#c-year'), $('#c-name'), $('#c-email')];
  wireLive(compatFields);
  compatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateSet(compatFields, null)) return;
    var make = $('#c-make');
    var engine = $('#c-engine').value.trim();
    var lines = [
      t('compat.heading'), t('doc.date') + ': ' + today(), '',
      t('compat.name') + ': ' + $('#c-name').value.trim(),
      t('compat.email') + ': ' + $('#c-email').value.trim(), '',
      t('compat.vehicle'),
      t('compat.make') + ': ' + make.options[make.selectedIndex].text,
      t('compat.model') + ': ' + $('#c-model').value.trim(),
      t('compat.year') + ': ' + $('#c-year').value.trim()
    ];
    if (engine) lines.push(t('compat.engine') + ': ' + engine);
    mail(t('compat.subject') + ' — ' + $('#c-model').value.trim(), lines.join('\n'));
    setStatus($('#compat-status'), 'compat.statusMail');
  });

  /* ---------- Cotización (mayoreo) ---------- */
  var quoteForm = $('#quote-form');
  var qtyInput = $('#f-qty');
  var quoteFields = ['f-name', 'f-company', 'f-email', 'f-city', 'f-qty', 'f-ref'].map(function (id) { return document.getElementById(id); });
  wireLive(quoteFields);
  function updateEstimate() {
    var q = parseQty(qtyInput.value);
    var n = q.ok ? q.value : 0n;
    var cur = CUR_ORDER[state.lang][0];
    $('#est-main').textContent = fmt(cur, PRICES.wholesale[cur] * n);
    $('#est-alt').textContent = CUR_ORDER[state.lang].slice(1).map(function (c) { return fmt(c, PRICES.wholesale[c] * n); }).join(' · ');
    $('#est-calc').textContent = fmt(cur, PRICES.wholesale[cur]) + ' × ' + group(n) + ' ' + t('quote.estUnits');
    $('#est-hint').hidden = q.ok;
    var main = $('#est-main');
    if (q.ok && !reduceMotion.matches) { main.classList.remove('bump'); void main.offsetWidth; main.classList.add('bump'); }
  }
  qtyInput.addEventListener('input', updateEstimate);
  function quoteText() {
    var q = parseQty(qtyInput.value).value;
    var lines = [
      t('doc.heading'), t('doc.date') + ': ' + today(), '',
      t('form.name') + ': ' + $('#f-name').value.trim(),
      t('form.company') + ': ' + $('#f-company').value.trim(),
      t('form.email') + ': ' + $('#f-email').value.trim(),
      t('form.city') + ': ' + $('#f-city').value.trim(),
      t('form.qty') + ': ' + group(q),
      t('form.ref') + ': ' + $('#f-ref').value.trim()
    ];
    var msg = $('#f-msg').value.trim();
    if (msg) lines.push('', t('form.msg') + ':', msg);
    lines.push('', t('doc.estimate') + ': ' + ['krw', 'mxn', 'usd'].map(function (c) { return fmt(c, PRICES.wholesale[c] * q); }).join(' · '), t('doc.estimateNote'));
    return lines.join('\n');
  }
  quoteForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateSet(quoteFields, $('#form-alert'))) return;
    mail(t('doc.subject') + ' — ' + $('#f-company').value.trim(), quoteText());
    setStatus($('#form-status'), 'status.mail');
  });
  $('#btn-download').addEventListener('click', function () {
    if (!validateSet(quoteFields, $('#form-alert'))) return;
    download(quoteText(), '4ac-autoparts-quote-' + today() + '.txt');
    setStatus($('#form-status'), 'status.download');
  });

  /* ---------- Video de marca (secuencia cinematográfica) ---------- */
  var film = $('#film-player');
  var slides = $$('.film-slide', film);
  var bars = $$('.film-bars > span', film);
  var filmBtn = $('#film-toggle');
  var SLIDE_MS = 4800;
  var film_i = 0, filmTimer = null, filmPlaying = false, filmInView = false, userPaused = false;
  film.style.setProperty('--slide-ms', SLIDE_MS + 'ms');
  function showSlide(i) {
    film_i = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === film_i); });
    bars.forEach(function (b, k) {
      b.classList.toggle('done', k < film_i);
      b.classList.remove('run');
      if (k === film_i) { void b.offsetWidth; if (filmPlaying) b.classList.add('run'); }
    });
    $('#film-current').textContent = String(film_i + 1);
  }
  function filmTick() { showSlide(film_i + 1); }
  var videoMode = false;
  var brandVideo = $('#brand-video');
  var filmTabs = $('#film-tabs');
  function playFilm() {
    if (videoMode) { if (!reduceMotion.matches) brandVideo.play().catch(function () { /* autoplay bloqueado */ }); return; }
    if (filmPlaying) return;
    filmPlaying = true; film.classList.add('is-playing');
    showSlide(film_i);
    filmTimer = setInterval(filmTick, SLIDE_MS);
    updateFilmLabel();
  }
  function pauseFilm() {
    if (videoMode) { brandVideo.pause(); return; }
    filmPlaying = false; film.classList.remove('is-playing');
    clearInterval(filmTimer);
    bars.forEach(function (b) { b.classList.remove('run'); });
    updateFilmLabel();
  }
  function updateFilmLabel() {
    filmBtn.setAttribute('aria-label', t(filmPlaying ? 'film.pause' : 'film.play'));
    filmBtn.setAttribute('aria-pressed', String(!filmPlaying));
    $$('.film-tab').forEach(function (b) { b.textContent = t('film.tab') + ' ' + b.getAttribute('data-n'); });
  }

  /* Videos reales: se usan los declarados en CONFIG.videos */
  function initVideos() {
    (function (found) {
      if (!found.length) return;
      pauseFilm();
      videoMode = true;
      film.classList.add('has-video');
      $('#film-video').hidden = false;
      function load(i) {
        brandVideo.src = found[i];
        $$('.film-tab').forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
        if (filmInView) playFilm();
      }
      if (found.length > 1) {
        filmTabs.hidden = false;
        found.forEach(function (src, i) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'film-tab'; b.setAttribute('data-n', String(i + 1));
          b.addEventListener('click', function () { userPaused = false; load(i); });
          filmTabs.appendChild(b);
        });
        updateFilmLabel();
      }
      brandVideo.addEventListener('pause', function () { if (filmInView && !document.hidden) userPaused = true; });
      brandVideo.addEventListener('play', function () { userPaused = false; });
      load(0);
    })(CONFIG.videos.filter(Boolean));
  }
  filmBtn.addEventListener('click', function () {
    if (filmPlaying) { userPaused = true; pauseFilm(); } else { userPaused = false; playFilm(); }
  });
  $('.film-stage', film).addEventListener('click', function () { filmBtn.click(); });
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    new IntersectionObserver(function (entries) {
      filmInView = entries[0].isIntersecting;
      if (filmInView && !userPaused) playFilm(); else if (!filmInView) pauseFilm();
    }, { threshold: 0.45 }).observe(film);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseFilm(); else if (filmInView && !userPaused && !reduceMotion.matches) playFilm();
  });

  /* ---------- Contacto y redes (desde CONFIG) ---------- */
  function applyContact() {
    var phoneEl = $('.js-phone'), waEl = $('.js-whatsapp');
    if (CONFIG.phone) {
      var a = document.createElement('a');
      a.href = 'tel:' + CONFIG.phone.replace(/[^\d+]/g, '');
      a.className = phoneEl.className; a.textContent = CONFIG.phone;
      phoneEl.replaceWith(a);
    }
    if (CONFIG.whatsapp) {
      var w = document.createElement('a');
      w.href = 'https://wa.me/' + CONFIG.whatsapp.replace(/\D/g, '');
      w.target = '_blank'; w.rel = 'noopener';
      w.className = waEl.className; w.textContent = CONFIG.phone || ('+' + CONFIG.whatsapp);
      waEl.replaceWith(w);
    }
    $$('.js-email').forEach(function (el) { el.href = 'mailto:' + CONFIG.email; el.textContent = CONFIG.email; });
    if (CONFIG.phone && CONFIG.email.indexOf('.example') === -1) $$('.js-provisional').forEach(function (p) { p.hidden = true; });
    $$('.js-social').forEach(function (card) {
      var url = CONFIG[card.getAttribute('data-network')];
      if (!url) return;
      var link = document.createElement('a');
      link.href = url; link.target = '_blank'; link.rel = 'noopener';
      link.className = card.className + ' is-live';
      link.innerHTML = card.innerHTML;
      var st = $('.social-state', link);
      st.setAttribute('data-i18n', 'social.follow');
      link.removeAttribute('data-network');
      card.replaceWith(link);
    });
  }

  /* ---------- Aviso de privacidad ---------- */
  var privacy = $('#privacy-dialog');
  $$('.js-open-privacy').forEach(function (b) { b.addEventListener('click', function () { openDialog(privacy); }); });

  /* ---------- Introducción con logotipo ---------- */
  function finishIntro() {
    root.classList.add('intro-done');
    setTimeout(function () {
      root.classList.add('is-loaded');
      var intro = $('#intro');
      setTimeout(function () { if (intro) intro.remove(); }, 1200);
    }, reduceMotion.matches ? 0 : 450);
  }

  /* ---------- Inicio ---------- */
  $('#year').textContent = String(new Date().getFullYear());
  applyContact();
  initVideos();
  state.cart = Math.min(parseInt(read(CART_KEY), 10) || 0, CONFIG.retailMax);
  applyLang(read(LANG_KEY) || 'ko');
  onScroll();
  setTimeout(finishIntro, reduceMotion.matches ? 150 : 1900);
})();
