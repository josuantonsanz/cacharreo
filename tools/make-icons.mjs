// Genera icons/icon.svg y icons/favicon.svg replicando el doodle de la app:
// sobre el fondo grisáceo de la portada, un muñeco verde delante y otros dos
// asomando por detrás.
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
    return { legs, lob, amp, rot, eyes, pupils, m0, m1, legPts };
  };
  let d = build(n);
  for (let k = 0; k < 60 && d.eyes !== eyesWant; k++) d = build(++n);
  return { n, ...d };
}

function svgFor(n, { r = 100, stroke = 11, color = '#12a67c' } = {}) {
  const d = makeDoodle(n);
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

  const cx = 0, cy = r * .2, rr = r * .25;
  const x0 = cx + Math.cos(d.m0) * rr, y0 = cy + Math.sin(d.m0) * rr;
  const x1 = cx + Math.cos(d.m1) * rr, y1 = cy + Math.sin(d.m1) * rr;
  const sweep = d.m1 > d.m0 ? 1 : 0;
  const mouth = `<path d="M${f2(x0)} ${f2(y0)} A${f2(rr)} ${f2(rr)} 0 0 ${sweep} ${f2(x1)} ${f2(y1)}" fill="none" stroke="${ink}" stroke-width="${f2(stroke * .95)}" stroke-linecap="round"/>`;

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

const BG = '#eef2f6';
const INK = '#1c2745';

// Escena: dos muñecos asomando detrás y el verde delante
function scene(unit) {
  return `
  <g transform="translate(170 180) rotate(-12) scale(${f2(.60 * unit)})">${svgFor(5011, { color: '#ff5d73', stroke: 10 })}</g>
  <g transform="translate(348 172) rotate(15) scale(${f2(.56 * unit)})">${svgFor(5008, { color: '#2f6bff', stroke: 10 })}</g>
  <g transform="translate(256 252) scale(${f2(1.22 * unit)})">${svgFor(5002, { color: '#12a67c', stroke: 8.5 })}</g>`;
}

// Icono 512: fondo liso grisáceo como la portada (válido como maskable)
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="Cacharreo">
  <rect width="512" height="512" fill="${BG}"/>
  ${scene(1)}
</svg>
`;

// Favicon 64: mismo motivo con borde redondeado y contorno para que se vea en pestañas claras
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Cacharreo">
  <rect x="1.5" y="1.5" width="61" height="61" rx="13" fill="${BG}" stroke="${INK}" stroke-width="3"/>
  <g transform="translate(32 32) scale(.125) translate(-256 -256)">
    ${scene(1)}
  </g>
</svg>
`;

writeFileSync('icons/icon.svg', icon);
writeFileSync('icons/favicon.svg', fav);
console.log('icons escritos');
