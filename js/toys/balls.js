/* 5 — clic, agarrar y lanzar */

let B = [];
const grab = new Map();

const cl = {
  down(id, p) {
    let b = [...B].reverse().find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r * 1.3 + 6);
    if (!b) {
      b = { x: p.x, y: p.y, vx: R(-2, 2), vy: -R(2, 5), r: R(20, 34), n: Math.random() * 1e4 | 0, s: .3, a: 0 };
      B.push(b);
      if (B.length > 30) B.shift();
      tick(250 + R(0, 200), .08);
    } else tick(600);
    b.held = true;
    grab.set(id, { b, p, ox: b.x - p.x, oy: b.y - p.y, vx: 0, vy: 0, moved: 0, at: performance.now(), born: b.s < .5 });
  },

  move(id, p) {
    const h = grab.get(id);
    if (!h) return;
    const dx = p.x - h.p.x, dy = p.y - h.p.y;
    h.vx = h.vx * .4 + dx * .6;
    h.vy = h.vy * .4 + dy * .6;
    h.moved += Math.hypot(dx, dy);
    h.p = p;
    h.at = performance.now();
  },

  up(id) {
    const h = grab.get(id);
    if (!h) return;
    grab.delete(id);
    const b = h.b;
    b.held = false;
    if (h.moved < 8) {
      if (!h.born) { b.vy = -R(12, 17); b.vx = R(-4, 4); }
      return;
    }
    if (performance.now() - h.at > 100) { b.vx = b.vy = 0; return; }
    const k = Math.min(1.3, 40 / (Math.hypot(h.vx, h.vy) || 1));
    b.vx = h.vx * k;
    b.vy = h.vy * k;
    tick(800, .1);
  },

  draw() {
    for (const h of grab.values()) {
      const b = h.b;
      b.vx = h.p.x + h.ox - b.x;
      b.vy = h.p.y + h.oy - b.y;
      b.x += b.vx;
      b.y += b.vy;
    }
    for (const b of B) {
      if (b.held) continue;
      b.vy += .6; b.vx *= .995; b.x += b.vx; b.y += b.vy;
    }
    for (let it = 0; it < 3; it++) for (let i = 0; i < B.length; i++) {
      const b = B[i];
      for (let j = i + 1; j < B.length; j++) {
        const o = B[j], dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1, l = b.r + o.r - d;
        if (l <= 0) continue;
        const nx = dx / d, ny = dy / d,
          wb = b.held ? 0 : o.held ? 1 : o.r * o.r / (b.r * b.r + o.r * o.r),
          wo = o.held ? 0 : 1 - wb;
        b.x -= nx * l * wb; b.y -= ny * l * wb;
        o.x += nx * l * wo; o.y += ny * l * wo;
        const v = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny;
        if (v < 0) {
          const J = v * 1.4;
          b.vx += nx * J * wb; b.vy += ny * J * wb;
          o.vx -= nx * J * wo; o.vy -= ny * J * wo;
        }
      }
      if (b.held) continue;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .7; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .7; }
      const fl = H - b.r * 1.4;
      if (b.y > fl) { b.y = fl; if (b.vy > 0) { b.vy = b.vy > 2 ? -b.vy * .55 : 0; b.vx *= .92; } }
    }
    for (const b of B) {
      b.s += (1 - b.s) * .15;
      b.a = Math.max(-3, Math.min(3, b.a + b.vx * .012)) * .93;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.a);
      doodle(b.n, 0, 0, b.r * b.s, vida(b.n, {
        mouth: b.held || b.vy < -8 ? 1 : 0,
        legs: b.held ? performance.now() / 400 % 6 + 1 : 0
      }));
      g.restore();
    }
    if (!B.length) {
      g.fillStyle = ink;
      g.textAlign = 'center';
      g.font = "24px 'Gochi Hand',cursive";
      g.fillText('toca, agarra y lanza', W / 2, H / 2);
    }
  }
};
