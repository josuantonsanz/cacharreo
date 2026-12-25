/* 4 — cuerdas con pasajeros */

let S = [];

function strings() {
  S = Array.from({ length: 7 }, (_, i) => ({
    y: H * (i + 1) / 7.7,
    o: 0, v: 0, x: W / 2, held: false,
    d: [.22, .5, .78].map((t, k) => ({ t, n: i * 3 + k + 300, f: null, s: 1 }))
  }));
}

const st = {
  move(p) {
    S.forEach((s, i) => {
      const d = p.y - s.y;
      if ((p.y - p.dy - s.y) * d < 0) s.held = true;
      if (s.held) {
        s.x = p.x;
        s.o = d;
        if (Math.abs(d) > 45) this.free(s, i);
      }
    });
  },

  free(s, i) {
    s.held = false;
    s.v = 0;
    tick(440 * Math.pow(2, -[12, 10, 8, 5, 3, 0, -2][i] / 12), .7, .12);
    const force = Math.min(Math.abs(s.o), 50);
    if (force < 8) return;
    for (const m of s.d) if (!m.f) {
      const x = W * m.t, near = 1 - Math.min(1, Math.abs(x - s.x) / W);
      m.f = { x, y: s.y - 16, vx: R(-4, 4), vy: -force * .25 * (.5 + near) - R(3, 7), a: 0, w: R(-.3, .3) };
    }
  },

  up() { S.forEach((s, i) => s.held && this.free(s, i)); },

  draw() {
    S.forEach((s, i) => {
      if (!s.held) {
        s.v = (s.v - s.o * .25) * .97;
        s.o += s.v;
      }
      pen(C[i % 4], 3 + i * .6);
      g.beginPath();
      g.moveTo(10, s.y);
      g.quadraticCurveTo(s.x, s.y + s.o * 2, W - 10, s.y);
      g.stroke();
      g.fillStyle = ink;
      [10, W - 10].forEach(x => {
        g.beginPath();
        g.arc(x, s.y, 6, 0, TAU);
        g.fill();
      });
    });
    S.forEach(s => s.d.forEach(m => {
      const f = m.f, t = m.t, u = 1 - t;
      if (f) {
        f.vy += .5; f.x += f.vx; f.y += f.vy; f.a += f.w;
        if (f.x < 12 || f.x > W - 12) f.vx *= -1;
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.a);
        doodle(m.n, 0, 0, 12, { mouth: 1, legs: f.y / 60 % 6 + 1 });
        g.restore();
        if (f.y > H + 40) { m.f = null; m.s = -R(.5, 2); }
      } else {
        m.s = Math.min(1, m.s + .025);
        if (m.s > 0) doodle(m.n, u * u * 10 + 2 * t * u * s.x + t * t * (W - 10), s.y + 4 * t * u * s.o - 16 * m.s, 12 * m.s);
      }
    }));
  }
};
