/* Fall show: leaves blow across and pumpkins pop up along the car photo. Loaded by the homepage only on its dates, plays once and removes itself. */
(function () {
  function play() {
    var hero = document.querySelector('.hero'), pic = document.querySelector('.hero-media img');
    if (!hero || !pic || document.querySelector('.holiday-fx') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var c = document.createElement('canvas'), x = c.getContext('2d');
    if (!x) return;
    c.className = 'holiday-fx'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
    hero.appendChild(c);
    var W, H, V, box, card, phone, t = 0, last = 0, seen = true, END = 15;
    var R = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.random() * a.length | 0]; }, clamp = function (v) { return Math.max(0, Math.min(1, v)); }, ease = function (v) { v = clamp(v); return v * v * (3 - 2 * v); };
    function oval(a, b, rx, ry, rot, col) { x.fillStyle = col; x.beginPath(); x.ellipse(a, b, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, 7); x.fill(); }
    function limb(p, w, col) { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }
    function photo() { x.beginPath(); x.roundRect ? x.roundRect(box.x, box.y, box.w, box.h, 18) : x.rect(box.x, box.y, box.w, box.h); }
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5), h = hero.getBoundingClientRect(), p = pic.getBoundingClientRect(), b = document.querySelector('.hero-badge'), r = b && b.getBoundingClientRect();
      W = hero.clientWidth; H = hero.clientHeight; V = Math.min(H, window.innerHeight); phone = W <= 860;
      c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      box = { x: p.left - h.left, y: p.top - h.top, w: p.width, h: p.height };
      card = r && r.width ? { l: r.left - h.left, r: r.right - h.left, y: r.top - h.top } : { l: box.x, r: box.x + box.w * .4, y: box.y + box.h };
    }
    size();
    END = 16;
    var leaves = [], pumps = [], tones = ['#e8792b', '#c8451f', '#f0a93a', '#a83a1c', '#d98f2b'];
    var MAPLE = [[0, -1], [.16, -.62], [.42, -.74], [.36, -.36], [.86, -.44], [.7, -.14], [.95, .06], [.42, .28], [.5, .52], [.06, .42]];
    function leaf(p, a) { /* a maple leaf or a plain one, turning in the air */
      x.save(); x.globalAlpha = a; x.translate(p.x, p.y); x.rotate(p.s * .6); x.scale(p.r * (.3 + .7 * Math.abs(Math.cos(p.s * .8))), p.r); x.fillStyle = p.c; x.beginPath();
      if (p.m) { MAPLE.forEach(function (q) { x.lineTo(q[0], q[1]); }); for (var i = 9; i >= 0; i--) x.lineTo(-MAPLE[i][0], MAPLE[i][1]); }
      else { x.moveTo(0, -1); x.quadraticCurveTo(.95, -.1, 0, .9); x.quadraticCurveTo(-.95, -.1, 0, -1); }
      x.fill(); limb([0, -.6, 0, 1.15], .09, 'rgba(70,25,5,.55)'); x.restore();
    }
    [[.56, 0, .8], [.66, 0, 1.15], [.79, 0, .92], [.9, 0, 1.25], [.735, 1, .62]].forEach(function (p, i) { pumps.push({ x: p[0], back: p[1], r: p[2] * (phone ? 24 : 27), at: 1 + i * .45, c: i % 2 ? '#ee7f22' : '#e26a17' }); });
    pumps.push({ card: .24, r: phone ? 13 : 15, at: 3.4, c: '#f0912f' }); pumps.push({ card: .4, r: phone ? 9 : 11, at: 3.8, c: '#f3ead2' });
    function pumpkin(px, py, r, col, g) {
      if (g <= 0) return; var b = Math.sin(Math.min(1, g) * 3.14) * .22, k; x.save(); x.translate(px, py); x.scale(Math.min(1, g * 1.3) * (1 + b), Math.min(1, g * 1.3) * (1 - b * .5));
      oval(0, -r * .02, r * 1.2, r * .16, 0, 'rgba(0,0,0,.3)'); limb([0, -r * 1.35, r * .06, -r * 1.72, r * .28, -r * 1.86], r * .22, '#5d7a2f');
      [-.72, .72, -.4, .4, 0].forEach(function (q, i) { oval(q * r, -r * .72, r * (.46 - Math.abs(q) * .1), r * (.72 - Math.abs(q) * .12), 0, col); x.strokeStyle = 'rgba(110,40,0,.35)'; x.lineWidth = 1.2; x.stroke(); });
      oval(-r * .28, -r * 1.05, r * .1, r * .24, .3, 'rgba(255,255,255,.3)'); x.restore();
    }
    function draw(d, out) {
      var gust = 70 + 55 * Math.sin(t * .9) + 30 * Math.sin(t * 2.3);
      if (Math.random() < d * (phone ? 5 : 8) && t < END - 2.5) leaves.push({ x: R(-.35, .85) * W, y: R(-.02, .1) * V - 14, s: R(0, 6), v: R(38, 70), r: R(7, 13), m: Math.random() < .6, c: pick(tones), k: R(.7, 1.3) });
      x.globalAlpha = out; x.save(); photo(); x.clip(); x.fillStyle = 'rgba(120,50,5,.14)'; x.fillRect(box.x, box.y, box.w, box.h);
      pumps.slice().sort(function (a, b) { return (b.back || 0) - (a.back || 0); }).forEach(function (p) { var g = clamp((t - p.at) / .7); if (p.card === undefined) pumpkin(box.x + p.x * box.w, box.y + box.h - (p.back ? 20 : 5), p.r, p.c, g); else pumpkin(card.l + (card.r - card.l) * p.card, card.y + 1, p.r, p.c, g); }); x.restore();
      leaves = leaves.filter(function (p) { p.s += d * 2.4 * p.k; p.y += (p.v + Math.sin(p.s * 1.3) * 26) * d; p.x += gust * p.k * d; leaf(p, out * .95); return p.y < V + 16 && p.x < W + 20; });
    }
    function frame(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(frame);
      if (!seen || document.hidden) { last = 0; return; }
      var d = last ? Math.min((now - last) / 1000, .05) : .016; last = now; t += d;
      if (t > END) { c.remove(); io && io.disconnect(); removeEventListener('resize', size); return; }
      x.clearRect(0, 0, W, H); draw(d, clamp((END - t) / 1.4) * clamp(t / .6)); x.globalAlpha = 1;
    }
    addEventListener('resize', size);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }) : null;
    if (io) io.observe(hero);
    requestAnimationFrame(frame);
  }
  play();
})();
