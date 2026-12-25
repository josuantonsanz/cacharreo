/* 3 — rueda con inercia y ganador */

const sp = {
  a: 0, v: 0, prev: 0, step: 0, trail: [], held: false, spun: false, goal: null, win: null,
  t: 0, wind: false, ch: 0, grab: null, out: new Set(), fly: [],

  R0() { return Math.min(W, H) * .36; },
  ang(p) { return Math.atan2(p.y - H / 2, p.x - W / 2); },

  down(p) {
    this.held = true;
    this.prev = this.ang(p);
    this.v = 0;
    this.win = this.goal = null;
    this.spun = false;
    this.grab = null;
    this.wind = false;
    this.ch = 0;
    const r = this.R0();
    if (Math.hypot(p.x - W / 2, p.y - H / 2) < r * .45) { this.wind = true; return; }
    for (let i = 0; i < 12; i++) {
      const a = this.a + i * TAU / 12;
      if (!this.out.has(i) && Math.hypot(W / 2 + Math.cos(a) * r - p.x, H / 2 + Math.sin(a) * r - p.y) < 30) {
        this.grab = { i, x: p.x, y: p.y, vx: 0, vy: 0, at: performance.now() };
        tick(600);
        return;
      }
    }
  },

  move(p) {
    const h = this.grab;
    if (h) {
      h.vx = h.vx * .4 + p.dx * .6;
      h.vy = h.vy * .4 + p.dy * .6;
      h.x = p.x; h.y = p.y;
      h.at = performance.now();
      return;
    }
    if (this.wind) {
      if (Math.hypot(p.x - W / 2, p.y - H / 2) < this.R0() * .6) return;
      this.wind = false; this.ch = 0; this.prev = this.ang(p);
    }
    const a = this.ang(p);
    let d = a - this.prev;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.prev = a;
    this.a += d;
    this.v = d;
    if (Math.abs(d) > .08) this.spun = true;
    this.trail.push([p.x, p.y, 1]);
  },

  up() {
    this.held = false;
    const h = this.grab;
    if (h) {
      this.grab = null;
      const r = this.R0(), idle = performance.now() - h.at > 100, sp = idle ? 0 : Math.hypot(h.vx, h.vy);
      if (sp > 6 || Math.abs(Math.hypot(h.x - W / 2, h.y - H / 2) - r) > 70) {
        this.out.add(h.i);
        this.fly.push({ i: h.i, x: h.x, y: h.y, vx: idle ? 0 : h.vx, vy: idle ? 0 : h.vy, a: 0 });
        tick(800, .15);
      }
    }
    if (this.wind) {
      this.wind = false;
      if (this.ch > .1) { this.v = .15 + this.ch * .75; this.spun = true; tick(120, .4, .2); }
      this.ch = 0;
    }
  },

  draw() {
    const q = TAU / 12;
    if (this.wind) {
      const was = Math.floor(this.ch * 20);
      this.ch = Math.min(1, this.ch + .007);
      this.a -= .01 + this.ch * .03 * (this.ch < 1);
      if (Math.floor(this.ch * 20) !== was) tick(200 + this.ch * 700, .04, .1);
    }
    if (!this.held) {
      if (this.goal !== null) this.a += (this.goal - this.a) * .15;
      else {
        this.a += this.v;
        this.v *= .985;
        if (this.spun && Math.abs(this.v) < .015) {
          this.spun = false;
          this.v = 0;
          const k0 = Math.round((-TAU / 4 - this.a) / q);
          for (let m = 0; m < 12; m++) {
            const k = k0 + (m % 2 ? (m + 1) / 2 : -m / 2), w = ((k % 12) + 12) % 12;
            if (!this.out.has(w)) {
              this.goal = -TAU / 4 - k * q;
              this.win = w;
              this.t = 0;
              break;
            }
          }
          [0, 110, 220].forEach((ms, i) => setTimeout(() => tick(520 + i * 140, .2, .1), ms));
        }
      }
    }
    const st = Math.floor(this.a / q);
    if (st !== this.step) { this.step = st; tick(500, .02, .04); }
    const r = Math.min(W, H) * .36;
    pen(ink, 4);
    g.beginPath();
    for (let a = 0; a < 40; a += .3) {
      const k = a * r / 70;
      g.lineTo(W / 2 + Math.cos(a + this.a) * k, H / 2 + Math.sin(a + this.a) * k);
    }
    g.stroke();
    if (this.wind) {
      const sh = this.ch * 5;
      pen(C[0], 8);
      g.beginPath();
      g.arc(W / 2, H / 2, r * .55, -TAU / 4, -TAU / 4 + TAU * this.ch + .01);
      g.stroke();
      g.fillStyle = C[2];
      g.beginPath();
      g.arc(W / 2 + R(-sh, sh), H / 2 + R(-sh, sh), 16 + this.ch * 16, 0, TAU);
      g.fill();
      pen(ink);
      g.stroke();
    }
    if (this.out.size === 12 && !this.fly.length && !this.grab) this.out.clear();
    for (let i = 0; i < 12; i++) {
      if (this.out.has(i) || this.grab && this.grab.i === i || i === this.win && this.t < 150) continue;
      const a = this.a + i * q, k = 1 + Math.min(Math.abs(this.v), .5) * .5;
      doodle(i + 40, W / 2 + Math.cos(a) * r * k, H / 2 + Math.sin(a) * r * k, 18);
    }
    g.fillStyle = ink;
    g.beginPath();
    const ty = H / 2 - r - 48;
    g.moveTo(W / 2 - 12, ty);
    g.lineTo(W / 2 + 12, ty);
    g.lineTo(W / 2, ty + 18);
    g.fill();
    if (this.win !== null && this.t < 150) {
      const t = ++this.t;
      let e = Math.min(1, t / 30);
      e = 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
      if (t > 120) e = (150 - t) / 30;
      pen(C[2], 6);
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14 + t * .02, m = r * .55 * e, n = r * (.75 + (i % 2) * .15) * e;
        line([[W / 2 + Math.cos(a) * m, H / 2 + Math.sin(a) * m], [W / 2 + Math.cos(a) * n, H / 2 + Math.sin(a) * n]]);
      }
      g.save();
      g.translate(W / 2, H / 2 - r * (1 - e));
      g.rotate(Math.sin(t * .25) * .2);
      doodle(this.win + 40, 0, 0, 18 + (r * .42 - 18) * e, { mouth: t % 40 < 20 ? 1 : 0, legs: 1 + t / 60 });
      g.restore();
    }
    if (this.grab) doodle(this.grab.i + 40, this.grab.x, this.grab.y, 26, { mouth: 1, legs: 1 + performance.now() / 150 % 20 });
    this.fly = this.fly.filter(f => {
      f.vy += .6; f.x += f.vx; f.y += f.vy; f.a += f.vx * .03;
      if (f.x < 20 && f.vx < 0 || f.x > W - 20 && f.vx > 0) f.vx *= -.8;
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.a);
      doodle(f.i + 40, 0, 0, 22, { mouth: 1, legs: 2 });
      g.restore();
      return f.y < H + 60;
    });
    this.trail = this.trail.filter(t => (t[2] -= .03) > 0);
    this.trail.forEach(t => {
      g.globalAlpha = t[2];
      g.fillStyle = C[0];
      g.beginPath();
      g.arc(t[0], t[1], 10 * t[2], 0, TAU);
      g.fill();
    });
    g.globalAlpha = 1;
  }
};
