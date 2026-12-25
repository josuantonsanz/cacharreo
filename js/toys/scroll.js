/* 1 — scroll con topes elásticos */

const sc = {
  y: 0, v: 0, last: 0, was: false,
  F: Array.from({ length: 40 }, () => ({ x: 0, vx: 0, eye: 0, mouth: 0, legs: 0, y: -999, bx: 0 })),
  row: -1, axis: null, tx: 0, ty: 0,

  max() { return Math.max(0, 39 * 170 + 170 - H); },
  over() { const m = this.max(); return this.y < 0 ? this.y : this.y > m ? this.y - m : 0; },

  down(p) {
    this.v = 0; this.axis = null; this.tx = this.ty = 0;
    const e = this.F.find(f => Math.hypot(f.ox - p.x, f.oy - p.y) < 42);
    clearTimeout(this.hold);
    if (e) this.hold = setTimeout(() => {
      e.spin = 1;
      [0, 90, 180].forEach((ms, i) => setTimeout(() => tick(400 + i * 150, .12), ms));
    }, 380);
    this.row = this.F.findIndex(f => Math.hypot(f.bx + f.x - p.x, f.y - p.y) < 70);
  },

  move(p) {
    this.tx += p.dx; this.ty += p.dy;
    if (!this.axis) {
      if (Math.hypot(this.tx, this.ty) < 8) return;
      clearTimeout(this.hold);
      this.axis = this.row >= 0 && Math.abs(this.tx) > Math.abs(this.ty) ? 'x' : 'y';
    }
    if (this.axis == 'x') {
      const f = this.F[this.row];
      f.x += p.dx; f.vx = p.dx; f.mouth = .3;
      return;
    }
    const o = Math.abs(this.over());
    this.y -= p.dy * (o ? .6 / (1 + o / 150) : 1);
    this.v = -p.dy;
    if (o) tick(100 + o * 2, .03, .04);
  },

  up() {
    clearTimeout(this.hold);
    const f = this.F[this.row];
    if (f && !this.axis) {
      f[Math.random() < .5 ? 'eye' : 'mouth'] = 1;
      f.legs = 1;
      f.vx = R(-14, 14);
      tick(500, .1);
    }
    if (f && this.axis == 'x') tick(300, .2, .1);
    this.row = -1;
  },

  draw(p) {
    let o = this.over();
    if (!p) {
      this.v = o ? (this.v - o * .09) * .72 : this.v * .97;
      this.y += this.v;
      o = this.over();
    }
    if (o && !this.was && !p) tick(90, .18, .18);
    this.was = !!o;
    const h = 170, N = 40, M = this.max(), k = 1 + Math.abs(o) / H * .8, i0 = Math.floor(this.y / h);
    if (i0 !== this.last) { this.last = i0; tick(180 + (Math.abs(i0) % 5) * 30); }
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.font = "24px 'Gochi Hand',cursive";
    if (o < 0) g.fillText('arriba no hay más', W / 2, 30 - o * .25);
    if (o > 0) g.fillText('hasta aquí llega', W / 2, H - 20 - o * .25);
    for (let i = 0; i < N; i++) {
      const y = o < 0 ? 80 - o * .6 + i * h * k
        : o > 0 ? 80 - M + (N - 1) * h - o * .6 - (N - 1 - i) * h * k
        : i * h - this.y + 80,
        n = i + 5000;
      if (y < -h || y > H + h) continue;
      const x = W / 2 + Math.sin(n * 1.7) * W * .27;
      const f = this.F[i], fast = !p && Math.abs(this.v) > 14 || p && Math.abs(this.v) > 22;
      f.bx = x; f.y = y;
      if (!(p && this.row === i)) { f.vx = (f.vx - f.x * .08) * .9; f.x += f.vx; }
      for (const k of ['eye', 'mouth', 'legs']) if (f[k] > 0) f[k] -= .02;
      const T = performance.now() / 1000 + i * 1.37, br = Math.sin(T * 1.9) * .025, blink = T % 4.1 < .13,
        yawn = T % 13 < .8, kick = T % 7 < .9;
      if (Math.abs(f.x) > 90) f.diz = 1;
      f.diz = Math.max(0, (f.diz || 0) - .008);
      g.save();
      g.translate(x + f.x, y);
      g.rotate(f.x * .006 + Math.max(-.5, Math.min(.5, this.v * .008)) + Math.sin(T * .9) * .04);
      g.scale(1 - br * .6, 1 + br);
      const q = 30 + (n * 13 % 22);
      doodle(n, 0, 0, q, {
        eye: blink || yawn || f.diz ? 1 : f.eye,
        mouth: fast || yawn ? 1 : f.mouth,
        legs: fast ? performance.now() / 300 % 6 + 1 : f.legs > 0 ? f.legs : kick ? 1 + T * .3 : 0
      });
      g.restore();
      if (f.diz) {
        g.fillStyle = C[2];
        g.font = '22px sans-serif';
        for (let k = 0; k < 3; k++) {
          const a = T * 6 + k * TAU / 3;
          g.fillText('★', x + f.x + Math.cos(a) * q, y - q * 1.2 + Math.sin(a) * q * .3);
        }
        g.fillStyle = ink;
      }
      pen(ink, 2);
      const ox = x < W / 2 ? W * .78 : W * .22, e = this.F[i];
      e.ox = ox; e.oy = y + 50;
      if (e.spin > 0) e.spin = Math.max(0, e.spin - .014);
      const z = e.spin || 0;
      g.save();
      g.translate(ox, y + 50);
      g.rotate(TAU * 3 * (1 - (1 - z) ** 3) * (z ? 1 : 0));
      g.scale(1 + Math.sin(z * Math.PI) * .45, 1 + Math.sin(z * Math.PI) * .45);
      g.beginPath();
      for (let a = 0; a < 30; a++) g.lineTo(Math.cos(a * .7) * a * (n % 3 ? 1 : .6), Math.sin(a * (n % 2 ? .7 : 1.4)) * a * .6);
      g.stroke();
      g.restore();
    }
  }
};
