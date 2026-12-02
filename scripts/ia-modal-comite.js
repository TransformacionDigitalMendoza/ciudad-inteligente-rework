/* Canvas animados para los modales de proyectos de IA (ia-modal-1 a ia-modal-4).
   Cada <canvas class="ia-modal-canvas" data-anim="..."> se anima solo mientras su <dialog> está abierto.
   El color de acento se toma de --ia-c del modal. */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var INK = '240,248,255';
  var GREEN = '#21b57a', AMBER = '#ffaf03', RED = '#e0475c';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- helpers ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rgba(hex, a) {
    var h = String(hex).replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function ink(a) { return 'rgba(' + INK + ',' + a + ')'; }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* ---------- 1) Gemelo Digital de Seguridad: ciudad + radar de alertas ---------- */
  var POINTS = [
    [0.3, 0.55], [1.2, 0.8], [2.0, 0.4], [2.9, 0.7], [3.8, 0.55], [4.6, 0.85], [5.5, 0.35]
  ];
  function twin(c, W, H, t, C) {
    var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.44;
    var n = 7, s = Math.min(W, H) * 0.82, g = s / n, x0 = cx - s / 2, y0 = cy - s / 2;
    var i, j, k;

    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        rr(c, x0 + i * g + g * 0.13, y0 + j * g + g * 0.13, g * 0.74, g * 0.74, 4);
        c.fillStyle = ink(0.05);
        c.fill();
        c.strokeStyle = ink(0.1);
        c.lineWidth = 1;
        c.stroke();
      }
    }

    c.strokeStyle = ink(0.14);
    for (k = 1; k <= 3; k++) {
      c.beginPath();
      c.arc(cx, cy, R * k / 3, 0, TAU);
      c.stroke();
    }

    var a = (t * 0.9) % TAU;
    for (k = 0; k < 26; k++) {
      var aa = a - k * 0.035;
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, R, aa - 0.04, aa + 0.005);
      c.closePath();
      c.fillStyle = rgba(C.acc, (1 - k / 26) * 0.3);
      c.fill();
    }
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    c.strokeStyle = rgba(C.acc, 0.9);
    c.lineWidth = 2;
    c.stroke();

    for (k = 0; k < POINTS.length; k++) {
      var p = POINTS[k], px = cx + Math.cos(p[0]) * R * p[1], py = cy + Math.sin(p[0]) * R * p[1];
      var diff = (((a - p[0]) % TAU) + TAU) % TAU;
      var alive = Math.max(0, 1 - diff / (TAU * 0.7));
      c.beginPath();
      c.arc(px, py, 4, 0, TAU);
      c.fillStyle = ink(0.25);
      c.fill();
      if (alive > 0) {
        c.beginPath();
        c.arc(px, py, 5, 0, TAU);
        c.fillStyle = rgba(C.acc, alive);
        c.fill();
      }
      if (diff < 1.2) {
        c.beginPath();
        c.arc(px, py, 5 + diff * 16, 0, TAU);
        c.strokeStyle = rgba(C.acc, (1 - diff / 1.2) * 0.8);
        c.lineWidth = 2;
        c.stroke();
      }
    }

    c.beginPath();
    c.arc(cx, cy, 5, 0, TAU);
    c.fillStyle = '#fff';
    c.fill();
  }

  /* ---------- 2) Ausentismo en CAPS: turnos que se clasifican por riesgo ---------- */
  function health(c, W, H, t, C) {
    var cols = 7, rows = 4, period = 8;
    var u = Math.min(W / 7.6, H / 5.6);
    var gap = u * 0.16, cw = u * 0.84;
    var gw = cols * u, gh = rows * u;
    var x0 = (W - gw) / 2 + gap / 2, y0 = (H - gh) / 2 - u * 0.2;
    var tt = t % period;
    var p = clamp(tt / 5, 0, 1);
    var fade = tt > 6.6 ? 1 - (tt - 6.6) / 1.4 : 1;
    var i, j;

    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) {
        var idx = j * cols + i;
        var r = (idx * 37 + 11) % 10;
        var col = r < 6 ? GREEN : r < 8 ? AMBER : RED;
        var x = x0 + i * u, y = y0 + j * u;
        var rev = clamp(p * cols - i, 0, 1) * fade;

        rr(c, x, y, cw, cw, u * 0.2);
        c.fillStyle = ink(0.08);
        c.fill();
        if (rev > 0) {
          rr(c, x, y, cw, cw, u * 0.2);
          c.fillStyle = rgba(col, 0.85 * ease(rev));
          c.fill();
        }
        if (col === RED && rev >= 1) {
          var ph = ((tt * 0.9) + idx * 0.37) % 1.6;
          if (ph < 1) {
            c.beginPath();
            c.arc(x + cw / 2, y + cw / 2, cw * 0.4 + ph * u * 0.5, 0, TAU);
            c.strokeStyle = rgba(RED, (1 - ph) * 0.7 * fade);
            c.lineWidth = 2;
            c.stroke();
          }
        }
      }
    }

    if (p < 1) {
      var sx = x0 + p * cols * u - gap / 2;
      var gr = c.createLinearGradient(sx - u * 0.8, 0, sx, 0);
      gr.addColorStop(0, rgba(C.acc, 0));
      gr.addColorStop(1, rgba(C.acc, 0.35));
      c.fillStyle = gr;
      c.fillRect(sx - u * 0.8, y0 - gap, u * 0.8, gh + gap);
      c.fillStyle = rgba(C.acc, 1);
      c.fillRect(sx - 1.5, y0 - gap, 3, gh + gap);
    }

    var ly = y0 + gh + u * 0.55, items = [['Riesgo bajo', GREEN], ['Medio', AMBER], ['Alto', RED]];
    c.font = '600 ' + Math.max(11, u * 0.2) + 'px Raleway, sans-serif';
    c.textBaseline = 'middle';
    var total = 0, widths = [];
    for (i = 0; i < items.length; i++) { widths[i] = c.measureText(items[i][0]).width + 28; total += widths[i] + 16; }
    var lx = (W - total + 16) / 2;
    for (i = 0; i < items.length; i++) {
      c.beginPath();
      c.arc(lx + 5, ly, 5, 0, TAU);
      c.fillStyle = items[i][1];
      c.fill();
      c.fillStyle = ink(0.75);
      c.textAlign = 'left';
      c.fillText(items[i][0], lx + 18, ly);
      lx += widths[i] + 16;
    }
  }

  /* ---------- 3) Inteligencia urbana: cámara que detecta vehículos ---------- */
  var CARS = [
    { lane: 0, speed: 70, off: 0, conf: '0.97' },
    { lane: 0, speed: 70, off: 260, conf: '0.94' },
    { lane: 1, speed: 55, off: 120, conf: '0.96' },
    { lane: 1, speed: 55, off: 380, conf: '0.92' }
  ];
  function urban(c, W, H, t, C) {
    var u = Math.min(W / 520, H / 440);
    var cx = W / 2;
    var roadY = H * 0.62, roadH = H * 0.3;
    var camY = H * 0.14;
    var zone = Math.min(W * 0.2, 130 * u * 1.6);
    var span = W + 140 * u;

    rr(c, 0, roadY, W, roadH, 0);
    c.fillStyle = ink(0.06);
    c.fill();
    c.setLineDash([14 * u, 12 * u]);
    c.lineDashOffset = -t * 30 * u;
    c.beginPath();
    c.moveTo(0, roadY + roadH / 2);
    c.lineTo(W, roadY + roadH / 2);
    c.strokeStyle = ink(0.2);
    c.lineWidth = 2;
    c.stroke();
    c.setLineDash([]);

    c.beginPath();
    c.moveTo(cx, camY + 16 * u);
    c.lineTo(cx - zone, roadY + roadH);
    c.lineTo(cx + zone, roadY + roadH);
    c.closePath();
    c.fillStyle = rgba(C.acc, 0.1);
    c.fill();
    c.setLineDash([6, 6]);
    c.strokeStyle = rgba(C.acc, 0.45);
    c.lineWidth = 1;
    c.stroke();
    c.setLineDash([]);

    rr(c, cx - 26 * u, camY - 12 * u, 52 * u, 28 * u, 8 * u);
    c.fillStyle = ink(0.85);
    c.fill();
    c.beginPath();
    c.arc(cx, camY + 2 * u, 8 * u, 0, TAU);
    c.fillStyle = '#242424';
    c.fill();
    c.beginPath();
    c.arc(cx, camY + 2 * u, 3.5 * u, 0, TAU);
    c.fillStyle = rgba(C.acc, 0.6 + 0.4 * Math.sin(t * 4));
    c.fill();

    var cw = 56 * u, ch = 26 * u, detected = 0;
    CARS.forEach(function (car) {
      var dir = car.lane === 0 ? 1 : -1;
      var d = ((t * car.speed * u + car.off * u) % span);
      var x = dir === 1 ? d - 70 * u : W + 70 * u - d;
      var y = car.lane === 0 ? roadY + roadH * 0.16 : roadY + roadH * 0.56;
      rr(c, x - cw / 2, y, cw, ch, 7 * u);
      c.fillStyle = ink(0.55);
      c.fill();
      rr(c, x - cw * 0.22 + dir * cw * 0.06, y + 4 * u, cw * 0.44, ch * 0.4, 3 * u);
      c.fillStyle = 'rgba(36,36,36,0.55)';
      c.fill();

      if (Math.abs(x - cx) < zone * 0.75) {
        detected++;
        var bx = x - cw / 2 - 6 * u, by = y - 6 * u, bw = cw + 12 * u, bh = ch + 12 * u, L = 10 * u;
        c.strokeStyle = C.acc;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(bx, by + L); c.lineTo(bx, by); c.lineTo(bx + L, by);
        c.moveTo(bx + bw - L, by); c.lineTo(bx + bw, by); c.lineTo(bx + bw, by + L);
        c.moveTo(bx + bw, by + bh - L); c.lineTo(bx + bw, by + bh); c.lineTo(bx + bw - L, by + bh);
        c.moveTo(bx + L, by + bh); c.lineTo(bx, by + bh); c.lineTo(bx, by + bh - L);
        c.stroke();
        var label = 'vehículo ' + car.conf;
        c.font = '700 ' + Math.max(10, 11 * u) + 'px Raleway, sans-serif';
        var lw = c.measureText(label).width + 12 * u;
        rr(c, bx, by - 20 * u, lw, 18 * u, 5 * u);
        c.fillStyle = C.acc;
        c.fill();
        c.fillStyle = '#242424';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText(label, bx + 6 * u, by - 11 * u);
      }
    });

    c.font = '700 ' + Math.max(11, 12 * u) + 'px Raleway, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = ink(0.7);
    c.fillText('Detecciones en cuadro: ' + detected, 18 * u, H - 22 * u);
  }

  /* ---------- 4) Gestión documental: búsqueda semántica ---------- */
  var QUERIES = ['ordenanza de residuos', 'expediente de obras', 'decreto 832/2024'];
  function docs(c, W, H, t, C) {
    var period = 8, cyc = Math.floor(t / period), tt = t % period;
    var q = QUERIES[cyc % QUERIES.length], target = cyc % 3;
    var u = Math.min(W / 520, H / 440);
    var typed = Math.floor(clamp(tt / 2.2, 0, 1) * q.length);
    var hl = clamp((tt - 3) / 0.6, 0, 1) * (tt > 6.6 ? clamp(1 - (tt - 6.6) / 1.2, 0, 1) : 1);
    var i, l;

    var bx = W * 0.1, by = H * 0.1, bw = W * 0.8, bh = Math.max(40, H * 0.12);
    rr(c, bx, by, bw, bh, bh / 2);
    c.fillStyle = ink(0.08);
    c.fill();
    c.strokeStyle = rgba(C.acc, 0.7);
    c.lineWidth = 2;
    c.stroke();

    var ix = bx + bh * 0.55, iy = by + bh / 2, ir = bh * 0.14;
    c.beginPath();
    c.arc(ix, iy - 1, ir, 0, TAU);
    c.moveTo(ix + ir * 0.7, iy - 1 + ir * 0.7);
    c.lineTo(ix + ir * 1.6, iy - 1 + ir * 1.6);
    c.strokeStyle = ink(0.85);
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.stroke();

    c.font = '600 ' + Math.max(13, bh * 0.34) + 'px Raleway, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    var shown = q.slice(0, typed);
    var tx = bx + bh * 1.05;
    c.fillText(shown, tx, by + bh / 2 + 1);
    if (Math.floor(t * 2) % 2 === 0 && tt < 3) {
      var cw = c.measureText(shown).width;
      c.fillRect(tx + cw + 2, by + bh * 0.28, 2, bh * 0.44);
    }

    var cardW = W * 0.25, gap = W * 0.035;
    var cardsX = (W - (cardW * 3 + gap * 2)) / 2;
    var cardY = H * 0.34, cardH = H * 0.54;
    for (i = 0; i < 3; i++) {
      var x = cardsX + i * (cardW + gap);
      var lift = i === target ? ease(hl) * 10 * u : 0;
      var y = cardY - lift;
      var dim = hl > 0 && i !== target ? 1 - 0.55 * ease(hl) : 1;

      c.globalAlpha = dim;
      rr(c, x, y, cardW, cardH, 12 * u);
      c.fillStyle = ink(i === target && hl > 0 ? 0.14 : 0.08);
      c.fill();
      c.strokeStyle = i === target && hl > 0 ? rgba(C.acc, 0.9 * hl) : ink(0.12);
      c.lineWidth = i === target && hl > 0 ? 2 : 1;
      c.stroke();

      rr(c, x + cardW * 0.12, y + cardH * 0.1, cardW * 0.4, 6 * u, 3 * u);
      c.fillStyle = rgba(C.acc, 0.8);
      c.fill();
      for (l = 0; l < 7; l++) {
        var ly = y + cardH * 0.22 + l * cardH * 0.095;
        var lw = cardW * (l % 3 === 2 ? 0.5 : 0.76);
        var marked = i === target && (l === 2 || l === 3);
        rr(c, x + cardW * 0.12, ly, lw, 5 * u, 2.5 * u);
        c.fillStyle = marked && hl > 0 ? rgba(C.acc, 0.25 + 0.65 * hl) : ink(0.2);
        c.fill();
      }
      c.globalAlpha = 1;
    }
  }

  /* ---------- helpers extra (modales 6 y 7) ---------- */
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function fit(c, text, weight, size, maxW, min) {
    var s = size;
    c.font = weight + ' ' + s + 'px Raleway, sans-serif';
    while (s > min && c.measureText(text).width > maxW) {
      s -= 0.5;
      c.font = weight + ' ' + s + 'px Raleway, sans-serif';
    }
  }
  function bubble(c, x, y, s, a, col) {
    if (a <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.globalAlpha *= a;
    rr(c, -14, -10, 28, 20, 7);
    c.fillStyle = col;
    c.fill();
    c.beginPath();
    c.moveTo(-8, 9); c.lineTo(-10, 16); c.lineTo(-1, 10);
    c.closePath();
    c.fill();
    c.fillStyle = '#242424';
    for (var k = 0; k < 3; k++) {
      c.beginPath();
      c.arc(-6 + k * 6, 0, 1.8, 0, TAU);
      c.fill();
    }
    c.restore();
  }
  function resched(c, x, y, s, a, col) {
    if (a <= 0) return;
    var th = 1.1 * Math.PI, R = 7 * s;
    var ex = Math.cos(th) * R, ey = Math.sin(th) * R;
    var tx = -Math.sin(th), ty = Math.cos(th), nx = Math.cos(th), ny = Math.sin(th);
    c.save();
    c.translate(x, y);
    c.globalAlpha *= a;
    c.strokeStyle = col;
    c.fillStyle = col;
    c.lineWidth = 2 * s;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, 0, R, -0.6 * Math.PI, th);
    c.stroke();
    c.beginPath();
    c.moveTo(ex + tx * 4.5 * s, ey + ty * 4.5 * s);
    c.lineTo(ex + nx * 3.6 * s, ey + ny * 3.6 * s);
    c.lineTo(ex - nx * 3.6 * s, ey - ny * 3.6 * s);
    c.closePath();
    c.fill();
    c.restore();
  }
  function bell(c, x, y, s, a, col, rot) {
    if (a <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha *= a;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-6 * s, 4 * s);
    c.quadraticCurveTo(-6 * s, -8 * s, 0, -8 * s);
    c.quadraticCurveTo(6 * s, -8 * s, 6 * s, 4 * s);
    c.closePath();
    c.fill();
    c.fillRect(-7.5 * s, 4 * s, 15 * s, 2 * s);
    c.beginPath();
    c.arc(0, 8.5 * s, 2 * s, 0, TAU);
    c.fill();
    c.restore();
  }

  /* ---------- 5) Piloto de evaluación: ensayo aleatorizado con 3 estrategias ---------- */
  var TRIAL_G = [2, 0, 1, 1, 2, 0, 0, 2, 1, 2, 1, 0, 1, 0, 2, 2, 0, 1, 0, 1, 2, 1, 2, 0];
  var TRIAL_NS = [3, 2, 1];   /* inasistencias ilustrativas por grupo de 8 */
  var TRIAL_LABELS = [['Sin mensaje'], ['Recordatorio'], ['Recordatorio y', 'reprogramación']];
  var TRIAL_DOTS = (function () {
    var seen = [0, 0, 0], out = [], i, g;
    for (i = 0; i < 24; i++) {
      g = TRIAL_G[i];
      out.push({
        g: g, k: seen[g]++,
        px: 0.12 + 0.76 * ((i % 12) + 0.5) / 12 + Math.sin(i * 12.9) * 0.012,
        py: 0.105 + 0.12 * Math.floor(i / 12) + Math.cos(i * 7.3) * 0.012
      });
    }
    return out;
  })();

  function trial(c, W, H, t, C) {
    var tt = t % 11, u = Math.min(W / 520, H / 440);
    var fade = Math.min(seg(tt, 0, 0.5), 1 - seg(tt, 9.8, 11));
    var mg = W * 0.07, gp = W * 0.03, bw = (W - 2 * mg - 2 * gp) / 3;
    var by = H * 0.34, bh = H * 0.34;
    var cell = bw / 4.4, r = Math.max(3.5, Math.min(cell * 0.3, 9 * u));
    var i, g, d;

    c.globalAlpha = fade;

    var cap = tt < 3.9 ? 'Asignación aleatoria' : tt < 5.2 ? 'Estrategias de comunicación' : 'Asistencia a los turnos';
    c.font = '700 ' + Math.max(11, 12 * u) + 'px Raleway, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = ink(0.65);
    c.fillText(cap, W / 2, H * 0.045);

    var boxA = ease(seg(tt, 0.8, 1.6));
    for (g = 0; g < 3; g++) {
      var gx = mg + g * (bw + gp);
      c.globalAlpha = fade * boxA;
      rr(c, gx, by, bw, bh, 14 * u);
      c.fillStyle = ink(0.05);
      c.fill();
      c.strokeStyle = ink(0.12);
      c.lineWidth = 1;
      c.stroke();

      var pa = ease(seg(tt, 3.9 + g * 0.2, 4.5 + g * 0.2));
      c.globalAlpha = fade;
      var s = Math.max(0.55, 0.9 * u), my = H * 0.295;
      if (g === 1) bubble(c, gx + bw / 2, my, s * (0.7 + 0.3 * pa), pa, C.acc);
      if (g === 2) {
        bubble(c, gx + bw / 2 - 15 * s, my, s * (0.7 + 0.3 * pa), pa, C.acc);
        resched(c, gx + bw / 2 + 19 * s, my, s * 1.1, pa, C.acc);
      }

      var bf = ((8 - TRIAL_NS[g]) / 8) * ease(seg(tt, 6.2 + g * 0.3, 7.6 + g * 0.3));
      var bby = H * 0.72, bbh = Math.max(5, 7 * u);
      c.globalAlpha = fade * boxA;
      rr(c, gx, bby, bw, bbh, bbh / 2);
      c.fillStyle = ink(0.12);
      c.fill();
      if (bf > 0.001) {
        rr(c, gx, bby, Math.max(bbh, bw * bf), bbh, bbh / 2);
        c.fillStyle = GREEN;
        c.fill();
      }

      c.globalAlpha = fade;
      var lines = TRIAL_LABELS[g];
      for (i = 0; i < lines.length; i++) {
        fit(c, lines[i], '700', Math.max(10, 12 * u), bw, 9);
        c.fillStyle = ink(0.85);
        c.textAlign = 'center';
        c.fillText(lines[i], gx + bw / 2, H * 0.79 + i * Math.max(13, 14 * u));
      }
    }

    c.globalAlpha = fade;
    for (i = 0; i < TRIAL_DOTS.length; i++) {
      d = TRIAL_DOTS[i];
      var gx2 = mg + d.g * (bw + gp);
      var tx = gx2 + bw / 2 + ((d.k % 4) - 1.5) * cell;
      var ty = by + bh / 2 + (Math.floor(d.k / 4) - 0.5) * cell * 1.2;
      var m = ease(seg(tt, 1.4 + i * 0.045, 2.8 + i * 0.045));
      var x = lerp(d.px * W + Math.sin(t * 1.3 + i) * 2 * (1 - m), tx, m);
      var y = lerp(d.py * H + Math.cos(t * 1.1 + i) * 2 * (1 - m), ty, m) - Math.sin(m * Math.PI) * 12 * u;
      var o = ease(seg(tt, 5.0 + d.k * 0.12, 5.5 + d.k * 0.12));
      var noShow = d.k < TRIAL_NS[d.g];

      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      if (noShow) {
        c.fillStyle = ink(0.75 * (1 - o));
        c.fill();
        c.strokeStyle = rgba(RED, o);
        c.lineWidth = 2;
        c.stroke();
      } else {
        c.fillStyle = o > 0 ? 'rgba(' + INK + ',' + (0.75 * (1 - o)) + ')' : ink(0.75);
        c.fill();
        if (o > 0) {
          c.beginPath();
          c.arc(x, y, r, 0, TAU);
          c.fillStyle = rgba(GREEN, o);
          c.fill();
        }
      }
    }

    var ly = H * 0.94, lx = W / 2 - Math.max(70, 80 * u);
    c.font = '600 ' + Math.max(10, 11 * u) + 'px Raleway, sans-serif';
    c.textAlign = 'left';
    c.globalAlpha = fade * seg(tt, 4.8, 5.4);
    c.beginPath();
    c.arc(lx, ly, 5, 0, TAU);
    c.fillStyle = GREEN;
    c.fill();
    c.fillStyle = ink(0.75);
    c.fillText('Asistió', lx + 11, ly);
    var lx2 = lx + 11 + c.measureText('Asistió').width + 22;
    c.beginPath();
    c.arc(lx2, ly, 4, 0, TAU);
    c.strokeStyle = RED;
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = ink(0.75);
    c.fillText('No asistió', lx2 + 11, ly);
    c.globalAlpha = 1;
  }

  /* ---------- 6) Modelo predictivo de ausentismo: del 21 % de inasistencias a un turno recuperado ---------- */
  var PRED_ROWS = [
    { time: '08:00', risk: 0.15 },
    { time: '08:30', risk: 0.8 },
    { time: '09:00', risk: 0.3 },
    { time: '09:30', risk: 0.2 },
    { time: '10:00', risk: 0.12 }
  ];

  function predict(c, W, H, t, C) {
    var tt = t % 12, u = Math.min(W / 520, H / 440);
    var fade = Math.min(seg(tt, 0, 0.5), 1 - seg(tt, 10.6, 12));
    var i;
    c.globalAlpha = fade;

    /* donut 21 % */
    var r = Math.min(W * 0.13, H * 0.13), lw = r * 0.34;
    var cx = W * 0.08 + r + lw, cy = H * 0.05 + r + lw / 2;
    var dp = ease(seg(tt, 0.2, 1.8));
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.strokeStyle = ink(0.1);
    c.beginPath();
    c.arc(cx, cy, r, 0, TAU);
    c.stroke();
    c.strokeStyle = C.acc;
    c.beginPath();
    c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + 0.21 * dp * TAU);
    c.stroke();
    c.font = '700 ' + r * 0.6 + 'px Raleway, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText(Math.round(21 * dp) + ' %', cx, cy + 1);

    var capX = cx + r + lw + 16 * u, capW = W - capX - W * 0.06;
    var capLines = ['de los turnos programados', 'no se concretan por', 'inasistencia'];
    c.globalAlpha = fade * ease(seg(tt, 1.2, 2));
    c.textAlign = 'left';
    for (i = 0; i < capLines.length; i++) {
      fit(c, capLines[i], '600', Math.max(11, 14 * u), capW, 9);
      c.fillStyle = ink(0.82);
      c.fillText(capLines[i], capX, cy + (i - 1) * Math.max(16, 18 * u));
    }

    /* filas de turnos */
    var rx = W * 0.07, rw = W * 0.86, top = H * 0.44, gap = 8 * u;
    var rh = ((H * 0.97 - top) - 4 * gap) / 5;
    var bx0 = rx + rw * 0.56, bwid = rw * 0.31, bbh = Math.max(5, 8 * u);
    var avX = rx + rw * 0.19, avR = rh * 0.28;
    var bellX = rx + rw * 0.945;
    var sc = Math.max(0.6, rh / 44);

    c.globalAlpha = fade * ease(seg(tt, 2.2, 3));
    c.font = '600 ' + Math.max(10, 11 * u) + 'px Raleway, sans-serif';
    c.textAlign = 'left';
    c.fillStyle = ink(0.55);
    c.fillText('Riesgo de ausencia', bx0, top - 9 * u);

    for (i = 0; i < PRED_ROWS.length; i++) {
      var R = PRED_ROWS[i], y = top + i * (rh + gap), cyr = y + rh / 2;
      var rv = ease(seg(tt, 1.6 + i * 0.18, 2.4 + i * 0.18));
      var isF = i === 1, ca = 1, isNew = false, dashA = 0, flag = 0, freed = 0, refill = 0;
      if (isF) {
        flag = ease(seg(tt, 3.8, 4.4));
        freed = ease(seg(tt, 6.0, 6.6));
        refill = ease(seg(tt, 7.6, 8.4));
        if (tt < 6.6) ca = 1 - freed; else { ca = refill; isNew = true; }
        dashA = freed * (1 - refill);
      }

      c.globalAlpha = fade * rv;
      rr(c, rx, y, rw, rh, 12 * u);
      c.fillStyle = ink(0.06);
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = ink(0.1);
      c.stroke();
      if (isF) {
        var pulse = 0.65 + 0.35 * Math.sin(tt * 6);
        if (flag > 0 && freed < 1) {
          c.lineWidth = 2;
          c.strokeStyle = rgba(RED, flag * (1 - freed) * pulse);
          rr(c, rx, y, rw, rh, 12 * u);
          c.stroke();
        }
        if (dashA > 0) {
          c.setLineDash([6, 5]);
          c.lineWidth = 2;
          c.strokeStyle = rgba(C.acc, dashA);
          rr(c, rx, y, rw, rh, 12 * u);
          c.stroke();
          c.setLineDash([]);
        }
        if (refill > 0) {
          c.lineWidth = 2;
          c.strokeStyle = rgba(C.acc, refill);
          rr(c, rx, y, rw, rh, 12 * u);
          c.stroke();
        }
      }

      c.globalAlpha = fade * rv;
      c.font = '600 ' + Math.max(10, 11 * u) + 'px Raleway, sans-serif';
      c.textAlign = 'left';
      c.fillStyle = ink(0.5);
      c.fillText(R.time, rx + 10 * u, cyr);

      c.globalAlpha = fade * rv * ca;
      c.beginPath();
      c.arc(avX, cyr, avR, 0, TAU);
      c.fillStyle = isNew ? C.acc : ink(0.35);
      c.fill();
      if (isNew) {
        fit(c, 'Turno recuperado', '700', Math.max(10, 11 * u), rw * 0.29, 9);
        c.fillStyle = C.acc;
        c.textAlign = 'left';
        c.fillText('Turno recuperado', rx + rw * 0.25, cyr);
      } else {
        rr(c, rx + rw * 0.25, cyr - 3 * u, rw * 0.25, 6 * u, 3 * u);
        c.fillStyle = ink(0.22);
        c.fill();
      }

      var rk = isNew ? 0.12 * refill : R.risk * ease(seg(tt, 2.0 + i * 0.18, 3.4 + i * 0.18));
      var rkc = isNew ? GREEN : (R.risk >= 0.6 ? RED : R.risk < 0.4 ? GREEN : AMBER);
      rr(c, bx0, cyr - bbh / 2, bwid, bbh, bbh / 2);
      c.fillStyle = ink(0.12);
      c.fill();
      if (rk > 0.001) {
        rr(c, bx0, cyr - bbh / 2, Math.max(bbh, bwid * rk), bbh, bbh / 2);
        c.fillStyle = rkc;
        c.fill();
      }

      c.globalAlpha = fade * rv * seg(tt, 3.2, 3.8);
      c.fillStyle = ink(0.6);
      c.fillRect(bx0 + bwid * 0.6 - 1, cyr - rh * 0.3, 2, rh * 0.6);

      if (isF) {
        var wob = tt > 4.4 && tt < 5.8 ? Math.sin(tt * 16) * 0.25 : 0;
        c.globalAlpha = fade;
        bell(c, bellX, cyr, sc, flag * (1 - freed), RED, wob);

        var ba = seg(tt, 4.7, 5.0) * (1 - seg(tt, 5.7, 5.95));
        if (ba > 0) {
          var bxp = lerp(bellX - 16 * sc, avX + avR + 8 * sc, ease(seg(tt, 4.8, 5.9)));
          bubble(c, bxp, cyr - 2 * sc, sc * 0.9, ba, C.acc);
        }

        var lblA = ease(seg(tt, 6.5, 7.0)) * (1 - seg(tt, 7.2, 7.5));
        if (lblA > 0) {
          c.globalAlpha = fade * lblA;
          fit(c, 'Turno liberado', '700', Math.max(11, 12 * u), rw * 0.5, 9);
          c.fillStyle = ink(0.8);
          c.textAlign = 'center';
          c.fillText('Turno liberado', rx + rw * 0.5, cyr);
        }
      }
    }
    c.globalAlpha = 1;
  }

  /* ---------- 7) Comité de IA: proyectos de las áreas pasan por 4 criterios y se aprueban ---------- */
  var COM_NODES = ['Salud', 'Seguridad', 'Tránsito', 'Ambiente', 'Gobierno'];
  var COM_CRITERIA = ['Protección de datos', 'Supervisión humana', 'Prevención de sesgos', 'Evaluación continua'];

  function committee(c, W, H, t, C) {
    var P = 6, cyc = Math.floor(t / P), tt = t % P, k = cyc % COM_NODES.length;
    var u = Math.min(W / 520, H / 440);
    var cx = W / 2, cy = H * 0.35;
    var Ro = Math.min(W * 0.3, H * 0.25), Rh = Ro * 0.36, nr = Math.max(9, 14 * u);
    var i, a, ph;

    function nodePos(j) {
      var ang = (-90 + j * 72) * Math.PI / 180;
      return { x: cx + Math.cos(ang) * Ro, y: cy + Math.sin(ang) * Ro, dx: Math.cos(ang), dy: Math.sin(ang) };
    }

    /* conexiones */
    for (i = 0; i < COM_NODES.length; i++) {
      var q = nodePos(i);
      c.beginPath();
      c.moveTo(q.x - q.dx * nr, q.y - q.dy * nr);
      c.lineTo(cx + q.dx * Rh, cy + q.dy * Rh);
      c.strokeStyle = i === k ? rgba(C.acc, 0.45) : ink(0.1);
      c.lineWidth = 1;
      c.stroke();
    }

    /* pulsos suaves del comité */
    for (i = 0; i < 2; i++) {
      ph = (t * 0.35 + i * 0.5) % 1;
      c.beginPath();
      c.arc(cx, cy, Rh + ph * Rh * 0.9, 0, TAU);
      c.strokeStyle = rgba(C.acc, (1 - ph) * 0.22);
      c.lineWidth = 1.5;
      c.stroke();
    }

    /* anillo de avance (criterios cumplidos) */
    var ticks = [], total = 0;
    for (i = 0; i < 4; i++) {
      ticks[i] = ease(seg(tt, 1.7 + i * 0.65, 2.0 + i * 0.65));
      total += ticks[i] / 4;
    }
    var ringA = 1 - seg(tt, 5.5, 6);
    var rR = Rh + 9 * u;
    c.lineCap = 'round';
    c.lineWidth = Math.max(3, 4 * u);
    c.globalAlpha = ringA;
    c.strokeStyle = ink(0.1);
    c.beginPath();
    c.arc(cx, cy, rR, 0, TAU);
    c.stroke();
    if (total > 0.001) {
      c.strokeStyle = rgba(GREEN, seg(tt, 4.0, 4.3));
      c.beginPath();
      c.arc(cx, cy, rR, -Math.PI / 2, -Math.PI / 2 + total * TAU);
      c.stroke();
      c.strokeStyle = rgba(C.acc, 1 - seg(tt, 4.0, 4.3));
      c.beginPath();
      c.arc(cx, cy, rR, -Math.PI / 2, -Math.PI / 2 + total * TAU);
      c.stroke();
    }
    c.globalAlpha = 1;

    /* comité: persona al centro */
    c.beginPath();
    c.arc(cx, cy, Rh, 0, TAU);
    c.fillStyle = '#2c2c2c';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = C.acc;
    c.stroke();
    c.fillStyle = ink(0.92);
    c.beginPath();
    c.arc(cx, cy - Rh * 0.3, Rh * 0.17, 0, TAU);
    c.fill();
    c.beginPath();
    c.ellipse(cx, cy + Rh * 0.14, Rh * 0.34, Rh * 0.27, 0, Math.PI, TAU);
    c.closePath();
    c.fill();
    c.font = '700 ' + Math.max(9, Rh * 0.2) + 'px Raleway, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = C.acc;
    c.fillText('Comité', cx, cy + Rh * 0.6);

    /* áreas municipales */
    for (i = 0; i < COM_NODES.length; i++) {
      var n = nodePos(i), act = i === k;
      var glow = act ? (tt < 4.4 ? 1 : 0) : 0;
      var okA = act ? seg(tt, 4.9, 5.4) * (1 - seg(tt, 5.6, 6)) : 0;
      c.beginPath();
      c.arc(n.x, n.y, nr, 0, TAU);
      c.fillStyle = ink(0.08);
      c.fill();
      c.lineWidth = act ? 2.5 : 1.5;
      c.strokeStyle = act ? (okA > 0 ? rgba(GREEN, 0.4 + 0.6 * okA) : rgba(C.acc, 0.35 + 0.65 * glow)) : ink(0.25);
      c.stroke();
      c.beginPath();
      c.arc(n.x, n.y, nr * 0.28, 0, TAU);
      c.fillStyle = ink(0.45);
      c.fill();

      if (act && tt < 1.4) {
        var pp = (tt / 1.4) % 1;
        c.beginPath();
        c.arc(n.x, n.y, nr + pp * nr * 0.9, 0, TAU);
        c.strokeStyle = rgba(C.acc, (1 - pp) * 0.6);
        c.lineWidth = 2;
        c.stroke();
      }

      c.font = '600 ' + Math.max(10, 11 * u) + 'px Raleway, sans-serif';
      c.fillStyle = act ? '#fff' : ink(0.65);
      var off = nr + 6 * u;
      if (Math.abs(n.dx) > 0.3) {
        c.textAlign = n.dx > 0 ? 'left' : 'right';
        c.fillText(COM_NODES[i], n.x + Math.sign(n.dx) * off, n.y);
      } else {
        c.textAlign = 'center';
        c.fillText(COM_NODES[i], n.x, n.y + n.dy * (nr + 9 * u));
      }
    }

    /* paquete (proyecto) */
    var an = nodePos(k), e;
    if (tt < 4.5) e = ease(seg(tt, 0.2, 1.4));
    else e = 1 - ease(seg(tt, 4.5, 5.6));
    if (tt >= 0.2 && tt < 5.6) {
      var stop = Rh + 14 * u;
      var px = lerp(an.x, cx + an.dx * stop, e), py = lerp(an.y, cy + an.dy * stop, e);
      var ps = Math.max(11, 16 * u), done = seg(tt, 4.1, 4.5);
      rr(c, px - ps / 2, py - ps * 0.38, ps, ps * 0.76, 4 * u);
      c.fillStyle = C.acc;
      c.fill();
      if (done > 0) {
        rr(c, px - ps / 2, py - ps * 0.38, ps, ps * 0.76, 4 * u);
        c.fillStyle = rgba(GREEN, done);
        c.fill();
        c.beginPath();
        c.moveTo(px - ps * 0.2, py);
        c.lineTo(px - ps * 0.04, py + ps * 0.14);
        c.lineTo(px + ps * 0.22, py - ps * 0.12);
        c.strokeStyle = 'rgba(36,36,36,' + done + ')';
        c.lineWidth = Math.max(1.8, 2 * u);
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.stroke();
      }
    }

    /* criterios */
    var gx = W * 0.07, gw = W * 0.86, gy = H * 0.72, gh = H * 0.24, g2 = Math.max(6, 8 * u);
    var cw = (gw - g2) / 2, ch = (gh - g2) / 2, bs = Math.min(ch * 0.46, 22 * u);
    for (i = 0; i < 4; i++) {
      var x = gx + (i % 2) * (cw + g2), y = gy + Math.floor(i / 2) * (ch + g2);
      var s0 = 1.5 + i * 0.65, activeNow = tt >= s0 && tt < s0 + 0.65 ? 1 : 0;
      var tk = ticks[i] * ringA;

      rr(c, x, y, cw, ch, Math.min(12 * u, ch / 2));
      c.fillStyle = ink(0.06);
      c.fill();
      c.lineWidth = activeNow ? 2 : 1;
      c.strokeStyle = activeNow ? rgba(C.acc, 0.85) : ink(0.1);
      c.stroke();

      var bx = x + 10 * u, by = y + (ch - bs) / 2;
      rr(c, bx, by, bs, bs, 5 * u);
      c.lineWidth = 1.5;
      c.strokeStyle = ink(0.4);
      c.stroke();
      if (tk > 0) {
        rr(c, bx, by, bs, bs, 5 * u);
        c.fillStyle = rgba(C.acc, tk);
        c.fill();
        c.beginPath();
        c.moveTo(bx + bs * 0.24, by + bs * 0.52);
        c.lineTo(bx + bs * 0.43, by + bs * 0.7);
        c.lineTo(bx + bs * 0.76, by + bs * 0.3);
        c.strokeStyle = 'rgba(36,36,36,' + tk + ')';
        c.lineWidth = Math.max(1.8, 2.2 * u);
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.stroke();
      }

      fit(c, COM_CRITERIA[i], '600', Math.max(10, 12 * u), cw - bs - 28 * u, 9);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = ink(0.88);
      c.fillText(COM_CRITERIA[i], bx + bs + 8 * u, y + ch / 2 + 0.5);
    }
  }

  var ANIMS = { twin: twin, health: health, urban: urban, docs: docs, trial: trial, predict: predict, committee: committee };
  /* instante del fotograma fijo (movimiento reducido) */
  var STILL = { twin: 3.6, health: 3.6, urban: 3.6, docs: 3.6, trial: 8.6, predict: 9.5, committee: 5.6 };

  /* ---------- runner ---------- */
  function setup(dialog) {
    var cv = dialog.querySelector('.ia-modal-canvas');
    if (!cv) return;
    var name = cv.getAttribute('data-anim');
    var fn = ANIMS[name];
    var still = STILL[name] || 3.6;
    if (!fn) return;

    var c = cv.getContext('2d');
    var W = 0, H = 0, raf = 0, t0 = 0, running = false, C = { acc: '#ffaf03' };

    function resize() {
      var w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return false;
      var d = Math.min(window.devicePixelRatio || 1, 2);
      W = w; H = h;
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      return true;
    }
    function paint(t) {
      c.clearRect(0, 0, W, H);
      fn(c, W, H, t, C);
    }
    function frame(now) {
      if (!running) return;
      paint(Math.max(0, (now - t0) / 1000));
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running) return;
      if (!resize()) return;
      var acc = getComputedStyle(dialog).getPropertyValue('--ia-c');
      C = { acc: (acc || '#ffaf03').trim() };
      if (reduce) { paint(still); return; }
      running = true;
      t0 = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    new MutationObserver(function () {
      if (dialog.open) start(); else stop();
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });

    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        if (dialog.open && resize() && reduce) paint(still);
      }).observe(cv);
    }

    if (dialog.open) start();
  }

  function init() {
    var list = document.querySelectorAll('dialog.ia-modal--visual');
    for (var i = 0; i < list.length; i++) setup(list[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
