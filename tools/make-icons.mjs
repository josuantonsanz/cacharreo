// Genera icons/icon.svg y icons/favicon.svg replicando el doodle de la app.
// Uso: node tools/make-icons.mjs
import { writeFileSync } from 'node:fs';

const TAU = Math.PI * 2;
const f2 = n => Math.round(n * 100) / 100;

function makeDoodle(n, { eyesWant = 2 } = {}) {
  const build = nn => {
    let s = (nn * 2654435761 >>> 0) || 1;
    const q = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const legs = 2 + (q() * 4 | 0), lob = 3 + (q() * 5 | 0), amp = q() * .3;
    const rot = q() * .5 - .25;
    const eyes = 1 + (q() * 3 | 0);
    const pupils = [];
    for (let i = 0; i < eyes; i++) pupils.push(q() * 4 - 2);
    const m0 = q() < .7 ? 0 : Math.PI, m1 = q() < .7 ? Math.PI : TAU;
    const legPts = [];
    for (let i = 0; i < legs; i++) {
      const lx = (i / (legs - 1) - .5);
      legPts.push({ lx, a: q() * .14 - .07, b: q() * .2 - .1 });
    }
    return { s, q, legs, lob, amp, rot, eyes, pupils, m0, m1, legPts };
  };
  let d = build(n);
  for (let k = 0; k < 60 && d.eyes !== eyesWant; k++) d = build(++n);
  return { n, ...d };
}

function svgFor(n, { r = 100, stroke = 11, color = '#ff5d73' } = {}) {
  const d = makeDoodle(n);
  // blob (coordenadas locales con radio r=100)
  let blob = '';
  for (let a = 0; a <= TAU + .1; a += .15) {
    const k = r * (1 + d.amp * Math.sin(a * d.lob));
    blob += (blob ? 'L' : 'M') + f2(Math.cos(a) * k) + ' ' + f2(Math.sin(a) * k * .85);
  }
  blob += 'Z';

  const ink = '#1c2745';
  let eyes = '';
  for (let i = 0; i < d.eyes; i++) {
    const ex = (i - (d.eyes - 1) / 2) * r * .45, ey = -r * .15;
    const px = d.pupils[i];
    eyes += `<circle cx="${f2(ex)}" cy="${f2(ey)}" r="${f2(r * .19)}" fill="#fff" stroke="${ink}" stroke-width="${stroke * .9}"/>` +
            `<circle cx="${f2(ex + px * r * .03)}" cy="${f2(ey + r * .02)}" r="${f2(r * .07)}" fill="#000"/>`;
  }

  let mouth;
  if (d.mouthOpen) {
    mouth = `<ellipse cx="0" cy="${f2(r * .3)}" rx="${f2(r * .22)}" ry="${f2(r * .28)}" fill="#1c2745" stroke="${ink}" stroke-width="${f2(stroke * .9)}"/>`;
  } else {
    // arc(0, r*.2, r*.25, m0, m1)
    const cx = 0, cy = r * .2, rr = r * .25;
    const x0 = cx + Math.cos(d.m0) * rr, y0 = cy + Math.sin(d.m0) * rr;
    const x1 = cx + Math.cos(d.m1) * rr, y1 = cy + Math.sin(d.m1) * rr;
    const sweep = d.m1 > d.m0 ? 1 : 0;
    mouth = `<path d="M${f2(x0)} ${f2(y0)} A${f2(rr)} ${f2(rr)} 0 0 ${sweep} ${f2(x1)} ${f2(y1)}" fill="none" stroke="${ink}" stroke-width="${f2(stroke * .95)}" stroke-linecap="round"/>`;
  }

  let legs = '';
  for (const l of d.legPts) {
    const lx = l.lx * r;
    const p1 = [lx + l.a * r, r * 1.35];
    const p2 = [lx + l.b * r, r * 1.42];
    legs += `<path d="M${f2(lx)} ${f2(r * .75)} L${f2(p1[0])} ${f2(p1[1])} L${f2(p2[0])} ${f2(p2[1])}" fill="none" stroke="${ink}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  return `<g transform="rotate(${f2(d.rot * 180 / Math.PI)})">
    <path d="${blob}" fill="${color}" stroke="${ink}" stroke-width="${stroke}" stroke-linejoin="round"/>
    ${legs}
    ${eyes}
    ${mouth}
  </g>`;
}

// Icono 512: fondo azul, doodle amarillo grande (zona segura maskable)
const BG = '#2f6bff';
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="Cacharreo">
  <rect width="512" height="512" fill="${BG}"/>
  <g transform="translate(256 232) scale(1.28)">${svgFor(5002, { color: '#ffb400', stroke: 9 / 1.28 })}</g>
</svg>
`;

// Favicon: más simple y con menos detalle, legible a 16 px
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Cacharreo">
  <rect width="64" height="64" rx="14" fill="${BG}"/>
  <g transform="translate(32 29) scale(.215)">${svgFor(5002, { color: '#ffb400', stroke: 9 / .215 })}</g>
</svg>
`;

writeFileSync('icons/icon.svg', icon);
writeFileSync('icons/favicon.svg', fav);
console.log('icons escritos');
