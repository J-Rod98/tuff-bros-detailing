/* State Fair show: a Ferris wheel turns under strings of carnival lights. Loaded by the homepage only on its dates, plays once and removes itself. */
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
    var hues = ['#ffd34d', '#ff5a5f', '#59d0ff', '#8cf08a', '#ff8ff0'];
    function bulb(a, b, r, col, lit) { oval(a, b, r, r, 0, lit ? col : 'rgba(255,255,255,.28)'); if (lit) { var g = x.globalAlpha; x.globalAlpha = g * .28; oval(a, b, r * 2.7, r * 2.7, 0, col); x.globalAlpha = g; } }
    function draw(d, out) {
      var cx = box.x + box.w * .7, r = Math.min(box.h * .36, box.w * .29), cy = box.y + box.h * .5, a = t * .42, on = clamp((t - .8) * 1.4), k, q, px, py, i, g, n = 28, sw;
      x.globalAlpha = out; x.save(); photo(); x.clip();
      g = x.createLinearGradient(0, box.y, 0, box.y + box.h); g.addColorStop(0, 'rgba(24,14,58,.86)'); g.addColorStop(.6, 'rgba(70,24,72,.66)'); g.addColorStop(1, 'rgba(18,10,30,.6)'); x.fillStyle = g; x.fillRect(box.x, box.y, box.w, box.h);
      limb([cx, cy, cx - r * .62, box.y + box.h + 4], 5, '#d9d3e8'); limb([cx, cy, cx + r * .62, box.y + box.h + 4], 5, '#d9d3e8'); limb([cx - r * .38, cy + r * .72, cx + r * .38, cy + r * .72], 3, '#b9b1cf');
      x.strokeStyle = 'rgba(240,235,255,.85)'; x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, r * .86, 0, 7); x.stroke();
      for (k = 0; k < 10; k++) { q = a + k * .6283; limb([cx, cy, cx + Math.cos(q) * r, cy + Math.sin(q) * r], 1.5, 'rgba(240,235,255,.7)'); for (i = 2; i < 7; i++) bulb(cx + Math.cos(q) * r * i / 7.6, cy + Math.sin(q) * r * i / 7.6, 1.7, hues[(k + i) % 5], on > .5 && (Math.floor(t * 5) + i) % 5 < 3); }
      for (k = 0; k < n; k++) { q = a + k / n * 6.283; bulb(cx + Math.cos(q) * r * .93, cy + Math.sin(q) * r * .93, 2.5, hues[k % 5], on > .5 && (Math.floor(t * 6) + k) % 4 < 3); }
      bulb(cx, cy, 8, '#ffd34d', on > .5);
      for (k = 0; k < 10; k++) { /* cars hang straight down */
        q = a + k * .6283; px = cx + Math.cos(q) * r; py = cy + Math.sin(q) * r; sw = Math.sin(t * 2 + k) * .1; x.save(); x.translate(px, py); x.rotate(sw); limb([0, 0, 0, r * .07], 2, '#efeaff'); x.fillStyle = hues[k % 5]; x.beginPath(); x.moveTo(-r * .115, r * .12); x.lineTo(r * .115, r * .12); x.quadraticCurveTo(r * .1, r * .25, 0, r * .25); x.quadraticCurveTo(-r * .1, r * .25, -r * .115, r * .12); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-r * .13, r * .085); x.lineTo(0, r * .015); x.lineTo(r * .13, r * .085); x.fill(); x.restore();
      }
      x.restore();
      for (i = 0; i < 3; i++) { /* strings of lights over the top of the photo */
        var l = box.x + box.w * i / 3, w = box.w / 3, dip = box.h * .1, y0 = box.y + 4; x.strokeStyle = 'rgba(20,12,24,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(l, y0); x.quadraticCurveTo(l + w / 2, y0 + dip * 2, l + w, y0); x.stroke();
        for (k = 1; k < 8; k++) { q = k / 8; bulb(l + w * q, y0 + dip * 4 * q * (1 - q) + 4, 4, hues[(k + i) % 5], on > .2 && Math.sin(t * 4 + k * 1.9 + i) > -.55); }
      }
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
