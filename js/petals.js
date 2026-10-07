/* Pétales de cerisier qui tombent (canvas plein écran, derrière le contenu) */
(function () {
  var cfg = window.SITE.petals;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var canvas = document.createElement('canvas'); canvas.id = 'petals'; canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  var ctx = canvas.getContext('2d'), W, H, dpr, petals = [], imgs = [], loaded = 0;
  var rnd = function (r) { return r[0] + Math.random() * (r[1] - r[0]); };

  function resize() {
    dpr = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(initial) {
    return { img: imgs[Math.floor(Math.random() * imgs.length)], x: Math.random() * W,
      y: initial ? Math.random() * H : -50, size: rnd(cfg.size), vy: rnd(cfg.speed),
      sway: rnd(cfg.sway), phase: Math.random() * 6.28, freq: rnd([0.4, 1]),
      rot: Math.random() * 6.28, vr: rnd([-1, 1]), t: 0 };
  }
  var last = performance.now();
  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    ctx.clearRect(0, 0, W, H);
    petals.forEach(function (p, i) {
      p.t += dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      var x = p.x + Math.sin(p.t * p.freq + p.phase) * p.sway;
      if (p.y > H + 50) petals[i] = make(false);
      ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot);
      ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size); ctx.restore();
    });
    requestAnimationFrame(frame);
  }
  cfg.images.forEach(function (src) {
    var im = new Image();
    im.onload = function () {
      imgs.push(im);
      if (++loaded === cfg.images.length) {
        resize(); for (var i = 0; i < cfg.count; i++) petals.push(make(true)); requestAnimationFrame(frame);
      }
    };
    im.src = src;
  });
  addEventListener('resize', resize);
})();
