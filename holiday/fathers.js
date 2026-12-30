/* Father's Day show: a garage door rolls up and shop lights flicker on over the car photo. Loaded by the homepage only on its dates, plays once and removes itself. */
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
    END = 13;
    var stars = [];
    function draw(d, out) {
      var lift = ease((t - 2) / 2.4) * (box.h + 14), up = t > 1.9, f = t - 4.3, on = f < 0 ? 0 : f < .1 ? .8 : f < .25 ? .1 : f < .35 ? .9 : f < .6 ? .15 : f < .7 ? 1 : f < .8 ? .4 : 1, k, i, g, w = box.w, h = box.h, ph = h / 4, y0 = box.y - lift, y;
      x.globalAlpha = out; x.save(); photo(); x.clip();
      if (up) { /* dark garage until the shop lights come on */
        x.fillStyle = 'rgba(6,7,11,' + (.74 - .5 * on) + ')'; x.fillRect(box.x, box.y, w, h);
        for (k = 0; k < 2; k++) {
          var lx = box.x + w * (.3 + k * .42), ly = box.y + h * .11, lw = w * .24;
          limb([lx - lw * .35, box.y - 4, lx - lw * .35, ly - 5], 1.4, '#8d9096'); limb([lx + lw * .35, box.y - 4, lx + lw * .35, ly - 5], 1.4, '#8d9096');
          if (on > .05) { x.globalCompositeOperation = 'lighter'; x.save(); x.translate(lx, ly); x.scale(.62, 1); g = x.createRadialGradient(0, 0, 0, 0, h * .12, h * .92); g.addColorStop(0, 'rgba(255,232,176,' + .5 * on + ')'); g.addColorStop(.35, 'rgba(255,220,150,' + .2 * on + ')'); g.addColorStop(1, 'rgba(255,214,140,0)'); x.fillStyle = g; x.fillRect(-w * 2, -h * .3, w * 4, h * 1.4); x.restore(); x.globalCompositeOperation = 'source-over'; }
          x.fillStyle = '#50545c'; x.beginPath(); x.moveTo(lx - lw * .4, ly - 7); x.lineTo(lx + lw * .4, ly - 7); x.lineTo(lx + lw / 2, ly); x.lineTo(lx - lw / 2, ly); x.fill();
          x.shadowColor = '#ffe9b8'; x.shadowBlur = 18 * on; limb([lx - lw * .42, ly + 2, lx + lw * .42, ly + 2], 4, on > .3 ? '#fffaf0' : '#7c7f86'); x.shadowBlur = 0;
        }
      }
      if (lift < h + 13) { /* the roll-up door */
        for (i = 0; i < 4; i++) {
          y = y0 + i * ph; g = x.createLinearGradient(0, y, 0, y + ph); g.addColorStop(0, '#646a74'); g.addColorStop(.12, '#4c515a'); g.addColorStop(.9, '#3c4048'); g.addColorStop(1, '#24272d'); x.fillStyle = g; x.fillRect(box.x, y, w, ph + .5);
          for (k = 0; k < 4; k++) { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.strokeRect(box.x + w * (.035 + k * .24), y + ph * .2, w * .21, ph * .6); if (!i) { x.fillStyle = 'rgba(255,214,140,.55)'; x.fillRect(box.x + w * (.035 + k * .24) + 3, y + ph * .2 + 3, w * .21 - 6, ph * .6 - 6); } }
        }
        x.fillStyle = '#17181c'; x.fillRect(box.x, y0 + h - 5, w, 8); limb([box.x + w * .45, y0 + h - 17, box.x + w * .55, y0 + h - 17], 5, '#c8cbd1');
        var sw = w * .6, sh = h * .2, sx = box.x + w * .2, sy = y0 + h * .36; x.fillStyle = '#f5b02e'; x.beginPath(); x.roundRect ? x.roundRect(sx, sy, sw, sh, 8) : x.rect(sx, sy, sw, sh); x.fill(); x.strokeStyle = '#1b1306'; x.lineWidth = 3; x.beginPath(); x.roundRect ? x.roundRect(sx + 6, sy + 6, sw - 12, sh - 12, 5) : x.rect(sx + 6, sy + 6, sw - 12, sh - 12); x.stroke();
        x.fillStyle = '#1b1306'; x.font = '700 ' + sh * .56 + 'px "Barlow Condensed", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("DAD'S GARAGE", sx + sw / 2, sy + sh * .53, sw - 30);
      }
      x.restore();
      if (f > 1 && t < END - 1.6 && Math.random() < d * 3.4) stars.push({ x: box.x + R(.14, .9) * w, y: box.y + R(.34, .78) * h, r: R(9, 20), age: 0 });
      stars = stars.filter(function (p) { p.age += d; if (p.age > .9) return false; var q = Math.sin(p.age / .9 * 3.14), r = p.r * q, k; x.save(); x.globalAlpha = out * q; x.translate(p.x, p.y); x.fillStyle = '#fff'; x.shadowColor = '#ffe9b8'; x.shadowBlur = 8; x.beginPath(); for (k = 0; k < 8; k++) x.lineTo(Math.cos(k * .7854) * (k % 2 ? r * .16 : r), Math.sin(k * .7854) * (k % 2 ? r * .16 : r)); x.fill(); x.restore(); return true; });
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
