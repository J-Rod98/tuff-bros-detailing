/* Easter show: a sunrise over the car photo, spring flowers growing in along the bottom and a few butterflies. Loaded by the homepage only on its dates, plays once and removes itself. */
(function () {
  function play() {
    var hero = document.querySelector('.hero'), pic = document.querySelector('.hero-media img');
    if (!hero || !pic || document.querySelector('.holiday-fx') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var c = document.createElement('canvas'), x = c.getContext('2d');
    if (!x) return;
    c.className = 'holiday-fx'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
    hero.appendChild(c);
    var W, H, V, box, phone, t = 0, last = 0, seen = true, END = 16, flowers = [], flies = [], petals = [], i;
    var R = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.random() * a.length | 0]; };
    var clamp = function (v) { return Math.max(0, Math.min(1, v)); }, ease = function (v) { v = clamp(v); return v * v * (3 - 2 * v); }, grow = function (v) { v = clamp(v); return v >= 1 ? 1 : 1 + 2.2 * Math.pow(v - 1, 3) + 1.2 * Math.pow(v - 1, 2); };
    var pastel = ['#f7a8c4', '#c9a7f0', '#ffd66b', '#ff9f8a', '#fff4f7'];
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5), h = hero.getBoundingClientRect(), p = pic.getBoundingClientRect();
      W = hero.clientWidth; H = hero.clientHeight; V = Math.min(H, window.innerHeight); phone = W <= 860;
      c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      box = { x: p.left - h.left, y: p.top - h.top, w: p.width, h: p.height };
    }
    function frameClip() { x.beginPath(); x.roundRect ? x.roundRect(box.x, box.y, box.w, box.h, 18) : x.rect(box.x, box.y, box.w, box.h); }
    function flower(f, out) {
      var g = grow((t - f.at) / 1.7), k, a; if (t < f.at) return;
      var h = f.h * g * (1 - .35 * (1 - out)), sway = Math.sin(t * 1.3 + f.s) * 4 * g, bx = box.x + f.x * box.w, by = box.y + box.h + 3, tx = bx + sway + f.lean * g, ty = by - h;
      x.globalAlpha = out; x.strokeStyle = f.green; x.lineWidth = f.r * .2 + 1; x.lineCap = 'round';
      x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx, by - h * .55, tx, ty); x.stroke();
      x.fillStyle = f.green; for (k = -1; k < 2; k += 2) { x.save(); x.translate(bx, by - h * .12); x.rotate(k * .42); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(k * f.r * .75, -h * .3, 0, -h * .56); x.quadraticCurveTo(-k * f.r * .1, -h * .3, 0, 0); x.fill(); x.restore(); }
      var b = grow((t - f.at - .8) / 1.2) * f.r; if (t < f.at + .8) return;
      x.save(); x.translate(tx, ty); x.rotate(sway * .02 + f.lean * .012);
      if (f.daisy) {
        x.fillStyle = f.c; for (k = 0; k < 11; k++) { a = k / 11 * 6.283; x.beginPath(); x.ellipse(Math.cos(a) * b * .62, Math.sin(a) * b * .62, b * .44, b * .19, a, 0, 7); x.fill(); }
        x.fillStyle = '#f2b530'; x.beginPath(); x.arc(0, 0, b * .32, 0, 7); x.fill();
      } else { /* tulip */
        x.fillStyle = f.c; x.beginPath(); x.moveTo(0, b * .7); x.bezierCurveTo(-b * 1.15, b * .6, -b * .95, -b * .5, -b * .72, -b); x.quadraticCurveTo(-b * .4, -b * .6, 0, -b * 1.12); x.quadraticCurveTo(b * .4, -b * .6, b * .72, -b); x.bezierCurveTo(b * .95, -b * .5, b * 1.15, b * .6, 0, b * .7); x.fill();
        x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(0, b * .62); x.quadraticCurveTo(-b * .55, -b * .2, 0, -b * 1.08); x.quadraticCurveTo(b * .55, -b * .2, 0, b * .62); x.fill();
      }
      x.restore();
    }
    function butterfly(p, out) {
      var k, w = .25 + .75 * Math.abs(Math.sin(t * 9 + p.s)), r = p.r; x.save(); x.translate(p.x, p.y); x.rotate(Math.sin(t * 1.6 + p.s) * .3 + p.dir * .35); x.globalAlpha = out * Math.min(1, p.age);
      for (k = -1; k < 2; k += 2) { x.save(); x.scale(k * w, 1); x.fillStyle = p.c; x.beginPath(); x.ellipse(r * .62, -r * .38, r * .68, r * .46, -.6, 0, 7); x.fill(); x.beginPath(); x.ellipse(r * .48, r * .36, r * .46, r * .34, .6, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(r * .82, -r * .5, r * .14, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = '#3a2540'; x.beginPath(); x.ellipse(0, 0, r * .09, r * .5, 0, 0, 7); x.fill(); x.restore();
    }
    function frame(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(frame);
      if (!seen || document.hidden) { last = 0; return; }
      var d = last ? Math.min((now - last) / 1000, .05) : .016, k; last = now; t += d;
      if (t > END) { c.remove(); io && io.disconnect(); removeEventListener('resize', size); return; }
      x.clearRect(0, 0, W, H);
      var out = clamp((END - t) / 2), dark = ease(t / .8) * (1 - ease((t - 1.6) / 4.6)), rise = ease((t - 1) / 5.5), glow = ease((t - .9) / 2.2) * (1 - .55 * ease((t - 7) / 3)) * out;
      var sx = box.x + box.w * .6, sy = box.y + box.h * (.34 - .24 * rise), r = Math.max(box.w, box.h), g;
      x.save(); frameClip(); x.clip();
      g = x.createLinearGradient(0, box.y, 0, box.y + box.h); g.addColorStop(0, 'rgba(28,22,66,' + .86 * dark + ')'); g.addColorStop(.55, 'rgba(92,44,96,' + .7 * dark + ')'); g.addColorStop(1, 'rgba(24,16,44,' + .8 * dark + ')'); x.fillStyle = g; x.fillRect(box.x, box.y, box.w, box.h);
      x.globalCompositeOperation = 'lighter';
      g = x.createRadialGradient(sx, sy, 0, sx, sy, r * (.36 + .4 * rise)); g.addColorStop(0, 'rgba(255,236,190,' + .85 * glow + ')'); g.addColorStop(.16, 'rgba(255,190,110,' + .5 * glow + ')'); g.addColorStop(.5, 'rgba(255,130,120,' + .2 * glow + ')'); g.addColorStop(1, 'rgba(255,120,150,0)'); x.fillStyle = g; x.fillRect(box.x, box.y, box.w, box.h);
      x.translate(sx, sy); x.rotate(t * .045); /* slow rays */
      for (k = 0; k < 14; k++) { x.rotate(6.283 / 14); g = x.createLinearGradient(0, 0, 0, -r * .85); g.addColorStop(0, 'rgba(255,225,160,' + .15 * glow + ')'); g.addColorStop(1, 'rgba(255,225,160,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(-r * (.08 + .03 * (k % 3)), -r * .85); x.lineTo(r * (.08 + .03 * (k % 3)), -r * .85); x.fill(); }
      x.restore();
      x.save(); frameClip(); x.clip(); flowers.forEach(function (f) { flower(f, out); }); x.restore(); x.globalAlpha = 1;
      if (t > 4 && t < END - 3 && Math.random() < d * (phone ? 1.6 : 3)) petals.push({ x: R(0, 1) * W, y: -8, s: R(0, 6), v: R(26, 48), r: R(3.5, 6), c: pick(pastel) });
      petals = petals.filter(function (p) { p.s += d * 1.8; p.y += p.v * d; p.x += Math.sin(p.s) * 24 * d; x.save(); x.globalAlpha = out * .85; x.translate(p.x, p.y); x.rotate(p.s * .7); x.scale(1, .35 + .65 * Math.abs(Math.cos(p.s))); x.fillStyle = p.c; x.beginPath(); x.moveTo(0, -p.r); x.quadraticCurveTo(p.r * 1.3, -p.r * .3, 0, p.r); x.quadraticCurveTo(-p.r * 1.3, -p.r * .3, 0, -p.r); x.fill(); x.restore(); return p.y < V + 12; });
      if (flies.length < (phone ? 3 : 5) && t > 5 + flies.length * 1.1) { k = flies.length % 2 ? -1 : 1; flies.push({ dir: k, x: k > 0 ? box.x - 10 : box.x + box.w + 10, y: box.y + R(.35, .7) * box.h, r: phone ? R(9, 13) : R(11, 17), s: R(0, 6), v: R(24, 40), age: 0, c: pick(['#ffb347', '#c9a7f0', '#8fd0ff', '#f7a8c4']) }); }
      flies.forEach(function (p) { p.age += d; p.x += p.dir * p.v * d + Math.sin(t * 2.1 + p.s) * 22 * d; p.y += Math.cos(t * 2.7 + p.s) * 34 * d - 5 * d; butterfly(p, out); });
      x.globalAlpha = 1;
    }
    size();
    var n = phone ? 15 : 19;
    for (i = 0; i < n; i++) flowers.push({ x: (i + R(.2, .8)) / n, h: R(.13, .27) * box.h, r: R(8, 12.5) * (phone ? 1 : 1.1), at: 2.4 + R(0, 2.6), s: R(0, 6), lean: R(-9, 9), daisy: i % 3 === 1, c: i % 3 === 1 ? '#ffffff' : pastel[i % 4], green: pick(['#4f9a4a', '#6bb45a', '#3f8546']) });
    flowers.sort(function (a, b) { return b.h - a.h; });
    addEventListener('resize', size);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }) : null;
    if (io) io.observe(hero);
    requestAnimationFrame(frame);
  }
  play();
})();
