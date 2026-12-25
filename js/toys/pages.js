/* 2 — páginas que se lanzan en cuatro direcciones */

const pg = {
  x: 0, y: 0, vx: 0, vy: 0, i: 0, j: 0, held: false, axis: null, tx: 0, ty: 0, at: null,
  f: {}, t0: 0, inf: 0, gone: 0, born: 1, jy: 0, jv: 0, a: 0, P: [],

  down(p) {
    const r = Math.min(W, H) * .22;
    this.t0 = !this.gone && Math.hypot(p.x - W / 2, p.y - H / 2) < r * 1.2 ? performance.now() : 0;
    this.held = true;
    this.vx = this.vy = 0;
    this.axis = null;
    this.tx = this.ty = 0;
    this.at = p;
  },

  move(p) {
    this.tx += p.dx; this.ty += p.dy;
    if (!this.axis) {
      if (Math.hypot(this.tx, this.ty) < 10) return;
      this.axis = Math.abs(this.tx) > Math.abs(this.ty) ? 'x' : 'y';
    }
    const a = this.axis, d = a == 'x' ? p.dx : p.dy;
    this[a] += d;
    this['v' + a] = d;
  },

  up() {
    this.held = false;
    this.t0 = 0;
    const a = this.axis;
    if (!a) {
      if (this.inf < .01 && !this.gone) this.poke(this.at);
      return;
    }
    const L = a == 'x' ? W : H, s = this[a] + this['v' + a] * 8;
    if (Math.abs(s) > L * .25) {
      const d = Math.sign(s);
      this[a == 'x' ? 'i' : 'j'] -= d;
      this[a] -= d * L;
      this.f = {};
      this.inf = 0;
      this.a = this.jy = this.jv = 0;
      tick(220, .09);
    }
  },

  poke(p) {
    const r = Math.min(W, H) * .22, x = p.x - W / 2, y = p.y - H / 2 - this.jy, f = this.f;
    if (Math.abs(y + r * .15) < r * .25 && Math.abs(x) < r * .7) { f.eye = 1; tick(700); }
    else if (y > r * .1 && y < r * .6 && Math.abs(x) < r * .4) { f.mouth = 1; tick(160, .3, .12); }
    else if (y > r * .75 && y < r * 1.6 && Math.abs(x) < r * .8) { f.legs = 1; tick(350, .1); }
    else if (Math.hypot(x, y) < r * 1.2) {
      this.jv = -16;
      this.a = (x < 0 ? -1 : 1) * TAU * (Math.abs(x) > r * .6 ? 2 : 1);
      f.col = (f.col || 0) + 1;
      tick(440, .15);
    } else {
      for (let i = 0; i < 18; i++) this.P.push({ x: p.x, y: p.y, vx: R(-6, 6), vy: R(-10, 2), t: 1, c: C[i % 4] });
      tick(520, .06);
    }
  },

  draw() {
    const f = this.f, r = Math.min(W, H) * .22;
    if (!this.held) for (const a of ['x', 'y']) {
      this['v' + a] = (this['v' + a] - this[a] * .07) * .8;
      this[a] += this['v' + a];
    }
    for (const k of ['eye', 'mouth', 'legs']) if (f[k] > 0) f[k] -= .016;
    this.jv += 1;
    this.jy += this.jv;
    if (this.jy > 0) { this.jy = 0; this.jv = this.jv > 4 ? -this.jv * .4 : 0; }
    this.a *= .9;
    /* mantener pulsado: se hincha hasta explotar */
    if (this.held && this.t0 && !this.axis && performance.now() - this.t0 > 300) {
      this.inf += .01;
      if (Math.round(this.inf * 100) % 8 === 0) tick(180 + this.inf * 600, .05, .08);
    } else this.inf = Math.max(0, this.inf - .05);
    if (this.inf >= 1) {
      this.inf = this.t0 = 0;
      this.gone = this.i + ',' + this.j;
      tick(90, .25, .35);
      navigator.vibrate && navigator.vibrate(60);
      for (let i = 0; i < 60; i++) {
        const a = R(0, TAU), v = R(4, 18);
        this.P.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, t: 1, c: C[i % 4] });
      }
    }
    if (this.gone && this.gone !== this.i + ',' + this.j && Math.abs(this.x) + Math.abs(this.y) < 2) this.gone = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const i = this.i + dx, j = this.j + dy, x = this.x + dx * W, y = this.y + dy * H, cur = !dx && !dy;
      g.globalAlpha = .18;
      g.fillStyle = C[(i + j) & 3];
      g.fillRect(x + 4, y + 4, W - 8, H - 8);
      g.globalAlpha = 1;
      g.save();
      g.translate(x + W / 2, y + H / 2 + (cur ? this.jy : 0));
      if (cur) g.rotate(this.a);
      const s = i * 7 + j * 131 + 999, z = cur ? this.inf : 0;
      if (this.gone !== i + ',' + j) {
        const k = (cur ? this.born : 1) * (1 + z * .9);
        g.scale(k, k);
        if (z > .6) g.translate(R(-4, 4) * z, R(-4, 4) * z);
        const v = vida(s, cur ? f : {});
        if (z) { v.eye = 0; v.mouth = 1; v.legs = 1 + performance.now() / 120 % 20; }
        doodle(s, 0, 0, r, v);
      }
      g.restore();
    }
    this.P = this.P.filter(q => (q.t -= .02) > 0);
    for (const q of this.P) {
      q.vy += .4; q.x += q.vx; q.y += q.vy;
      g.globalAlpha = q.t;
      g.fillStyle = q.c;
      g.fillRect(q.x, q.y, 9, 9);
    }
    g.globalAlpha = 1;
  }
};
