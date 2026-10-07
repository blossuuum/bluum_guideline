/* Onglets : <button role="tab" data-tab="x"> <-> <div data-panel="x"> ; + bouton "I agree" */
window.initCard = function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var card = document.querySelector('.card');

  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = list.querySelectorAll('[data-tab]');
    var scope = list.closest('.card__section') || document;   /* plusieurs séries d'onglets peuvent coexister sur la page */
    function show(id, animate) {
      var before = card ? card.offsetHeight : 0;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.tab === id); });
      scope.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== id; });
      if (!animate || reduce || !card || !card.animate) return;
      /* La carte s'ajuste en douceur à la hauteur du nouveau contenu, qui apparaît en fondu */
      var after = card.offsetHeight;
      if (before !== after) card.animate([{ height: before + 'px' }, { height: after + 'px' }], { duration: 450, easing: 'cubic-bezier(.3, 1, .4, 1)' });
      scope.querySelector('[data-panel="' + id + '"]').animate([
        { opacity: 0, transform: 'translateY(14px)', filter: 'blur(6px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0)' }
      ], { duration: 420, easing: 'ease-out' });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        if (t.getAttribute('aria-selected') !== 'true') show(t.dataset.tab, true);
      });
    });
    show(tabs[0].dataset.tab, false);
  });

  /* Petit feu d'artifice de fleurs depuis le bouton */
  function burst(el) {
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 18; i++) {
      var p = document.createElement('span'), size = 14 + Math.random() * 18;
      p.className = 'fx-petal';
      p.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + size + 'px;height:' + size + 'px';
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 170;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 50, rot = (Math.random() - .5) * 720;
      p.animate([
        { transform: 'translate(-50%, -50%) scale(.3) rotate(0deg)', opacity: 1 },
        { offset: .45, transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1) rotate(' + rot / 2 + 'deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx * 1.15 + 'px), calc(-50% + ' + (dy + 150) + 'px)) scale(.9) rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: 1000 + Math.random() * 600, easing: 'cubic-bezier(.2, .7, .3, 1)' }).onfinish = p.remove.bind(p);
    }
  }

  var agree = document.getElementById('agree'), ref = document.getElementById('refsheet');
  if (agree && ref) {
    function unlock(first) {
      agree.classList.add('is-active'); ref.hidden = false;
      try { sessionStorage.setItem('agreed', '1'); } catch (e) {}
      if (reduce) return;
      if (first) {
        burst(agree);
        if (ref.animate) ref.animate([
          { clipPath: 'circle(0% at 50% 0%)', opacity: 0 },
          { clipPath: 'circle(150% at 50% 0%)', opacity: 1 }
        ], { duration: 900, easing: 'cubic-bezier(.3, .7, .2, 1)' });
      }
      ref.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    agree.addEventListener('click', function () { unlock(ref.hidden); });
    try { if (sessionStorage.getItem('agreed')) { agree.classList.add('is-active'); ref.hidden = false; } } catch (e) {}
  }
  var more = document.getElementById('see-more');
  /* Le lien de config n'écrase celui du HTML que s'il est renseigné (différent de '#') */
  if (more && window.SITE.refsheetMoreUrl && window.SITE.refsheetMoreUrl !== '#') more.href = window.SITE.refsheetMoreUrl;
};
window.initCard();
