/* Navigation entre les pages sans rechargement.
   L'en-tête, le fond, les pétales et la carte blanche restent en place : seul le contenu de la carte
   s'efface en fondu, la carte s'ajuste en douceur à la hauteur du nouveau contenu, qui apparaît en fondu.
   Si quelque chose échoue (ou si le site est ouvert en file://), on retombe sur une navigation classique. */
(function () {
  var card = document.querySelector('.card');
  if (!card) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canAnimate = !!card.animate && !reduce;
  var canSwap = !!(window.fetch && window.DOMParser && history.pushState) && location.protocol !== 'file:';

  /* Réglages (ms) */
  var FADE_OUT = 180;   /* disparition de l'ancien contenu */
  var RESIZE   = 450;   /* ajustement de la hauteur de la carte */
  var FADE_IN  = 350;   /* apparition du nouveau contenu */
  var FADE_IN_DELAY = 120;
  var EASE = 'cubic-bezier(.3, 1, .4, 1)';

  var token = 0;                                   /* identifie la navigation en cours (clics rapides) */
  var currentKey = location.pathname + location.search;

  function kids() { return Array.prototype.slice.call(card.children); }
  function finished(anim) { return new Promise(function (r) { anim.onfinish = anim.oncancel = r; }); }

  /* Récupère la page cible : on ne garde que sa carte, son titre et son identifiant de menu */
  function loadPage(url) {
    return fetch(url, { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var next = doc.querySelector('.card');
        if (!next) throw new Error('no card');
        var srcs = Array.prototype.map.call(next.querySelectorAll('img:not([loading="lazy"])'), function (img) {
          return new URL(img.getAttribute('src'), url).href;
        });
        return { cls: next.className, html: next.innerHTML, id: doc.body.dataset.page, title: doc.title, srcs: srcs };
      });
  }

  /* Précharge les images du nouveau contenu pour mesurer sa vraie hauteur (sinon la carte saute à leur arrivée) */
  function preload(page) {
    var all = Promise.all(page.srcs.map(function (src) {
      return new Promise(function (res) { var i = new Image(); i.onload = i.onerror = res; i.src = src; });
    }));
    var timeout = new Promise(function (res) { setTimeout(res, 1500); });
    return Promise.race([all, timeout]).then(function () { return page; });
  }

  function updateNav(id) {
    var nav = (window.SITE && window.SITE.nav) || [];
    var item = nav.filter(function (p) { return p.id === id; })[0];
    Array.prototype.forEach.call(document.querySelectorAll('.site-nav a'), function (a) {
      if (item && a.getAttribute('href') === item.href) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  /* Remplace le contenu de la carte, anime sa hauteur puis fait apparaître le nouveau contenu */
  function swap(url, page, push) {
    var before = card.offsetHeight;
    card.className = page.cls;
    card.classList.add('is-ready');
    card.innerHTML = page.html;
    document.body.dataset.page = page.id;
    document.title = page.title;
    if (push) history.pushState(null, '', url);
    currentKey = new URL(url, location.href).pathname + new URL(url, location.href).search;
    updateNav(page.id);
    if (window.initCard) window.initCard();          /* ré-active onglets, boutons, etc. */

    if (!canAnimate) return;
    var after = card.offsetHeight;
    if (before !== after) card.animate([{ height: before + 'px' }, { height: after + 'px' }], { duration: RESIZE, easing: EASE });
    kids().forEach(function (el) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_IN, delay: FADE_IN_DELAY, easing: 'ease-out', fill: 'backwards' });
    });
  }

  function go(url, push) {
    var id = ++token;
    if (card.getAnimations) card.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });

    var out = canAnimate
      ? Promise.all(kids().map(function (el) {
          return finished(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_OUT, easing: 'ease-in', fill: 'forwards' }));
        }))
      : Promise.resolve();
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: canAnimate ? 'smooth' : 'auto' });

    Promise.all([out, loadPage(url).then(preload)])
      .then(function (r) { if (id === token) swap(url, r[1], push); })
      .catch(function () { if (id === token) location.href = url; });   /* filet de sécurité : navigation classique */
  }

  /* On intercepte seulement les liens internes vers une autre page */
  document.addEventListener('click', function (e) {
    if (!canSwap || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.protocol !== location.protocol || url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    go(url.href, true);
  });

  /* Boutons précédent / suivant du navigateur */
  window.addEventListener('popstate', function () {
    if (!canSwap || location.pathname + location.search === currentKey) return;
    go(location.href, false);
  });

  /* Première arrivée sur le site : la carte apparaît en fondu */
  card.classList.add('is-ready');
  if (canAnimate) card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out', fill: 'backwards' });
})();
