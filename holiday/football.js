/* Football show: three kicks sail through goalposts over the car photo. Loaded by the homepage only on its dates, plays once and removes itself. */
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
    END = 13.5;
    var bits = [], kicks = [1.6, 4.9, 8.2], made = 0, shout = -9, reds = ['#c8102e', '#ffffff', '#e8384f', '#f6f1e6', '#9d2235'];
    function ball(px, py, r, a) {
      x.save(); x.translate(px, py); x.rotate(a);
      x.fillStyle = '#8a4b22'; x.beginPath(); x.moveTo(-r * 1.6, 0); x.quadraticCurveTo(0, -r * 1.75, r * 1.6, 0); x.quadraticCurveTo(0, r * 1.75, -r * 1.6, 0); x.fill();
      x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(-r * 1.3, -r * .15); x.quadraticCurveTo(0, -r * 1.5, r * 1.3, -r * .15); x.quadraticCurveTo(0, -r * .9, -r * 1.3, -r * .15); x.fill();
      limb([-r * .95, -r * .5, -r * .85, 0, -r * .95, r * .5], r * .17, '#fff'); limb([r * .95, -r * .5, r * .85, 0, r * .95, r * .5], r * .17, '#fff');
      limb([-r * .45, -r * .2, r * .45, -r * .2], r * .12, '#fff'); for (var k = -1.5; k < 2; k++) limb([k * r * .26, -r * .4, k * r * .26, 0], r * .1, '#fff'); x.restore();
    }
    function draw(d, out) {
      var gx = box.x + box.w * .68, bar = box.y + box.h * .4, hw = box.w * .115, top = box.y + box.h * .06, base = box.y + box.h * .8, sx = card.l + (card.r - card.l) * .55, sy = card.y - 14, i, u, r, px, py, y = '#ffd23f';
      x.globalAlpha = out; x.save(); photo(); x.clip(); x.fillStyle = 'rgba(20,4,8,.3)'; x.fillRect(box.x, box.y, box.w, box.h); x.restore();
      limb([gx, base, gx, bar], 7, '#caa21b'); limb([gx - hw, top, gx - hw, bar, gx + hw, bar, gx + hw, top], 5, y);
      u = Math.sin(t * 6) * 3; limb([gx - hw, top, gx - hw - 9, top + 3 + u], 3, '#e8384f'); limb([gx + hw, top, gx + hw - 9, top + 3 - u], 3, '#e8384f');
      for (i = 0; i < 3; i++) {
        u = (t - kicks[i]) / 1.35;
        if (u < 0 && (i === 0 || t > kicks[i - 1] + 1.9)) { limb([sx - 7, card.y, sx, card.y - 6, sx + 7, card.y], 3, '#ff9f2e'); ball(sx, sy - 10, 13, -1.35); break; }
        if (u >= 0 && u < 1.25) { px = sx + (gx + [0, -hw * .45, hw * .4][i] - sx) * u; py = sy - 10 + (bar - box.h * .17 - sy + 10) * u - Math.sin(Math.min(1, u) * 3.14) * box.h * .3; r = 13 - 6 * u; x.globalAlpha = out * clamp((1.25 - u) * 5); ball(px, py, r, -1.35 + t * 11); x.globalAlpha = out; }
        if (u >= 1 && made === i) { made++; shout = t; for (var k = 0; k < 70; k++) bits.push({ x: gx + R(-hw, hw), y: bar - box.h * .14, vx: R(-180, 180), vy: R(-230, 10), s: R(0, 6), r: R(2.5, 5), age: 0, c: pick(reds) }); }
      }
      bits = bits.filter(function (p) { p.age += d; p.s += d * 7; p.vx *= Math.exp(-1.3 * d); p.vy = Math.min(80, p.vy + 320 * d); p.x += p.vx * d; p.y += p.vy * d; x.save(); x.globalAlpha = out * clamp((4 - p.age) / 1.2); x.translate(p.x, p.y); x.rotate(p.s * .6); x.scale(1, Math.cos(p.s)); x.fillStyle = p.c; x.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); x.restore(); return p.age < 4 && p.y < V + 20; });
      u = t - shout; if (u < 1.7) { var z = u < .18 ? u / .18 * 1.15 : 1.15 - .15 * clamp((u - .18) / .12); x.save(); x.globalAlpha = out * clamp((1.7 - u) * 4); x.translate(box.x + box.w * .27, box.y + box.h * .2); x.rotate(-.08); x.scale(z, z); x.font = '700 ' + box.w * .115 + 'px "Barlow Condensed", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = '#9d1029'; x.strokeText("IT'S GOOD!", 0, 0, box.w * .46); x.fillStyle = '#fff'; x.fillText("IT'S GOOD!", 0, 0, box.w * .46); x.restore(); }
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
