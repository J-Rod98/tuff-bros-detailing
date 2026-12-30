/* New Year show: plays once for about 15 seconds on phones and 22 on computers once the page has loaded and the cookie box is closed, then removes itself. Loaded by the homepage only on its dates, plays once and removes itself. */
(function () {
  function play() {
    var hero = document.querySelector('.hero'), pic = document.querySelector('.hero-media img');
    if (!hero || document.querySelector('.holiday-fx') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var c = document.createElement('canvas'), x = c.getContext('2d');
    if (!x) return;
    c.className = 'holiday-fx'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
    hero.appendChild(c);
    var W, H, V, phone, box, END = 22, t = 0, last = 0, next = .2, wordAt = 3, seen = true;
    var gold = ['#ffe9a8', '#e8c15a', '#ffd34d', '#ff5a5f', '#ffffff'], bits = [], rockets = [], floats = [];
    var R = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.random() * a.length | 0]; };
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = hero.clientWidth; H = hero.clientHeight; V = Math.min(H, window.innerHeight); phone = W <= 860;
      c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      var h = hero.getBoundingClientRect(), p = pic && pic.getBoundingClientRect();
      box = p && { x: p.left - h.left, y: p.top - h.top, w: p.width, h: p.height };
    }
    function rocket() {
      var y = phone ? R(.08, .34) * V : R(.08, .4) * V, x0 = phone ? R(.12, .88) * W : R(.5, .96) * W;
      rockets.push({ x: x0 + R(-30, 30), y: y + 230, tx: x0, ty: y, sy: y + 230, a: 0 });
    }
    function burst(px, py) {
      var n = phone ? 60 : 90, s = phone ? R(120, 190) : R(170, 270), k = pick(gold), k2 = pick(gold), ring = Math.random() < .35;
      for (var i = 0; i < n; i++) {
        var a = i / n * 6.283 + R(-.05, .05), v = ring ? s : s * R(.35, 1);
        bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: R(1.1, 1.8), age: 0, c: i % 3 ? k : k2, g: 55 });
      }
    }
    function word() {
      var n = new Date(), year = String(n.getFullYear() + (n.getMonth() > 5 ? 1 : 0)); /* the new year, spelled out in sparks */
      var o = document.createElement('canvas'), q = o.getContext('2d'), w = phone ? Math.min(W * .74, 380) : W * .3, h = w * .42;
      o.width = w; o.height = h; q.font = '700 ' + (h * .98) + 'px "Barlow Condensed", Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.fillText(year, w / 2, h / 2, w);
      var d = q.getImageData(0, 0, o.width, o.height).data, st = phone ? 5 : 6, cx = phone ? W / 2 : W * .75, cy = phone && box ? box.y + box.h * .3 : V * .2;
      for (var j = 0; j < o.height; j += st) for (var i = 0; i < o.width; i += st) if (d[(j * o.width + i) * 4 + 3] > 120)
        bits.push({ x: cx, y: cy, tx: cx - w / 2 + i, ty: cy - h / 2 + j, life: R(4.2, 5), age: 0, c: pick(gold.slice(0, 2)), g: 0 });
    }
    function add(kind) {
      var b = kind === 'balloon';
      floats.push({ b: b, x: b ? (phone ? pick([R(.03, .12), R(.88, .97)]) : pick([R(.52, .53), R(.93, .98), R(.01, .05)])) * W : R(0, 1) * W, age: 0, y: b ? (phone && box ? box.y + box.h : V + 60) : -12, v: b ? R(50, 80) : R(45, 85), r: b ? (phone ? R(13, 18) : R(18, 26)) : R(3, 6), s: R(0, 6), c: pick(b ? ['#e8c15a', '#d21f26', '#c9982f'] : gold) });
    }
    function frame(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(frame);
      if (!seen || document.hidden) { last = 0; return; }
      var d = last ? Math.min((now - last) / 1000, .05) : .016; last = now; t += d;
      if (t > END + 3) { c.remove(); io && io.disconnect(); removeEventListener('resize', size); return; }
      x.clearRect(0, 0, W, H);
      if (phone && box) { /* dusk over the photo so the sparks show */
        x.fillStyle = 'rgba(8,8,18,' + (.74 * Math.max(0, Math.min(1, t / .8, (END + 1.5 - t) / 1.5))) + ')';
        x.beginPath(); x.roundRect ? x.roundRect(box.x, box.y, box.w, box.h, 18) : x.rect(box.x, box.y, box.w, box.h); x.fill();
      }
      if (t < END) {
        if (t > next) { rocket(); if (Math.random() < .3) rocket(); next = t + R(.7, 1.3); if (next > wordAt - .5 && next < wordAt + 3) next = wordAt + 3; }
        if (wordAt && t > wordAt && !play.done) { word(); play.done = 1; }
        if (Math.random() < d * (phone ? 5 : 9)) add('confetti');
        if (Math.random() < d * .45) add('balloon');
      }
      rockets = rockets.filter(function (r) {
        r.a += d / .75; var e = 1 - Math.pow(1 - Math.min(r.a, 1), 2), py = r.y; r.y = r.sy + (r.ty - r.sy) * e; r.x += (r.tx - r.x) * d * 3;
        x.strokeStyle = 'rgba(255,225,150,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(r.x, r.y); x.lineTo(r.x, Math.max(py, r.y + 10)); x.stroke();
        if (r.a >= 1) burst(r.tx, r.ty); return r.a < 1;
      });
      bits = bits.filter(function (p) {
        p.age += d; var f = 1 - p.age / p.life; if (f <= 0) return false;
        if (p.tx !== undefined && f > .25) { var m = 1 - Math.exp(-5 * d); p.x += (p.tx - p.x) * m; p.y += (p.ty - p.y) * m; p.vx = R(-12, 12); p.vy = 10; p.g = 90; }
        else { var z = Math.exp(-1.7 * d); p.vx *= z; p.vy = p.vy * z + p.g * d; p.x += p.vx * d; p.y += p.vy * d; }
        x.globalAlpha = Math.min(1, f * 1.8) * (p.tx !== undefined ? R(.7, 1) : 1); x.strokeStyle = p.c; x.lineWidth = p.tx !== undefined ? (phone ? 3.6 : 4) : 2.2; x.lineCap = 'round';
        x.beginPath(); x.moveTo(p.x, p.y);
        if (p.tx !== undefined && f > .25) x.lineTo(p.x + .1, p.y); else x.lineTo(p.x - p.vx * Math.min(.13, p.age * .6), p.y - p.vy * Math.min(.13, p.age * .6));
        x.stroke(); if (p.tx === undefined) { x.globalAlpha *= .22; x.lineWidth = 7; x.stroke(); } return true;
      });
      var out = Math.max(0, Math.min(1, (END + 2.5 - t) / 2)); x.globalAlpha = out;
      floats = floats.filter(function (p) {
        p.s += d * (p.b ? 1.2 : 5); p.y += (p.b ? -1 : 1) * p.v * d; p.x += Math.sin(p.s) * (p.b ? 8 : 22) * d; x.fillStyle = p.c; p.age += d;
        if (p.b) {
          x.globalAlpha = out * Math.min(1, p.age);
          x.strokeStyle = 'rgba(244,239,228,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(p.x, p.y + p.r * 1.2); x.quadraticCurveTo(p.x + Math.sin(p.s) * 7, p.y + p.r * 2, p.x, p.y + p.r * 3); x.stroke();
          x.beginPath(); x.ellipse(p.x, p.y, p.r, p.r * 1.22, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(p.x, p.y + p.r * 1.15); x.lineTo(p.x - 4, p.y + p.r * 1.42); x.lineTo(p.x + 4, p.y + p.r * 1.42); x.fill();
          x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(p.x - p.r * .35, p.y - p.r * .45, p.r * .17, p.r * .32, .5, 0, 7); x.fill();
        } else { x.globalAlpha = out; x.save(); x.translate(p.x, p.y); x.rotate(p.s * .6); x.scale(1, Math.cos(p.s)); x.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); x.restore(); }
        return p.b ? p.y > -90 : p.y < V + 20;
      });
      x.globalAlpha = 1;
    }
    play.done = 0; size(); if (phone) END = 15; addEventListener('resize', size);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }) : null;
    if (io) io.observe(hero);
    requestAnimationFrame(frame);
  }
  play();
})();
