/* Toad race: three toads hop across the car photo to a checkered finish line and the winner gets confetti. Loaded by the homepage only on its dates, plays once and removes itself. */
(function () {
  function play() {
    var hero = document.querySelector('.hero'), pic = document.querySelector('.hero-media img');
    if (!hero || !pic || document.querySelector('.holiday-fx') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var c = document.createElement('canvas'), x = c.getContext('2d');
    if (!x) return;
    c.className = 'holiday-fx'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
    hero.appendChild(c);
    var W, H, V, box, card, phone, t = 0, last = 0, seen = true, GO = 2.6, END = 17, wonAt = 0, winner = null, toads = [], bits = [], puffs = [];
    var R = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.random() * a.length | 0]; }, clamp = function (v) { return Math.max(0, Math.min(1, v)); };
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5), h = hero.getBoundingClientRect(), p = pic.getBoundingClientRect();
      W = hero.clientWidth; H = hero.clientHeight; V = Math.min(H, window.innerHeight); phone = W <= 860;
      c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      box = { x: p.left - h.left, y: p.top - h.top, w: p.width, h: p.height };
      var b = document.querySelector('.hero-badge'), r = b && b.getBoundingClientRect(); card = r && r.width ? { l: r.left - h.left, r: r.right - h.left, y: r.top - h.top } : null;
    }
    function on(p, a) { var q = box.x + a * box.w; return card && q > card.l - 6 && q < card.r + 4; } /* the toads start on top of the review card */
    function ground(p, a) { return on(p, a) ? card.y + 2 : box.y + box.h - p.lane; }
    function oval(a, b, rx, ry, rot, col) { x.fillStyle = col; x.beginPath(); x.ellipse(a, b, rx, ry, rot || 0, 0, 7); x.fill(); }
    function limb(pts, w, col) { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); }
    function toad(p, out) {
      var r = p.r, up = p.h > 0 ? Math.sin(p.h * 3.14) : 0, air = p.h > 0 ? 1 : 0, sq = air ? 1 : 1 + .05 * Math.sin(t * 5 + p.s), gx = box.x + p.x * box.w, gy = p.h > 0 ? ground(p, p.from) + (ground(p, p.to) - ground(p, p.from)) * Math.min(1, p.h) : ground(p, p.x);
      x.globalAlpha = on(p, p.x) ? 0 : out * (.34 - .2 * up); oval(gx, gy + r * .08, r * (1.15 - .35 * up), r * .2, 0, '#000');
      x.globalAlpha = out; x.save(); x.translate(gx, gy - up * p.top); if (air) x.rotate((p.h - .5) * .7); x.scale(1 / sq, sq);
      if (air) { limb([-r * .5, -r * .4, -r * 1.15, -r * .1, -r * .95, r * .22, -r * 1.5, r * .3], r * .26, p.dark); limb([r * .55, -r * .35, r * 1.02, r * .02, r * 1.25, r * .05], r * .2, p.dark); }
      else { oval(-r * .55, -r * .36, r * .5, r * .36, -.35, p.dark); limb([-r * .8, -r * .1, -r * .12, -r * .07], r * .2, p.dark); limb([r * .5, -r * .45, r * .62, -r * .08, r * .84, -r * .05], r * .19, p.dark); }
      oval(0, -r * .6, r * .95, r * .56, -.24, p.c); oval(r * .56, -r * .82, r * .52, r * .4, -.05, p.c); oval(r * .22, -r * .38, r * .66, r * .27, -.2, '#f3e6b8');
      oval(r * .62, -r * .68, r * .4, r * .2, 0, '#f3e6b8');
      [[-.5, -.8, .12], [-.18, -.98, .1], [-.1, -.7, .09], [.15, -.92, .07], [-.68, -.55, .08]].forEach(function (b) { oval(b[0] * r, b[1] * r, b[2] * r, b[2] * r, 0, p.dark); });
      oval(r * .56, -r * 1.14, r * .25, r * .25, 0, p.c); oval(r * .6, -r * 1.15, r * .18, r * .18, 0, '#ffd84a'); oval(r * .64, -r * 1.15, r * .07, Math.sin(t * .9 + p.s) > .985 ? r * .02 : r * .13, 0, '#1b1408');
      x.strokeStyle = '#3b2a12'; x.lineWidth = Math.max(1, r * .06); x.beginPath(); x.moveTo(r * 1.04, -r * .8); x.quadraticCurveTo(r * .8, -r * .58, r * .42, -r * .7); x.stroke();
      if (p === winner && t > wonAt + .4) { x.fillStyle = '#ffd34d'; x.strokeStyle = '#9a6b06'; x.lineWidth = 1; x.beginPath(); x.moveTo(r * .2, -r * 1.36); x.lineTo(r * .12, -r * 1.86); x.lineTo(r * .37, -r * 1.6); x.lineTo(r * .54, -r * 1.98); x.lineTo(r * .71, -r * 1.6); x.lineTo(r * .96, -r * 1.86); x.lineTo(r * .88, -r * 1.36); x.closePath(); x.fill(); x.stroke(); }
      x.restore();
    }
    function finish(a) { /* checkered line on the drive and a flag */
      var fx = box.x + box.w * .86, y = box.y + box.h, s = phone ? 7 : 8, i, j, fh = box.h * .42, k = phone ? 7 : 8, wave;
      x.globalAlpha = a * .92; for (i = 0; i < 9; i++) for (j = 0; j < 3; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(fx + j * s - i * 1.6, y - (i + 1) * s, s, s); }
      x.globalAlpha = a; limb([fx + s * 3 + 2, y - s * 5, fx + s * 3 + 2, y - fh], 3, '#e9e4d6');
      for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) { wave = Math.sin(t * 5 - i * .8) * 2.4 * (i / 5); x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(fx + s * 3 + 2 - (i + 1) * k, y - fh + j * k + wave, k + .5, k + .5); }
    }
    function lights(a) { /* start lights: red, red, green */
      var w = phone ? 104 : 124, r = w * .115, cx = box.x + box.w * .5, y = box.y + box.h * .2, on = t < 1.2 ? 0 : t < 1.9 ? 1 : t < GO ? 2 : 3, i; if (a <= 0) return;
      x.globalAlpha = a; x.fillStyle = 'rgba(14,14,18,.9)'; x.beginPath(); x.roundRect ? x.roundRect(cx - w / 2, y - r * 1.7, w, r * 3.4, r * 1.2) : x.rect(cx - w / 2, y - r * 1.7, w, r * 3.4); x.fill();
      for (i = 0; i < 3; i++) { x.shadowBlur = on > i ? 16 : 0; x.shadowColor = i === 2 ? '#48e06a' : '#ff3b30'; oval(cx + (i - 1) * w * .3, y, r, r, 0, on > i ? (i === 2 ? '#48e06a' : '#ff3b30') : '#3a3a42'); } x.shadowBlur = 0;
    }
    function frame(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(frame);
      if (!seen || document.hidden) { last = 0; return; }
      var d = last ? Math.min((now - last) / 1000, .05) : .016, i; last = now; t += d;
      if (wonAt) END = wonAt + 6.5;
      if (t > END) { c.remove(); io && io.disconnect(); removeEventListener('resize', size); return; }
      x.clearRect(0, 0, W, H);
      var out = clamp((END - t) / 1.4) * clamp(t / .7), g;
      x.save(); x.beginPath(); x.roundRect ? x.roundRect(box.x, box.y, box.w, box.h, 18) : x.rect(box.x, box.y, box.w, box.h); x.clip();
      g = x.createLinearGradient(0, box.y + box.h * .45, 0, box.y + box.h); g.addColorStop(0, 'rgba(10,20,8,0)'); g.addColorStop(1, 'rgba(10,20,8,.5)'); x.globalAlpha = out; x.fillStyle = g; x.fillRect(box.x, box.y, box.w, box.h);
      finish(out); lights(clamp(t / .5) * clamp((GO + 1 - t) / .5));
      puffs = puffs.filter(function (p) { p.age += d; x.globalAlpha = out * .45 * (1 - p.age / .5); oval(p.x, p.y - p.age * 8, 3 + p.age * 16, 2 + p.age * 8, 0, '#e8dcc0'); return p.age < .5; });
      toads.forEach(function (p) {
        if (p.h > 0) { /* in the air */
          p.h += d / p.dur; p.x = p.from + (p.to - p.from) * Math.min(1, p.h);
          if (p.h >= 1) { p.h = 0; p.wait = p === winner ? R(.1, .22) : R(.1, .5); if (!on(p, p.x)) puffs.push({ x: box.x + p.x * box.w - p.r * .6, y: ground(p, p.x), age: 0 }); if (p.x >= .86 && !p.in) { p.in = 1; if (!winner) { winner = p; wonAt = t; for (i = 0; i < 90; i++) bits.push({ x: box.x + p.x * box.w, y: box.y + box.h - p.lane - p.r * 2, vx: R(-190, 110), vy: R(-330, -110), s: R(0, 6), r: R(2.5, 5), age: 0, c: pick(['#ffd34d', '#7ac74f', '#ffffff', '#e0242b', '#59b7ff']) }); } } }
        } else if (t > GO) { p.wait -= d; if (p.wait <= 0) { if (!p.in) { p.from = p.x; p.to = p.x + R(.085, .15) * p.pace; if (p.to > .86) p.to = p.spot; p.dur = R(.42, .56); p.top = R(1.6, 2.6) * p.r; p.h = .001; } else if (p === winner) { p.from = p.to = p.x; p.dur = .5; p.top = p.r * 1.7; p.h = .001; } else p.wait = 9; } }
        toad(p, out);
      });
      x.restore();
      bits = bits.filter(function (p) { p.age += d; p.s += d * 7; p.vx *= Math.exp(-1.4 * d); p.vy = Math.min(75, p.vy + 330 * d); p.x += p.vx * d + Math.sin(p.s) * .5; p.y += p.vy * d; x.save(); x.globalAlpha = out * clamp((4.5 - p.age) / 1.2); x.translate(p.x, p.y); x.rotate(p.s * .6); x.scale(1, Math.cos(p.s)); x.fillStyle = p.c; x.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); x.restore(); return p.age < 4.5 && p.y < V + 20; });
      x.globalAlpha = 1;
    }
    size();
    var k = phone ? 1 : 1.12, skin = [['#7fae4a', '#4d7a2b'], ['#b98a4e', '#7d5727'], ['#5fa58a', '#33705a']];
    for (var n = 0; n < 3; n++) toads.push({ x: .085 + n * .115, pace: 1.24 - n * .13, lane: (44 - n * 18) * k, r: (17 + n * 2) * k, c: skin[n][0], dark: skin[n][1], h: 0, wait: R(0, .3), s: R(0, 6), top: 30, spot: .905 - n * .012, in: 0 });
    addEventListener('resize', size);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }) : null;
    if (io) io.observe(hero);
    requestAnimationFrame(frame);
  }
  play();
})();
