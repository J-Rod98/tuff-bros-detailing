/* Mother's Day show: roses open around the car photo and petals drift by. Loaded by the homepage only on its dates, plays once and removes itself. */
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
    var petals = [], blooms = [], pinks = ['#f29ab2', '#fbd0d9', '#e36f90', '#fff0ea', '#f8b795'];
    /* a corner of the photo, then how far in from it */
    [[1, 0, -.03, .05, 1.25], [1, 0, -.13, .015, .95], [1, 0, -.015, .2, .9], [1, 0, -.21, .03, .66], [1, 0, -.05, .31, .62], [0, 0, .03, .05, 1.05], [0, 0, .12, .02, .74], [0, 0, .02, .18, .7], [1, 1, -.03, -.05, 1.2], [1, 1, -.14, -.03, .95], [1, 1, -.02, -.21, .82], [1, 1, -.24, -.02, .68]].forEach(function (b, i) { blooms.push({ b: b, c: pinks[i % 5], at: .5 + i * .22, s: R(0, 6) }); });
    function bloom(px, py, r, col, g, turn) {
      var L, k, n, a, rr; if (g <= 0) return;
      x.save(); x.translate(px, py); x.rotate(turn); x.scale(g, g);
      for (k = 0; k < 3; k++) { a = k * 2.1 + .5; oval(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, r * .52, r * .22, a, k % 2 ? '#4f8f4c' : '#6fae5e'); }
      for (L = 0; L < 4; L++) { n = 8 - L; rr = r * (1 - L * .23); for (k = 0; k < n; k++) { a = k / n * 6.283 + L * .5; oval(Math.cos(a) * rr * .56, Math.sin(a) * rr * .56, rr * .5, rr * .4, a, col); x.strokeStyle = 'rgba(150,40,80,.16)'; x.lineWidth = 1; x.stroke(); } oval(0, 0, rr * .62, rr * .62, 0, 'rgba(190,50,95,.09)'); }
      oval(0, 0, r * .12, r * .12, 0, '#f6cf6a'); x.restore();
    }
    function draw(d, out) {
      if (Math.random() < d * (phone ? 4 : 7) && t < END - 3) petals.push({ x: R(-.25, .9) * W, y: -10, s: R(0, 6), v: R(34, 62), r: R(4, 7.5), c: pick(pinks) });
      petals = petals.filter(function (p) { p.s += d * 1.9; p.y += p.v * d; p.x += (26 + Math.sin(p.s) * 30) * d; x.save(); x.globalAlpha = out * .92; x.translate(p.x, p.y); x.rotate(p.s * .7); x.scale(1, .35 + .65 * Math.abs(Math.cos(p.s))); x.fillStyle = p.c; x.beginPath(); x.moveTo(0, -p.r); x.quadraticCurveTo(p.r * 1.4, -p.r * .3, 0, p.r); x.quadraticCurveTo(-p.r * 1.4, -p.r * .3, 0, -p.r); x.fill(); x.restore(); return p.y < V + 12; });
      x.globalAlpha = out;
      blooms.forEach(function (q) { var b = q.b, g = clamp((t - q.at) / 1.3); g = g >= 1 ? 1 : 1 + 2.4 * Math.pow(g - 1, 3) + 1.4 * Math.pow(g - 1, 2); bloom(box.x + (b[0] + b[2]) * box.w, box.y + (b[1] + b[3]) * box.h, (phone ? 25 : 29) * b[4], q.c, g, q.s + Math.sin(t * .8 + q.s) * .06); });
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
