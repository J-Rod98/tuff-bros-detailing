/* Pollen show: yellow dust settles on the car photo, then a wash pass clears it. Loaded by the homepage only on its dates, plays once and removes itself. */
(function () {
  function play() {
    var hero = document.querySelector('.hero'), pic = document.querySelector('.hero-media img');
    if (!hero || !pic || document.querySelector('.holiday-fx') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var c = document.createElement('canvas'), x = c.getContext('2d'), dust = document.createElement('canvas'), q = dust.getContext('2d');
    if (!x || !q) return;
    c.className = 'holiday-fx'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
    hero.appendChild(c);
    var W, H, V, box, phone, t = 0, last = 0, seen = true, FILL = 5.2, WASH = 6.3, DONE = 9.3, END = 13.5, front = -60, motes = [], drops = [], stars = [], hand = null, coats = 0;
    var R = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.random() * a.length | 0]; }, yellow = ['#efd968', '#dfc04a', '#f8eaa6', '#c9a93a'];
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5), h = hero.getBoundingClientRect(), p = pic.getBoundingClientRect();
      W = hero.clientWidth; H = hero.clientHeight; V = Math.min(H, window.innerHeight); phone = W <= 860;
      c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      box = { x: p.left - h.left, y: p.top - h.top, w: p.width, h: p.height };
      var w = Math.round(box.w), k = Math.round(box.h);
      if (dust.width !== w || dust.height !== k) { dust.width = w; dust.height = k; if (t > 0 && t < WASH) { q.fillStyle = 'rgba(214,190,104,.45)'; q.fillRect(0, 0, w, k); } }
    }
    function mote(any) { motes.push({ x: R(-.05, 1) * W, y: any ? R(0, 1) * V : -8, r: R(1, 2.7), v: R(18, 46), s: R(0, 6), a: R(.35, .9), c: pick(yellow) }); }
    function erase(px, py, r) { q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); q.arc(px, py, r, 0, 7); q.fill(); q.globalCompositeOperation = 'source-over'; }
    function wipe(e) { /* finger or mouse wipes the dust, without getting in the way of scrolling or taps */
      var o = e.touches ? e.touches[0] : e; if (!o || t < 1 || t > DONE) return;
      var h = c.getBoundingClientRect(), px = o.clientX - h.left - box.x, py = o.clientY - h.top - box.y, n, i;
      if (px < -20 || py < -20 || px > box.w + 20 || py > box.h + 20) { hand = null; return; }
      var from = hand || [px, py]; n = Math.max(1, Math.hypot(px - from[0], py - from[1]) / 10 | 0);
      for (i = 1; i <= n; i++) erase(from[0] + (px - from[0]) * i / n, from[1] + (py - from[1]) * i / n, 26);
      if (Math.random() < .3) stars.push({ x: box.x + px, y: box.y + py, r: R(7, 13), age: 0 });
      hand = [px, py];
    }
    function edge(y) { return front + Math.sin(y * .03 + t * 5) * 9 + Math.sin(y * .011) * 14; }
    function frame(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(frame);
      if (!seen || document.hidden) { last = 0; return; }
      var d = last ? Math.min((now - last) / 1000, .05) : .016, i, y; last = now; t += d;
      if (t > END) { c.remove(); io && io.disconnect(); removeEventListener('resize', size); removeEventListener('mousemove', wipe); removeEventListener('touchmove', wipe); return; }
      x.clearRect(0, 0, W, H);
      if (t < FILL) { /* the dust builds up */
        if (t > coats * .5) { coats++; q.fillStyle = 'rgba(214,190,104,.055)'; q.fillRect(0, 0, dust.width, dust.height); }
        for (i = dust.width * dust.height / 8000 * d * 60; i > 0; i--) { q.globalAlpha = R(.3, .85); q.fillStyle = pick(yellow); q.beginPath(); q.arc(R(0, dust.width), R(0, dust.height), R(.4, 1.35), 0, 7); q.fill(); }
        q.globalAlpha = 1;
      }
      if (t > WASH && t < DONE + .1) { /* the wash pass, left to right */
        front = -60 + (box.w + 120) * (1 - Math.pow(1 - Math.min(1, (t - WASH) / (DONE - WASH)), 1.4));
        q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); q.moveTo(-5, 0);
        for (y = 0; y <= dust.height + 12; y += 12) q.lineTo(edge(y), y);
        q.lineTo(-5, dust.height); q.fill(); q.globalCompositeOperation = 'source-over';
      }
      x.save(); x.beginPath(); x.roundRect ? x.roundRect(box.x, box.y, box.w, box.h, 18) : x.rect(box.x, box.y, box.w, box.h); x.clip();
      if (t < DONE + .3) x.drawImage(dust, box.x, box.y, box.w, box.h);
      if (t > WASH && t < DONE) { /* suds along the moving edge */
        for (y = 4; y < box.h; y += 9) for (i = 0; i < 3; i++) {
          var r = 4 + 7 * Math.abs(Math.sin(y * 1.7 + i * 2.3 + t * 2)), ex = box.x + edge(y) + (i - 1.4) * 10 + Math.sin(y + i * 4) * 6;
          x.fillStyle = i === 1 ? 'rgba(255,255,255,.92)' : 'rgba(214,240,255,.72)'; x.beginPath(); x.arc(ex, box.y + y, r, 0, 7); x.fill();
        }
        for (i = 0; i < 3; i++) { y = R(0, box.h); drops.push({ x: box.x + edge(y), y: box.y + y, vx: R(-30, 150), vy: R(-130, 20), r: R(1.2, 3), age: 0 }); }
        if (Math.random() < d * 7) stars.push({ x: box.x + Math.max(10, front - R(30, 120)), y: box.y + R(.12, .8) * box.h, r: R(9, 20), age: 0 });
      }
      drops = drops.filter(function (p) { p.age += d; p.vy += 420 * d; p.x += p.vx * d; p.y += p.vy * d; x.globalAlpha = Math.max(0, 1 - p.age / .8); x.fillStyle = '#d6f0ff'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); return p.age < .8; });
      x.globalAlpha = 1;
      if (t > DONE && t < DONE + 1.3) { /* one clean gleam across the photo */
        var g = box.x - 120 + (box.w + 240) * (t - DONE) / 1.3, l = x.createLinearGradient(g - 60, box.y, g + 60, box.y + 40); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.5)'); l.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = l; x.fillRect(box.x, box.y, box.w, box.h);
      }
      if (t > DONE && t < END - 1.4 && Math.random() < d * 4) stars.push({ x: box.x + R(.12, .92) * box.w, y: box.y + R(.25, .8) * box.h, r: R(10, 22), age: 0 });
      x.restore();
      stars = stars.filter(function (p) { /* four-point sparkles */
        p.age += d; var f = Math.sin(Math.min(1, p.age / .9) * 3.14), r = p.r * f, k; if (p.age > .9) return false;
        x.save(); x.translate(p.x, p.y); x.rotate(p.age * .5); x.fillStyle = 'rgba(255,255,255,' + f + ')'; x.shadowColor = '#fff'; x.shadowBlur = 8; x.beginPath();
        for (k = 0; k < 8; k++) x.lineTo(Math.cos(k * .7854) * (k % 2 ? r * .16 : r), Math.sin(k * .7854) * (k % 2 ? r * .16 : r));
        x.fill(); x.restore(); return true;
      });
      var many = t < WASH ? 16 : t < DONE ? 5 : 0, fade = Math.max(0, Math.min(1, (END - t) / 1.5)); /* loose pollen drifting by */
      if (Math.random() < d * many) mote();
      motes = motes.filter(function (p) { p.s += d * 1.4; p.y += p.v * d; p.x += (12 + Math.sin(p.s) * 22) * d; x.globalAlpha = p.a * fade * Math.min(1, t); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); return p.y < V + 10; });
      x.globalAlpha = 1;
    }
    size(); for (var m = 0; m < (phone ? 26 : 60); m++) mote(true);
    addEventListener('resize', size); addEventListener('mousemove', wipe, { passive: true }); addEventListener('touchmove', wipe, { passive: true });
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }) : null;
    if (io) io.observe(hero);
    requestAnimationFrame(frame);
  }
  play();
})();
