/* Cacharreo — arranque: pestañas, punteros, portada y bucle */

const M = [['subir', sc], ['pasar', pg], ['girar', sp], ['rasgar', st], ['clic', cl], ['mandos', pm]];
const ICON = [
  '<path d="M4 17L9 7l5 10 6-11"/>',
  '<path d="M12 3l8 9-8 9-8-9z"/>',
  '<path d="M12 12c2 0 2 3 0 3-4 0-4-7 1-7 7 0 6 11-2 11-9 0-10-15 1-15"/>',
  '<path d="M3 8q4-5 9 0t9 0M3 16q4-5 9 0t9 0"/>',
  '<circle cx="7" cy="8" r="3"/><circle cx="17" cy="10" r="2"/><circle cx="11" cy="17" r="4"/>',
  '<path d="M12 3v18M4 7l16 10M20 7L4 17"/>'
];

M.forEach(([name], i) => {
  const b = document.createElement('button');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[i] + '</svg>';
  b.setAttribute('aria-label', 'Pestaña ' + (i + 1));
  b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => {
    mode = i;
    finger = null;
    pg.held = sp.held = false;
    pm.c = null;
    sp.out.clear();
    sp.fly = [];
    sp.grab = null;
    sp.wind = false;
    [...grab.keys()].forEach(k => cl.up(k));
    [...nav.children].forEach((c, j) => j < M.length && c.setAttribute('aria-pressed', j === i));
    tick();
  };
  nav.append(b);
});

const sb = document.createElement('button');
sb.id = 's';
sb.textContent = '♪';
sb.setAttribute('aria-label', 'Sonido');
sb.setAttribute('aria-pressed', true);
sb.onclick = () => { sound = !sound; sb.setAttribute('aria-pressed', sound); };
nav.append(sb);

let finger = null;
const pos = e => {
  const r = cv.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
};

cv.onpointerdown = e => {
  if (intro) { intro = false; nav.style.visibility = ''; tick(500, .15); return; }
  const p = pos(e), m = M[mode][1];
  if (m === cl) {
    cv.setPointerCapture(e.pointerId);
    m.down(e.pointerId, p);
    return;
  }
  if (finger) return;
  finger = { id: e.pointerId, ...p };
  cv.setPointerCapture(e.pointerId);
  m.down && m.down(p);
};

cv.onpointermove = e => {
  if (M[mode][1] === cl) { cl.move(e.pointerId, pos(e)); return; }
  if (!finger || e.pointerId !== finger.id) return;
  const p = pos(e);
  p.dx = p.x - finger.x;
  p.dy = p.y - finger.y;
  finger = { id: finger.id, x: p.x, y: p.y };
  const m = M[mode][1];
  m.move && m.move(p);
};

cv.onpointerup = cv.onpointercancel = e => {
  cl.up(e.pointerId);
  buzz(15);   // gesto directo: garantiza la vibración de respuesta en Android
  if (!finger || e.pointerId !== finger.id) return;
  finger = null;
  const m = M[mode][1];
  m.up && m.up();
};

/* portada */
let intro = true;
nav.style.visibility = 'hidden';

function splash() {
  const t = performance.now() / 1000, u = Math.min(W, H);
  [[.2, .14, .1, 3], [.76, .11, .08, 11], [.84, .33, .11, 21], [.15, .37, .07, 8], [.22, .72, .12, 14], [.52, .8, .08, 5], [.8, .7, .1, 30]].forEach(([x, y, r, n], i) =>
    doodle(n, x * W, y * H + Math.sin(t * 1.6 + i * 1.7) * 7, r * u, {
      eye: (t + i * .9) % 3.7 < .13 ? 1 : 0,
      legs: (t + i) % 4 < .8 ? 1 + t * .3 : 0
    }));
  [[.5, .2], [.12, .56], [.89, .52], [.42, .66], [.68, .9]].forEach(([x, y], i) => {
    pen(C[i % 4], 3);
    g.save();
    g.translate(x * W, y * H);
    g.rotate(Math.sin(t * .8 + i) * .5);
    g.beginPath();
    for (let a = 0; a < 28; a++) g.lineTo(Math.cos(a * .7) * a * (i % 2 ? 1 : .6), Math.sin(a * (i % 3 ? .7 : 1.4)) * a * .6);
    g.stroke();
    g.restore();
  });
  g.textAlign = 'center';
  g.fillStyle = ink;
  g.save();
  g.translate(W / 2, H * .48);
  g.rotate(-.05);
  g.font = Math.min(84, W * .19) + "px 'Gochi Hand',cursive";
  g.fillText('Cacharreo', 0, 0);
  g.restore();
  g.font = "22px 'Gochi Hand',cursive";
  g.fillText('toca para trastear', W / 2, H * .56);
}

cv.oncontextmenu = e => e.preventDefault();

function loop() {
  colors();
  g.clearRect(0, 0, W, H);
  if (intro) splash();
  else M[mode][1].draw(finger);
  requestAnimationFrame(loop);
}

addEventListener('resize', size);
size();
loop();

/* service worker: hace la app instalable y utilizable sin conexión */
if ('serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
