/* Construit le menu à partir de SITE.nav ; la page active vient de <body data-page="...">
   Sur téléphone, le menu devient un bouton sandwich qui déroule un panneau. */
(function () {
  var S = window.SITE, current = document.body.dataset.page;
  var links = S.nav.map(function (p) {
    return '<a href="' + p.href + '"' + (p.id === current ? ' aria-current="page"' : '') + '>' + p.label + '</a>';
  }).join('');
  document.getElementById('site-header').outerHTML =
    '<header class="site-header">' +
      '<a class="site-header__logo" href="index.html"><img src="' + S.logo + '" alt="Logo"></a>' +
      '<button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-menu"><span></span><span></span><span></span></button>' +
      '<div class="site-menu" id="site-menu">' +
        '<nav class="site-nav">' + links + '</nav>' +
        '<a class="btn btn--links" href="' + S.linksUrl + '"><span class="icon" aria-hidden="true"></span>Links</a>' +
      '</div>' +
    '</header>';

  var header = document.querySelector('.site-header');
  var toggle = header.querySelector('.nav-toggle');
  function setOpen(open) {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
  /* Le menu se referme : après un clic sur un lien, un clic ailleurs, ou la touche Échap */
  header.querySelector('.site-menu').addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  window.matchMedia('(min-width: 641px)').addEventListener('change', function () { setOpen(false); });
})();
