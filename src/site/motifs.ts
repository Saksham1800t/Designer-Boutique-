/** Rajasthani motifs as inline SVG strings (static, generated here; never user input). */
const TAU = Math.PI * 2;
const r2 = (n: number) => Math.round(n * 100) / 100;
const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

function petal(r0: number, r1: number, w: number) {
  const a = r0 + (r1 - r0) * 0.25, b = r0 + (r1 - r0) * 0.8;
  return `M0 ${-r0}C${w * 1.3} ${-a} ${w * 0.7} ${-b} 0 ${-r1}C${-w * 0.7} ${-b} ${-w * 1.3} ${-a} 0 ${-r0}Z`;
}

/** Rangoli-style mandala. Each ring turns at its own speed (class .mr, duration set inline). */
export function mandala(cols: string[], core = '#fff'): string {
  const rings = [
    { n: 8, r0: 6, r1: 32, w: 9, i: 0, d: 60 },
    { n: 16, r0: 30, r1: 56, w: 6.5, i: 1, d: -80, off: 0.5 },
    { n: 24, r0: 52, r1: 78, w: 5.6, i: 2, d: 100 },
    { n: 36, r0: 76, r1: 94, w: 3.6, i: 3, d: -140, off: 0.5 },
  ];
  let g = '';
  for (const rg of rings) {
    let s = '';
    for (let j = 0; j < rg.n; j++) s += `<path transform="rotate(${r2(((j + (rg.off || 0)) / rg.n) * 360)})" d="${petal(rg.r0, rg.r1, rg.w)}" fill="${cols[rg.i % cols.length]}"/>`;
    g += `<g class="mr" style="animation-duration:${Math.abs(rg.d)}s;animation-direction:${rg.d < 0 ? 'reverse' : 'normal'}">${s}</g>`;
  }
  g += `<circle r="5" fill="${cols[cols.length - 1]}"/><circle r="2" fill="${core}"/>`;
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">${g}</svg>`;
}

/** Palace skyline silhouette: chhatri domes, stepped towers and battlemented walls. */
export function skyline(w: number, h: number, seed: number, fill: string): string {
  const R = rnd(seed);
  let x = 0, d = `M0 ${h} L0 ${h - h * 0.28}`;
  const base = h;
  while (x < w) {
    const t = R(), uw = 50 + R() * 90, yb = base - h * (0.28 + R() * 0.12);
    if (t < 0.42) {
      const dome = uw * (0.5 + R() * 0.25), ph = h * (0.1 + R() * 0.08), top2 = yb - ph;
      d += ` L${r2(x)} ${r2(yb)} L${r2(x)} ${r2(top2)} L${r2(x + uw * 0.1)} ${r2(top2)} A${r2(uw * 0.4)} ${r2(dome * 0.9)} 0 0 1 ${r2(x + uw * 0.9)} ${r2(top2)} L${r2(x + uw)} ${r2(top2)} L${r2(x + uw)} ${r2(yb)}`;
    } else if (t < 0.72) {
      const y1 = yb - h * (0.25 + R() * 0.4);
      d += ` L${r2(x)} ${r2(yb)} L${r2(x)} ${r2(y1 + 14)} L${r2(x + uw * 0.15)} ${r2(y1 + 14)} L${r2(x + uw * 0.15)} ${r2(y1 + 6)} L${r2(x + uw * 0.3)} ${r2(y1 + 6)} L${r2(x + uw * 0.5)} ${r2(y1 - 16)} L${r2(x + uw * 0.7)} ${r2(y1 + 6)} L${r2(x + uw * 0.85)} ${r2(y1 + 6)} L${r2(x + uw * 0.85)} ${r2(y1 + 14)} L${r2(x + uw)} ${r2(y1 + 14)} L${r2(x + uw)} ${r2(yb)}`;
    } else {
      let bx = x;
      d += ` L${r2(x)} ${r2(yb)}`;
      while (bx < x + uw) { d += ` L${r2(bx)} ${r2(yb - 12)} L${r2(bx + 6)} ${r2(yb - 12)} L${r2(bx + 6)} ${r2(yb)} L${r2(bx + 12)} ${r2(yb)}`; bx += 12; }
      d += ` L${r2(x + uw)} ${r2(yb)}`;
    }
    x += uw;
  }
  d += ` L${w} ${h}Z`;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}" fill="${fill}"/></svg>`;
}

/** Brass lamp with a flickering flame (.flame is animated in CSS). */
export function diya(body: string, flame: string): string {
  return `<svg viewBox="0 0 80 70" aria-hidden="true" focusable="false"><path d="M8 34 Q40 70 72 34 Q40 44 8 34Z" fill="${body}"/><path d="M14 36 Q40 52 66 36" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/><g class="flame"><path d="M40 4 C52 18 50 32 40 34 C30 32 28 18 40 4Z" fill="${flame}"/><path d="M40 16 C45 22 44 30 40 31 C36 30 35 22 40 16Z" fill="#fff6d0"/></g></svg>`;
}

/** Ogee (jharokha) arch in 0..1 box units, for clip-path. */
export const ARCH_OGEE = 'M0 1 V.45 C0 .28 .12 .18 .3 .1 C.4 .06 .46 .03 .5 0 C.54 .03 .6 .06 .7 .1 C.88 .18 1 .28 1 .45 V1Z';
void TAU;
