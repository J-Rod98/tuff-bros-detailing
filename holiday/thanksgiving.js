/* Thanksgiving show: leaves fall and a turkey struts across the car photo. Loaded by the homepage only on its dates, plays once and removes itself. */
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
    END = 17;
    var leaves = [], tones = ['#c8651f', '#9c3a17', '#e0a035', '#7d4a1e', '#d07b28'];
    var MAPLE = [[0, -1], [.16, -.62], [.42, -.74], [.36, -.36], [.86, -.44], [.7, -.14], [.95, .06], [.42, .28], [.5, .52], [.06, .42]];
    function leaf(p, a) { /* a maple leaf or a plain one, turning in the air */
      x.save(); x.globalAlpha = a; x.translate(p.x, p.y); x.rotate(p.s * .6); x.scale(p.r * (.3 + .7 * Math.abs(Math.cos(p.s * .8))), p.r); x.fillStyle = p.c; x.beginPath();
      if (p.m) { MAPLE.forEach(function (q) { x.lineTo(q[0], q[1]); }); for (var i = 9; i >= 0; i--) x.lineTo(-MAPLE[i][0], MAPLE[i][1]); }
      else { x.moveTo(0, -1); x.quadraticCurveTo(.95, -.1, 0, .9); x.quadraticCurveTo(-.95, -.1, 0, -1); }
      x.fill(); limb([0, -.6, 0, 1.15], .09, 'rgba(70,25,5,.55)'); x.restore();
    }
    function turkey(px, py, r, fan, step) {
      var k, a, L = r * (1.05 + .55 * fan), bob = Math.abs(Math.sin(step)) * r * .07, cols = ['#7b4420', '#c9702a', '#5e3217']; x.save(); x.translate(px, py); oval(0, 0, r * 1.1, r * .14, 0, 'rgba(0,0,0,.3)');
      a = Math.sin(step) * .5; limb([-r * .05, -r * .4, -r * .05 + a * r * .5, -r * .02, r * .16 + a * r * .5, -r * .02], r * .1, '#e59a2f'); limb([r * .18, -r * .4, r * .18 - a * r * .5, -r * .02, r * .39 - a * r * .5, -r * .02], r * .1, '#e59a2f'); x.translate(0, -bob);
      for (k = 0; k < 11; k++) { a = 3.3 + k / 10 * (.3 + 1.85 * fan); x.save(); x.translate(-r * .18, -r * .95); x.rotate(a); oval(L * .56, 0, L * .56, r * (.13 + .1 * fan), 0, cols[k % 3]); oval(L * .98, 0, L * .15, r * (.11 + .08 * fan), 0, '#f5deb0'); x.restore(); }
      oval(0, -r * .85, r * .82, r * .6, -.12, '#6b3b1c'); oval(-r * .16, -r * .88, r * .5, r * .32, .16, '#8d5227'); oval(-r * .3, -r * .84, r * .3, r * .18, .2, '#4c2913');
      limb([r * .6, -r * 1.05, r * .78, -r * 1.5, r * .84, -r * 1.76], r * .27, '#6b3b1c'); oval(r * .88, -r * 1.84, r * .24, r * .21, 0, '#b9583a');
      x.fillStyle = '#f2b233'; x.beginPath(); x.moveTo(r * 1.07, -r * 1.93); x.lineTo(r * 1.36, -r * 1.8); x.lineTo(r * 1.06, -r * 1.73); x.fill(); oval(r * 1.08, -r * 1.6, r * .075, r * .17, 0, '#d8232a'); oval(r * .94, -r * 1.9, r * .06, r * .06, 0, '#fff'); oval(r * .955, -r * 1.9, r * .032, r * .032, 0, '#111'); x.restore();
    }
    function draw(d, out) {
      if (Math.random() < d * (phone ? 3.6 : 6) && t < END - 3.5) leaves.push({ x: R(0, 1) * W, y: -14, s: R(0, 6), v: R(30, 54), r: R(7, 13), m: Math.random() < .55, c: pick(tones), k: R(.6, 1.1) });
      var g, a = card.r - 40, b = box.x + box.w * .7, e = box.x + box.w + 60, go = clamp((t - 1.2) / 3.6), off = clamp((t - 11) / 3.2), px = a + (b - a) * go + (e - b) * off, moving = (go > 0 && go < 1) || off > 0, fan = ease((t - 5) / .8) * (1 - ease((t - 10.2) / .7));
      x.globalAlpha = out; x.save(); photo(); x.clip(); g = x.createRadialGradient(box.x + box.w * .8, box.y, 0, box.x + box.w * .8, box.y, box.w); g.addColorStop(0, 'rgba(255,190,90,.36)'); g.addColorStop(1, 'rgba(120,50,10,.2)'); x.fillStyle = g; x.fillRect(box.x, box.y, box.w, box.h);
      turkey(px, box.y + box.h - 8, phone ? 33 : 38, fan, moving ? t * 8 : 0); x.restore();
      leaves = leaves.filter(function (p) { p.s += d * 1.5 * p.k; p.y += p.v * d; p.x += Math.sin(p.s) * 36 * d; leaf(p, out * .95); return p.y < V + 16; });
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
