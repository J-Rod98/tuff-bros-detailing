/* Christmas show: string lights come on around the car photo while snow falls and piles up. Loaded by the homepage only on its dates, plays once and removes itself. */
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
    END = 18;
    var flakes = [], hues = ['#ff3b3b', '#36d66b', '#ffd34d', '#4aa8ff', '#ff8a3b'], i;
    function flake(any) { flakes.push({ x: R(-.05, 1.05) * W, y: any ? R(-.6, .5) * V : -8, r: R(1.1, 3.4), v: R(28, 66), s: R(0, 6) }); }
    for (i = 0; i < (phone ? 60 : 130); i++) flake(true);
    function pile(l, r, y, h) { /* a soft bank of snow */
      var k, n = 26, u, z; if (h < .5) return; x.beginPath(); x.moveTo(l, y + 3);
      for (k = 0; k <= n; k++) { u = k / n; z = h * Math.pow(Math.sin(u * 3.1416), .35) * (.72 + .2 * Math.sin(u * 11 + 1) + .12 * Math.sin(u * 23)); x.lineTo(l + (r - l) * u, y - z); }
      x.lineTo(r, y + 3); x.fillStyle = '#f7fbff'; x.fill(); x.strokeStyle = 'rgba(150,185,225,.55)'; x.lineWidth = 1; x.stroke();
    }
    function draw(d, out) {
      var deep = ease((t - 1) / 10), g, k, n = phone ? 30 : 34, per = [], w = box.w, h = box.h, q, lx, ly, on, tot = w + 2 * h * .82;
      x.globalAlpha = out; x.save(); photo(); x.clip(); g = x.createLinearGradient(0, box.y, 0, box.y + h); g.addColorStop(0, 'rgba(12,24,58,.66)'); g.addColorStop(1, 'rgba(20,38,70,.34)'); x.fillStyle = g; x.fillRect(box.x, box.y, w, h);
      pile(box.x - 12, box.x + w + 12, box.y + h, deep * h * .085); x.restore();
      pile(card.l + 4, card.r - 4, card.y + 1, deep * 11);
      for (k = 0; k <= n; k++) { q = k / n * tot; if (q < h * .82) per.push([box.x, box.y + h * .82 - q]); else if (q < h * .82 + w) per.push([box.x + q - h * .82, box.y]); else per.push([box.x + w, box.y + q - h * .82 - w]); }
      x.strokeStyle = '#1f4a2a'; x.lineWidth = 2.5; x.beginPath(); per.forEach(function (p, i) { x.lineTo(p[0] + Math.sin(i * 2.4) * 2.5, p[1] + Math.cos(i * 2.1) * 2.5); }); x.stroke();
      per.forEach(function (p, i) { /* bulbs come on one by one, then twinkle */
        on = t > .8 + i * .07 && Math.sin(t * 3.2 + i * 2.1) > -.6; lx = p[0] + Math.sin(i * 2.4) * 2.5; ly = p[1] + Math.cos(i * 2.1) * 2.5 + 5;
        if (on) { x.globalAlpha = out * .3; oval(lx, ly, 13, 13, 0, hues[i % 5]); x.globalAlpha = out; } oval(lx, ly, 4, 5.6, 0, on ? hues[i % 5] : 'rgba(120,130,140,.9)'); x.fillStyle = '#1f4a2a'; x.fillRect(lx - 2.4, ly - 7.5, 4.8, 3.4); if (on) oval(lx - 1.2, ly - 1.6, 1, 1.7, 0, 'rgba(255,255,255,.85)');
      });
      if (Math.random() < d * (phone ? 9 : 20) && t < END - 2) flake();
      flakes = flakes.filter(function (p) { p.s += d * 1.2; p.y += p.v * d; p.x += Math.sin(p.s) * 18 * d; x.globalAlpha = out * (p.r > 2.4 ? .95 : .75); oval(p.x, p.y, p.r, p.r, 0, '#fff'); return p.y < V + 8; });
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
