/* Cacharreo — núcleo compartido
   Canvas, colores, sonido/vibración, dibujo y los doodles con vida. */

const cv = document.querySelector('canvas');
const g = cv.getContext('2d');
const nav = document.querySelector('nav');

let W, H, ink, bg, C, mode = 0, sound = true, ac, lastTick = 0;
const R = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

/* lee los colores del tema (claro/oscuro) desde las variables CSS */
function colors() {
  const s = getComputedStyle(document.documentElement);
  const v = n => s.getPropertyValue(n).trim();
  ink = v('--ink');
  bg = v('--bg');
  C = ['--a', '--b', '--c', '--d'].map(v);
}

function size() {
  const d = devicePixelRatio || 1;
  W = cv.clientWidth;
  H = cv.clientHeight;
  cv.width = W * d;
  cv.height = H * d;
  g.setTransform(d, 0, 0, d, 0, 0);
  colors();
  strings();
}

/* vibración: la API solo existe en navegadores Chromium de Android, requiere
   haber tocado la pantalla y muchos motores ignoran pulsos demasiado cortos
   (6 ms no se nota en bastantes móviles), así que usamos ~18 ms. */
function buzz(ms = 18) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch (_) { /* sin vibración */ }
}

/* sonido + vibración (con límite de frecuencia) */
function tick(f = 300, len = .04, vol = .06) {
  const n = performance.now();
  if (n - lastTick < 25) return;
  lastTick = n;
  buzz(18);
  if (!sound) return;
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  ac.resume();
  const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime;
  o.type = 'triangle';
  o.frequency.value = f;
  a.gain.setValueAtTime(vol, t);
  a.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(a).connect(ac.destination);
  o.start(t);
  o.stop(t + len);
}

const pen = (c, w = 3) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
};

function line(p) {
  g.beginPath();
  p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.stroke();
}

/* garabatos inventados, siempre iguales para un mismo número */
function doodle(n, x, y, r, f = {}) {
  let s = (n * 2654435761 >>> 0) || 1;
  const q = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const col = C[((n & 3) + (f.col || 0)) % 4], legs = 2 + (q() * 4 | 0), lob = 3 + (q() * 5 | 0), amp = q() * .3;
  g.save();
  g.translate(x, y);
  g.rotate(q() * .5 - .25);
  g.beginPath();
  for (let a = 0; a <= TAU + .1; a += .15) {
    const k = r * (1 + amp * Math.sin(a * lob));
    g.lineTo(Math.cos(a) * k, Math.sin(a) * k * .85);
  }
  g.fillStyle = col;
  g.fill();
  pen(ink);
  g.stroke();
  const eyes = 1 + (q() * 3 | 0);
  for (let i = 0; i < eyes; i++) {
    const ex = (i - (eyes - 1) / 2) * r * .45;
    g.beginPath();
    g.arc(ex, -r * .15, r * .17, 0, TAU);
    g.fillStyle = '#fff';
    g.fill();
    g.stroke();
    const px = q() * 4 - 2;
    if (f.eye > 0) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(ex, -r * .15, r * .19, 0, TAU);
      g.fill();
      line([[ex - r * .16, -r * .15], [ex, -r * .08], [ex + r * .16, -r * .15]]);
    } else {
      g.beginPath();
      g.arc(ex + px, -r * .13, r * .06, 0, TAU);
      g.fillStyle = '#000';
      g.fill();
    }
  }
  const m0 = q() < .7 ? 0 : Math.PI, m1 = q() < .7 ? Math.PI : TAU;
  g.beginPath();
  if (f.mouth > 0) {
    g.ellipse(0, r * .3, r * .22, r * .28, 0, 0, TAU);
    g.fillStyle = '#000';
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(0, r * .43, r * .13, r * .1, 0, 0, TAU);
    g.fillStyle = '#ff8fa3';
    g.fill();
  } else {
    g.arc(0, r * .2, r * .25, m0, m1);
    g.stroke();
  }
  for (let i = 0; i < legs; i++) {
    const lx = (i / (legs - 1) - .5) * r;
    const w = f.legs > 0 ? Math.sin(f.legs * 30 + i * 2) * r * .25 : 0;
    line([[lx, r * .75], [lx + q() * 14 - 7 + w, r * 1.35], [lx + q() * 20 - 10 + w * 1.5, r * 1.4]]);
  }
  g.restore();
}

/* parpadeo, respiración y bostezos */
function vida(n, f = {}) {
  const T = performance.now() / 1000 + (Math.abs(n) % 97) * .61, br = Math.sin(T * 1.9) * .025, yawn = T % 13 < .8;
  g.scale(1 - br * .6, 1 + br);
  g.rotate(Math.sin(T * .9) * .035);
  return {
    ...f,
    eye: f.eye > 0 || yawn || T % 4.1 < .13 ? 1 : 0,
    mouth: f.mouth > 0 || yawn ? 1 : 0,
    legs: f.legs > 0 ? f.legs : T % 7 < .9 ? 1 + T * .3 : 0
  };
}
