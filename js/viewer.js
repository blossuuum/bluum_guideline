/* Visionneuse plein écran des refsheets.
   Tout bouton <button data-viewer data-zoom="…" data-preview="…" data-full="…" data-w data-h data-name> ouvre l'image.
   Zoom : molette, pincement, boutons +/−, double clic / double tap. Déplacement : glisser. Clavier : Échap, + − 0, ← →. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I = {
    minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; }

  var root, stage, img, loading, nameEl, pctEl, dl, btnPrev, btnNext;
  var items = [], cur = -1, opener = null;
  var iw = 0, ih = 0, fitK = 1, maxK = 1, s = { k: 1, x: 0, y: 0 };

  function build() {
    root = document.createElement('div');
    root.className = 'lb'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Image viewer'); root.setAttribute('aria-hidden', 'true');
    root.innerHTML =
      '<div class="lb__stage"><img class="lb__img" alt="" draggable="false"></div>' +
      '<div class="lb__top"><span class="lb__name"></span><button class="lb__btn lb__btn--close" type="button" data-act="close" aria-label="Close">' + svg('close') + '</button></div>' +
      '<button class="lb__btn lb__nav lb__nav--prev" type="button" data-act="prev" aria-label="Previous image">' + svg('prev') + '</button>' +
      '<button class="lb__btn lb__nav lb__nav--next" type="button" data-act="next" aria-label="Next image">' + svg('next') + '</button>' +
      '<div class="lb__loading"><span class="lb__flower" aria-hidden="true"></span>HD loading…</div>' +
      '<div class="lb__bar">' +
        '<button class="lb__btn" type="button" data-act="out" aria-label="Zoom out">' + svg('minus') + '</button>' +
        '<span class="lb__pct">100%</span>' +
        '<button class="lb__btn" type="button" data-act="in" aria-label="Zoom in">' + svg('plus') + '</button>' +
        '<button class="lb__btn" type="button" data-act="fit" aria-label="Fit to screen">' + svg('fit') + '</button>' +
        '<a class="lb__btn lb__dl" data-act="dl" download target="_blank" rel="noopener" aria-label="Download full resolution">' + svg('down') + '<span>Download</span></a>' +
      '</div>';
    document.body.appendChild(root);
    stage = root.querySelector('.lb__stage'); img = root.querySelector('.lb__img'); loading = root.querySelector('.lb__loading');
    nameEl = root.querySelector('.lb__name'); pctEl = root.querySelector('.lb__pct'); dl = root.querySelector('.lb__dl');
    btnPrev = root.querySelector('.lb__nav--prev'); btnNext = root.querySelector('.lb__nav--next');
    bindGestures();
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var a = b.dataset.act, r = stage.getBoundingClientRect(), c = [r.width / 2, r.height / 2];
      if (a === 'close') close();
      else if (a === 'prev') go(-1); else if (a === 'next') go(1);
      else if (a === 'in') zoomAt(s.k * 1.6, c[0], c[1], true);
      else if (a === 'out') zoomAt(s.k / 1.6, c[0], c[1], true);
      else if (a === 'fit') { fit(); apply(true); }
    });
  }

  /* ---- Position / zoom ---- */
  function clampPos() {
    var W = stage.clientWidth, H = stage.clientHeight, w = iw * s.k, h = ih * s.k;
    s.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, s.x));
    s.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, s.y));
  }
  function apply(animate) {
    clampPos();
    img.style.transition = animate && !reduce ? 'transform .32s cubic-bezier(.3, 1, .4, 1)' : 'none';
    img.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px) scale(' + s.k + ')';
    pctEl.textContent = Math.round(s.k / fitK * 100) + '%';
  }
  function measure() {
    var W = stage.clientWidth, H = stage.clientHeight;
    fitK = Math.min((W - 24) / iw, (H - 150) / ih);
    if (fitK <= 0 || !isFinite(fitK)) fitK = 0.1;
    maxK = Math.max(1.2, fitK * 3);
  }
  function fit() { measure(); s.k = fitK; s.x = 0; s.y = 0; }
  function zoomAt(nk, cx, cy, animate) {
    nk = Math.min(maxK, Math.max(fitK, nk));
    s.x = cx - (cx - s.x) * (nk / s.k); s.y = cy - (cy - s.y) * (nk / s.k); s.k = nk;
    apply(animate);
  }
  function toggleZoom(cx, cy) { zoomAt(s.k > fitK * 1.15 ? fitK : Math.min(maxK, fitK * 3), cx, cy, true); }

  /* ---- Gestes : glisser, pincer, molette, double tap ---- */
  function bindGestures() {
    var pts = {}, startDist = 0, startK = 1, moved = 0, downOnImg = false, last = null, t0 = 0;
    function count() { return Object.keys(pts).length; }
    function rel(e) { var r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    stage.addEventListener('pointerdown', function (e) {
      stage.setPointerCapture(e.pointerId); pts[e.pointerId] = rel(e);
      if (count() === 1) { moved = 0; downOnImg = e.target === img; t0 = Date.now(); }
      if (count() === 2) { var p = Object.keys(pts).map(function (k) { return pts[k]; }); startDist = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); startK = s.k; }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      var n = rel(e), o = pts[e.pointerId];
      if (count() === 1) {
        s.x += n[0] - o[0]; s.y += n[1] - o[1]; moved += Math.abs(n[0] - o[0]) + Math.abs(n[1] - o[1]); apply(false);
        stage.classList.toggle('is-drag', moved > 4);
      } else if (count() === 2) {
        pts[e.pointerId] = n;
        var p = Object.keys(pts).map(function (k) { return pts[k]; });
        var d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[1][1]) / 2;
        moved = 99; zoomAt(startK * d / startDist, mx, my, false); return;
      }
      pts[e.pointerId] = n;
    });
    function up(e) {
      if (!pts[e.pointerId]) return;
      var wasSingle = count() === 1; delete pts[e.pointerId]; stage.classList.remove('is-drag');
      if (count() === 1) { startDist = 0; }
      if (!wasSingle || moved > 6 || Date.now() - t0 > 400 || e.type === 'pointercancel') return;
      var p = rel(e), now = Date.now();
      if (last && now - last.t < 320 && Math.hypot(p[0] - last.x, p[1] - last.y) < 36) { last = null; toggleZoom(p[0], p[1]); return; }
      last = { t: now, x: p[0], y: p[1] };
      if (!downOnImg) close();   /* un simple clic sur le fond ferme la visionneuse */
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      var r = rel(e), f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0016));
      zoomAt(s.k * f, r[0], r[1], false);
    }, { passive: false });
  }

  /* ---- Ouverture / navigation ---- */
  function collect() { items = Array.prototype.slice.call(document.querySelectorAll('[data-viewer]')); }
  function show(i) {
    cur = i; var it = items[i], d = it.dataset, token = d.zoom;
    iw = +d.w; ih = +d.h;
    img.width = iw; img.height = ih; img.alt = it.querySelector('img') ? it.querySelector('img').alt : '';
    img.src = d.preview;                     /* l'aperçu s'affiche tout de suite, l'image HD le remplace */
    nameEl.textContent = d.name || ''; dl.href = d.full; dl.setAttribute('download', d.full.split('/').pop());
    dl.querySelector('span').textContent = 'Download' + (d.size ? ' · ' + d.size : '');
    btnPrev.hidden = btnNext.hidden = items.length < 2;
    fit(); apply(false);
    loading.classList.add('is-on');
    var big = new Image(); big.src = d.zoom;
    function swap() { if (cur === i && items[i].dataset.zoom === token) { img.src = d.zoom; loading.classList.remove('is-on'); } }
    (big.decode ? big.decode() : Promise.reject()).then(swap, function () { if (big.complete) swap(); else big.onload = swap; });
  }
  function go(dir) { show((cur + dir + items.length) % items.length); }
  function open(btn) {
    if (!root) build();
    collect(); opener = btn; show(items.indexOf(btn));
    document.documentElement.classList.add('lb-lock');
    root.classList.add('is-open'); root.setAttribute('aria-hidden', 'false');
    root.querySelector('.lb__btn--close').focus({ preventScroll: true });
  }
  function close() {
    if (!root || !root.classList.contains('is-open')) return;
    root.classList.remove('is-open'); root.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('lb-lock');
    cur = -1; if (opener) opener.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-viewer]'); if (b) { e.preventDefault(); open(b); }
  });
  document.addEventListener('keydown', function (e) {
    if (!root || !root.classList.contains('is-open')) return;
    var c = [stage.clientWidth / 2, stage.clientHeight / 2];
    if (e.key === 'Escape') close();
    else if (e.key === '+' || e.key === '=') zoomAt(s.k * 1.6, c[0], c[1], true);
    else if (e.key === '-') zoomAt(s.k / 1.6, c[0], c[1], true);
    else if (e.key === '0') { fit(); apply(true); }
    else if (e.key === 'ArrowLeft' && items.length > 1) go(-1);
    else if (e.key === 'ArrowRight' && items.length > 1) go(1);
    else if (e.key === 'Tab') {   /* le focus reste dans la visionneuse */
      var f = Array.prototype.filter.call(root.querySelectorAll('button, a[href]'), function (x) { return !x.hidden && x.offsetParent !== null; });
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.addEventListener('resize', function () {
    if (!root || !root.classList.contains('is-open')) return;
    var zoomedRatio = s.k / fitK; measure(); s.k = Math.min(maxK, fitK * zoomedRatio); apply(false);
  });
})();
