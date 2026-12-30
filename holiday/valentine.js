/* Valentine's show: plays once for about 15 seconds on phones and 20 on computers once the page has loaded and the cookie box is closed, then removes itself. Loaded by the homepage only on its dates, plays once and removes itself. */
(function () {
  function play() {
    var hero = document.querySelector('.hero'), pic = document.querySelector('.hero-media img');
    if (!hero || document.querySelector('.holiday-fx') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var c = document.createElement('canvas'), x = c.getContext('2d');
    if (!x) return;
    c.className = 'holiday-fx'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
    hero.appendChild(c);
    var W, H, V, phone, box, END = 20, t = 0, last = 0, next = .4, bigAt = 3, big = null, seen = true;
    var pinks = ['#ff5d8f', '#ff8fb1', '#e0245e', '#ffc2d4', '#ff3b5c'], bits = [], floats = [];
    var R = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.random() * a.length | 0]; };
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = hero.clientWidth; H = hero.clientHeight; V = Math.min(H, window.innerHeight); phone = W <= 860;
      c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      var h = hero.getBoundingClientRect(), p = pic && pic.getBoundingClientRect();
      box = p && { x: p.left - h.left, y: p.top - h.top, w: p.width, h: p.height };
    }
    function curve(a) { var s = Math.sin(a); return [s * s * s, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; } /* point on a heart, about 1 wide each way */
    function heart(r) { x.beginPath(); x.moveTo(0, r * .95); x.bezierCurveTo(-r * 1.5, -r * .1, -r * .85, -r * 1.15, 0, -r * .4); x.bezierCurveTo(r * .85, -r * 1.15, r * 1.5, -r * .1, 0, r * .95); }
    function pop() { /* a small burst in the shape of a heart */
      var px = phone ? R(.16, .84) * W : R(.55, .95) * W, py = phone && box ? box.y + R(.12, .5) * box.h : R(.1, .42) * V, s = phone ? R(80, 120) : R(110, 170), k = pick(pinks), n = phone ? 44 : 64;
      for (var i = 0; i < n; i++) { var q = curve(i / n * 6.283), f = i % 4 ? 1 : .55; bits.push({ x: px, y: py, vx: q[0] * s * f, vy: q[1] * s * f, life: R(1.3, 1.8), age: 0, c: i % 4 ? k : '#ffe3ec' }); }
    }
    function bigHeart() { /* one large heart drawn in sparkles, with a heartbeat */
      var s = phone ? Math.min(W * .2, 96) : Math.min(W * .075, 110), n = phone ? 210 : 230, i, q;
      big = { x: phone ? W / 2 : W * .75, y: phone && box ? box.y + box.h * .42 : V * .19, age: 0, p: [] };
      for (i = 0; i < n; i++) { q = curve(i / n * 6.283); var f = i % 3 ? R(.95, 1.05) : R(.1, .9); big.p.push({ x: q[0] * s * f, y: q[1] * s * f, w: R(0, 6), d: i / n * 1.1, c: i % 3 ? pick(pinks.slice(0, 3)) : '#ffe3ec', r: i % 3 ? R(2, 3.3) : R(1, 1.9) }); }
    }
    function add(kind) {
      var h = kind === 'heart';
      floats.push({ h: h, x: h ? (phone ? R(.04, .96) : pick([R(.5, .99), R(.52, .97), R(.005, .06)])) * W : R(0, 1) * W, y: h ? (phone && box ? box.y + box.h * R(.75, 1) : V * R(.8, 1.02)) : -12, age: 0, v: h ? R(38, 78) : R(38, 70), r: h ? (phone ? R(7, 16) : R(9, 23)) : R(4, 7), s: R(0, 6), a: h ? R(.75, 1) : .9, c: h ? pick(pinks) : pick(['#b3123f', '#d21f4a', '#ff8fb1']) });
    }
    function frame(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(frame);
      if (!seen || document.hidden) { last = 0; return; }
      var d = last ? Math.min((now - last) / 1000, .05) : .016; last = now; t += d;
      if (t > END + 3) { c.remove(); io && io.disconnect(); removeEventListener('resize', size); return; }
      x.clearRect(0, 0, W, H);
      var out = Math.max(0, Math.min(1, (END + 2.5 - t) / 2));
      if (phone && box) { /* soft evening light over the photo so the hearts show */
        x.fillStyle = 'rgba(30,4,16,' + (.62 * Math.max(0, Math.min(1, t / .8, (END + 1.5 - t) / 1.5))) + ')';
        x.beginPath(); x.roundRect ? x.roundRect(box.x, box.y, box.w, box.h, 18) : x.rect(box.x, box.y, box.w, box.h); x.fill();
      }
      if (t < END) {
        if (!big && t > bigAt) { bigHeart(); next = t + 6; }
        if (t > next) { pop(); next = t + R(1, 1.7); if (!big && next > bigAt - .6) next = bigAt + 9; }
        if (Math.random() < d * (phone ? 2 : 2.8)) add('heart');
        if (Math.random() < d * (phone ? 2 : 3.2)) add('petal');
      }
      floats = floats.filter(function (p) {
        p.age += d; p.s += d * (p.h ? 1.3 : 2.2); p.y += (p.h ? -1 : 1) * p.v * d; p.x += Math.sin(p.s) * (p.h ? 14 : 26) * d;
        var gone = p.h ? 60 : 0, top = p.h ? Math.max(0, Math.min(1, (p.y + 20) / 70)) : 1;
        x.save(); x.translate(p.x, p.y); x.globalAlpha = out * p.a * Math.min(1, p.age * 1.6) * top; x.fillStyle = p.c;
        if (p.h) {
          x.rotate(Math.sin(p.s) * .22); heart(p.r); x.fill();
          x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(-p.r * .48, -p.r * .38, p.r * .13, p.r * .25, .7, 0, 7); x.fill();
        } else { x.rotate(p.s * .7); x.scale(1, .35 + .65 * Math.abs(Math.cos(p.s))); x.beginPath(); x.moveTo(0, -p.r); x.quadraticCurveTo(p.r * 1.3, -p.r * .3, 0, p.r); x.quadraticCurveTo(-p.r * 1.3, -p.r * .3, 0, -p.r); x.fill(); }
        x.restore(); return p.h ? p.y > -gone : p.y < V + 20;
      });
      if (big) {
        big.age += d; var g = big.age, k = 1 + .1 * Math.pow(Math.max(0, Math.sin(g * 5.2)), 6) + .06 * Math.pow(Math.max(0, Math.sin(g * 5.2 - 1.1)), 6), fade = Math.min(1, (5.8 - g) / 1.1);
        if (fade > 0) big.p.forEach(function (p) {
          var on = Math.min(1, (g - p.d) * 3); if (on <= 0) return;
          x.globalAlpha = on * fade * (.72 + .28 * Math.sin(g * 6 + p.w)); x.fillStyle = p.c;
          var bx = big.x + p.x * k, by = big.y + p.y * k; x.beginPath(); x.arc(bx, by, p.r, 0, 7); x.fill(); x.globalAlpha *= .2; x.beginPath(); x.arc(bx, by, p.r * 3, 0, 7); x.fill();
        });
      }
      bits = bits.filter(function (p) {
        p.age += d; var f = 1 - p.age / p.life; if (f <= 0) return false;
        var z = Math.exp(-2.1 * d); p.vx *= z; p.vy = p.vy * z + 14 * d; p.x += p.vx * d; p.y += p.vy * d;
        x.globalAlpha = Math.min(1, f * 1.8); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2, 0, 7); x.fill();
        x.globalAlpha *= .2; x.beginPath(); x.arc(p.x, p.y, 5.5, 0, 7); x.fill(); return true;
      });
      x.globalAlpha = 1;
    }
    size(); if (phone) END = 15; addEventListener('resize', size);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }) : null;
    if (io) io.observe(hero);
    requestAnimationFrame(frame);
  }
  play();
})();
