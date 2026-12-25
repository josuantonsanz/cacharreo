/* 6 — cuadro de mandos */

const n0 = d => ((d % 10) + 10) % 10;

const pm = {
  sw: [0, 0, 0, 0], k: [0, 0, 0, 0], dial: 0, ang: 0, s: [.5, 0], c: null, cam: 0, sk: 0, press: 0,
  x: 0, y: 0, vx: 0, q: 0, vq: 0, tx: 0, ty: 0, at: null, cx: 0, cy: 0, cr: 40,
  eye: 0, mo: 0, leg: 0, mareo: 0, dir: 0, zig: 0, hat: null, Q: [], jy: 0, jv: 0, rot: 0, P: [],

  L() {
    const r = Math.min(W * .14, H * .085);
    return {
      sh: H * .44, ty: H * .54, r,
      kx: W * .27, ky: H * .71, bx: W * .27, by: H * .9,
      sx: [W * .63, W * .85], s0: H * .65, s1: H * .93
    };
  },

  flip(p) {
    const L = this.L();
    if (Math.abs(p.y - L.ty) > 40) return;
    const i = Math.floor(p.x / (W / 4));
    if (i < 0 || i > 3 || i === this.last) return;
    this.last = i;
    this.sw[i] ^= 1;
    tick(this.sw[i] ? 800 : 400, .05, .12);
  },

  down(p) {
    const L = this.L();
    this.c = null;
    this.last = -1;
    if (Math.hypot(p.x - L.bx, p.y - L.by) < L.r) { this.c = 'b'; tick(150, .1, .15); }
    else if (Math.hypot(p.x - L.kx, p.y - L.ky) < L.r * 1.4) { this.c = 'k'; this.pa = Math.atan2(p.y - L.ky, p.x - L.kx); }
    else if (p.y > L.s0 - 25 && p.x > W * .5) { this.c = p.x < W * .74 ? 0 : 1; this.move(p); }
    else if (p.y > L.sh) { this.c = 't'; this.flip(p); }
    else { this.c = Math.hypot(p.x - this.cx, p.y - this.cy) < this.cr * 1.8 ? 'm' : 'f'; this.at = p; this.tx = this.ty = this.zig = this.dir = 0; }
  },

  poke(p) {
    const x = p.x - this.cx, y = p.y - this.cy, r = this.cr;
    if (this.c === 'f') {
      const i = this.Q.findIndex(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 10);
      if (i >= 0) {
        const b = this.Q.splice(i, 1)[0];
        for (let k = 0; k < 8; k++) this.P.push({ x: b.x, y: b.y, vx: R(-4, 4), vy: R(-5, 1), t: .8, c: C[k % 4] });
        tick(900, .06, .12);
      } else {
        this.Q.push({ x: p.x, y: p.y, r: R(12, 26), f: R(0, 6) });
        if (this.Q.length > 12) this.Q.shift();
        tick(550, .08);
      }
      return;
    }
    if (this.sw[3] && !this.hat && y < -r * .8) {
      this.hat = { x: this.cx, y: this.cy - r * 1.2, vx: x < 0 ? 5 : -5, vy: -11, a: 0 };
      tick(700, .15);
    }
    else if (Math.abs(y + r * .15) < r * .25 && Math.abs(x) < r * .7) { this.eye = 1; tick(700); }
    else if (y > r * .05 && y < r * .6 && Math.abs(x) < r * .45) { this.mo = 1; tick(160, .3, .12); }
    else if (y > r * .7) { this.leg = 1; this.jv = -7; tick(350, .1); }
    else { this.vq = x < 0 ? .14 : -.14; this.vx = x < 0 ? 9 : -9; tick(260, .2, .1); }
  },

  move(p) {
    const L = this.L(), c = this.c;
    if (c === 'm' || c === 'f') {
      this.tx += p.dx; this.ty += p.dy;
      if (c === 'm') {
        const d = Math.sign(p.dx);
        if (Math.abs(p.dx) > 3) {
          if (d !== this.dir) {
            const now = performance.now();
            this.zig = this.run > 50 && now - this.zt < 450 ? this.zig + 1 : 0;
            this.zt = now; this.run = 0; this.dir = d;
            if (this.zig >= 6) { this.mareo = 180; this.zig = 0; tick(200, .5, .1); }
          }
          this.run = (this.run || 0) + Math.abs(p.dx);
        }
        if (Math.abs(this.ty) > 15 && Math.round(this.q * 12) !== this.n) {
          this.n = Math.round(this.q * 12);
          tick(300 - this.q * 200, .04);
        }
      }
    }
    else if (c === 't') this.flip(p);
    else if (c === 'k') {
      const a = Math.atan2(p.y - L.ky, p.x - L.kx), d = a - this.pa;
      this.pa = a;
      this.ang += Math.atan2(Math.sin(d), Math.cos(d));
      const n = Math.round(this.ang / (TAU / 10));
      if (n !== this.dial) { this.dial = n; tick(350, .03, .1); }
    }
    else if (c === 0 || c === 1) {
      const v = Math.max(0, Math.min(1, (L.s1 - p.y) / (L.s1 - L.s0)));
      if (Math.round(v * 10) !== Math.round(this.s[c] * 10)) tick(250 + v * 500, .03);
      this.s[c] = v;
    }
  },

  up() {
    if ((this.c === 'm' || this.c === 'f') && Math.hypot(this.tx, this.ty) < 10) this.poke(this.at);
    else if (this.c === 'm') {
      if (this.q > .22) { this.jv = -this.q * 34; tick(180, .35, .15); }
      else tick(400, .2, .1);
    }
    if (this.c === 'b') {
      this.jv = Math.min(this.jv, 0) * .6 - 11 - this.press * .22;
      for (let i = 0; i < 10 + this.press; i++) this.P.push({ x: W / 2, y: this.L().sh * .55, vx: R(-7, 7), vy: R(-10, 2), t: 1, c: C[i % 4] });
      tick(600, .2, .12);
    }
    this.c = null;
  },

  draw() {
    const L = this.L(), [luz, boca, baile, gorro] = this.sw, t = performance.now() / 1000, [tam, vel] = this.s;
    this.press = this.c === 'b' ? Math.min(60, this.press + 1) : this.press * .8;
    this.jv = Math.min(48, this.jv + .5 + Math.max(0, this.jv) * .025);
    this.jy += this.jv;
    if (this.jy > 0) {
      this.jy = 0;
      if (this.jv > 20) { this.sk = Math.min(14, this.jv * .35); tick(70, .3, .25); }
      if (this.jv > 2) { this.vq += this.jv * .018; tick(120, .1, .1); }
      this.jv = this.jv > 5 ? -this.jv * .35 : 0;
    }
    this.rot = vel > .02 ? this.rot + vel * vel * .35 : this.rot * .85;
    if (vel <= .02) this.rot = Math.atan2(Math.sin(this.rot), Math.cos(this.rot));
    if (this.c === 'm') {
      const lx = W * .36, tq = .55 * Math.tanh(this.ty / (L.sh * .3));
      this.vx = (this.vx + (lx * Math.tanh(this.tx / lx) - this.x) * .3) * .6;
      this.vq = (this.vq + (tq - this.q) * .3) * .6;
    } else {
      this.vx = (this.vx - this.x * .14) * .91;
      this.vq = (this.vq - this.q * .2) * .87;
    }
    this.x += this.vx;
    this.q = Math.max(-.6, Math.min(.65, this.q + this.vq));
    this.cam += (Math.min(0, this.jy) - this.cam) * .045;
    this.cam = Math.min(0, Math.max(this.jy - L.sh * .28, Math.min(this.jy + L.sh * .52, this.cam)));
    const cam = this.cam;
    for (const k of ['eye', 'mo', 'leg']) if (this[k] > 0) this[k] -= .018;
    if (this.mareo > 0) this.mareo--;
    const on = this.sw.join(''), gafas = on === '1100', musica = on === '0110', lluvia = on === '0011',
      bigote = on === '0101', fantasma = !luz && n0(this.dial) === 7, globo = tam > .95 && vel < .05,
      tornado = tam > .95 && vel > .95, rey = on === '1001' && n0(this.dial) === 3;
    const fiesta = luz && boca && baile && gorro, trio = luz && !boca && baile && !gorro,
      plano = tam < .05 && vel > .95, sueno = !(luz || boca || baile || gorro) && tam < .05 && vel < .05;
    g.save();
    g.beginPath();
    g.rect(8, 8, W - 16, L.sh - 16);
    g.clip();
    g.fillStyle = fiesta ? C[(t * 6 | 0) % 4] : luz ? C[2] : C[1];
    g.globalAlpha = fiesta ? .45 : luz ? .3 : .1;
    g.fillRect(0, 0, W, L.sh);
    g.globalAlpha = 1;
    const rush = Math.max(0, Math.min(1, (this.jv - 16) / 26));
    this.sk = Math.max(this.sk * .86, this.jy < 0 ? rush * rush * 7 : 0);
    if (this.sk > .3) g.translate(R(-this.sk, this.sk), R(-this.sk, this.sk));
    if (cam < 0) {
      const alt = -cam;
      g.fillStyle = '#141b4a';
      g.globalAlpha = Math.min(.85, alt / 2500);
      g.fillRect(0, 0, W, L.sh);
      g.globalAlpha = 1;
      for (let i = 0; i < 40; i++) {
        const y = (i * 83 + alt * (.3 + (i % 3) * .2)) % L.sh, x = (i * 137) % W;
        g.fillStyle = alt > 900 ? C[2] : ink;
        g.fillRect(x, y, alt > 900 ? 4 : 2, alt > 900 ? 4 : 14);
      }
      if (alt > 1800) {
        g.fillStyle = '#e8ecf7';
        g.beginPath();
        g.arc(W * .8, ((alt - 1800) * .3) % (L.sh + 80) - 40, 28, 0, TAU);
        g.fill();
      }
      if (alt > 3500) doodle(4242, W * .2, ((alt - 3500) * .4) % (L.sh + 80) - 40, 22, { mouth: 1, legs: t % 6 + 1 });
      g.fillStyle = alt > 900 ? '#fff' : ink;
      g.font = "22px 'Gochi Hand',cursive";
      g.textAlign = 'left';
      g.fillText(Math.round(alt / 20) + ' m', 18, 34);
    }
    if (-cam < 1800) {
      pen(ink, 2);
      g.globalAlpha = .35;
      for (let i = 0; i < 5; i++) {
        const y = (i * L.sh * .33 - cam) % (L.sh * 1.65) - L.sh * .3, x = (i * 149 + 60) % W;
        g.beginPath();
        g.arc(x, y, 14, Math.PI * .7, Math.PI * 1.8);
        g.arc(x + 20, y - 9, 18, Math.PI, TAU);
        g.arc(x + 40, y, 14, Math.PI * 1.3, Math.PI * .3);
        g.closePath();
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    pen(ink, 3);
    line([[8, L.sh * .9 - cam], [W * .3, L.sh * .89 - cam], [W * .65, L.sh * .91 - cam], [W - 8, L.sh * .9 - cam]]);
    const r = (L.sh * .12 + tam * L.sh * .2) * (1 + this.press / 150), n = 600 + ((this.dial % 10) + 10) % 10;
    for (const dx of trio ? [-.3, 0, .3] : [0]) {
      const gx = W / 2 + dx * W + this.x * .55 + (baile ? Math.sin(t * 8 + dx * 9) * 25 : 0),
        gy = L.sh * .52 + this.jy - cam + (globo ? Math.sin(t * 1.5) * L.sh * .12 - L.sh * .08 : 0),
        feet = (trio ? r * .6 : r) * 1.3;
      if (!dx) { this.cx = gx + this.x * .4; this.cy = gy + feet * this.q; this.cr = trio ? r * .6 : r; }
      const sy = Math.max(.35, 1 - this.q + Math.min(.2, Math.abs(this.jv) * .012));
      g.save();
      g.translate(gx, gy + feet);
      g.transform(1, 0, -this.x * .45 / (feet * 2), 1, 0, 0);
      g.scale(1 / Math.sqrt(sy), sy);
      g.translate(0, -feet);
      g.rotate(this.rot + (this.mareo ? Math.sin(t * 9) * .3 : 0));
      if (plano) g.scale(2.4, .35);
      if (fantasma) g.globalAlpha = .35;
      const q = trio ? r * .6 : r, br = Math.sin(t * 1.8 + dx * 5) * .025,
        pest = (t + dx * 9) % 4.3 < .13 || (t % 11.7) < .35 && (t % 11.7) % .2 < .1,
        patas = (t % 6.4) < .9;
      g.translate(Math.sin(t * .6) * 3, feet);
      g.rotate(Math.sin(t * .9) * .025);
      g.scale(1 - br * .6, 1 + br);
      g.translate(0, -feet);
      doodle(n, 0, 0, q, {
        eye: sueno || this.mareo || pest ? 1 : this.eye,
        mouth: boca || this.press > 5 || this.q < -.25 ? 1 : this.mo,
        legs: baile ? t % 6 + 1 : this.leg > 0 ? this.leg : patas ? 1 + t * .25 : 0,
        col: fiesta ? t * 6 | 0 : 0
      });
      if (gafas) { g.fillStyle = '#000'; [-1, 1].forEach(k => g.fillRect(k * q * .27 - q * .22, -q * .32, q * .44, q * .3)); pen('#000', 4); line([[-q * .7, -q * .28], [q * .7, -q * .28]]); }
      if (bigote) { pen('#000', q * .11); line([[-q * .6, 0], [-q * .3, q * .16], [0, q * .05], [q * .3, q * .16], [q * .6, 0]]); }
      if (rey) { g.fillStyle = C[2]; g.beginPath(); [[-.55, -.7], [-.6, -1.45], [-.28, -1.05], [0, -1.6], [.28, -1.05], [.6, -1.45], [.55, -.7]].forEach(([a, b]) => g.lineTo(a * q, b * q)); g.closePath(); g.fill(); pen(ink); g.stroke(); }
      if (gorro && !this.hat && !rey) { g.fillStyle = C[0]; g.beginPath(); g.moveTo(-q * .5, -q * .75); g.lineTo(0, -q * 1.7); g.lineTo(q * .5, -q * .75); g.closePath(); g.fill(); pen(ink); g.stroke(); }
      g.restore();
    }
    if (rush) {
      pen(cam < -900 ? '#fff' : ink, 2);
      g.globalAlpha = .25 + rush * .6;
      for (let i = 0; i < 8 + rush * 18; i++) {
        const x = (i * 97 + 31) % W, y = L.sh - ((t * 1600 + i * 131) % (L.sh + 120));
        line([[x, y], [x, y + 25 + rush * 70]]);
      }
      g.globalAlpha = 1;
    }
    const cr = this.cr;
    if (this.mareo) for (let i = 0; i < 4; i++) {
      const a = t * 6 + i * TAU / 4;
      g.fillStyle = C[2];
      g.font = "30px sans-serif";
      g.fillText('★', this.cx + Math.cos(a) * cr, this.cy - cr * 1.1 + Math.sin(a) * cr * .3);
    }
    if (musica) for (let i = 0; i < 6; i++) {
      const k = (t * .4 + i / 6) % 1;
      g.fillStyle = C[i % 4];
      g.font = "34px sans-serif";
      g.fillText(i % 2 ? '♪' : '♫', W * (.1 + i * .16) + Math.sin(t * 3 + i) * 12, L.sh * (1 - k));
    }
    if (lluvia) { pen(C[1], 3); for (let i = 0; i < 30; i++) { const x = (i * 67) % W, y = (t * 420 + i * 97) % L.sh; line([[x, y], [x - 4, y + 14]]); } }
    if (tornado) for (let i = 0; i < 24; i++) {
      const a = t * 7 + i, k = i / 24;
      g.fillStyle = C[i % 4];
      g.fillRect(W / 2 + Math.cos(a) * W * .45 * k, L.sh * (.9 - k * .8) + Math.sin(a) * 14, 8, 8);
    }
    if (this.hat) {
      const h = this.hat;
      h.vy += .5; h.x += h.vx; h.y += h.vy; h.a += .2;
      g.save();
      g.translate(h.x, h.y);
      g.rotate(h.a);
      g.fillStyle = C[0];
      g.beginPath();
      g.moveTo(-cr * .5, cr * .4);
      g.lineTo(0, -cr * .5);
      g.lineTo(cr * .5, cr * .4);
      g.fill();
      g.restore();
      if (h.y > L.sh + 80) this.hat = null;
    }
    for (const b of this.Q) {
      b.y -= .5;
      b.x += Math.sin(t * 2 + b.f) * .4;
      if (b.y < -30) b.y = L.sh + 20;
      pen(ink, 2);
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(b.x, b.y, b.r * .6, 3.4, 4.4);
      g.stroke();
    }
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.font = "28px 'Gochi Hand',cursive";
    if (sueno) g.fillText('z z z', W * .72, L.sh * .3 + Math.sin(t * 2) * 6);
    this.P = this.P.filter(q => (q.t -= .02) > 0);
    for (const q of this.P) {
      q.vy += .4; q.x += q.vx; q.y += q.vy;
      g.globalAlpha = q.t;
      g.fillStyle = q.c;
      g.fillRect(q.x, q.y, 9, 9);
    }
    g.globalAlpha = 1;
    g.restore();
    pen(ink, 3);
    g.strokeRect(8, 8, W - 16, L.sh - 16);
    this.sw.forEach((on, i) => {
      const x = W * (i + .5) / 4;
      this.k[i] += (on - this.k[i]) * .35;
      const y = L.ty + 22 - this.k[i] * 44;
      pen(ink, 3);
      g.strokeRect(x - 14, L.ty - 30, 28, 60);
      pen(ink, 7);
      line([[x, L.ty], [x, y]]);
      g.beginPath();
      g.arc(x, y, 13, 0, TAU);
      g.fillStyle = on ? C[i] : bg;
      g.fill();
      pen(ink, 3);
      g.stroke();
    });
    const a = this.dial * TAU / 10;
    pen(ink, 3);
    for (let i = 0; i < 10; i++) {
      const b = i * TAU / 10 - TAU / 4;
      line([[L.kx + Math.cos(b) * (L.r + 6), L.ky + Math.sin(b) * (L.r + 6)], [L.kx + Math.cos(b) * (L.r + 13), L.ky + Math.sin(b) * (L.r + 13)]]);
    }
    g.beginPath();
    g.arc(L.kx, L.ky, L.r, 0, TAU);
    g.fillStyle = C[3];
    g.fill();
    g.stroke();
    pen(ink, 7);
    line([[L.kx, L.ky], [L.kx + Math.cos(a - TAU / 4) * L.r * .8, L.ky + Math.sin(a - TAU / 4) * L.r * .8]]);
    L.sx.forEach((x, i) => {
      pen(ink, 6);
      line([[x, L.s0], [x, L.s1]]);
      const y = L.s1 - this.s[i] * (L.s1 - L.s0);
      g.fillStyle = C[i + 1];
      g.fillRect(x - 24, y - 13, 48, 26);
      pen(ink, 3);
      g.strokeRect(x - 24, y - 13, 48, 26);
    });
    const d = this.c === 'b' ? 5 : 0;
    g.fillStyle = ink;
    g.beginPath();
    g.arc(L.bx, L.by + 6, L.r * .8, 0, TAU);
    g.fill();
    g.fillStyle = C[0];
    g.beginPath();
    g.arc(L.bx, L.by + d, L.r * .8, 0, TAU);
    g.fill();
    pen(ink, 3);
    g.stroke();
  }
};
