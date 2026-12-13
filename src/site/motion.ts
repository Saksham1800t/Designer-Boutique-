/**
 * Small motion engine for the storefront (no dependencies).
 *  - [data-px]/[data-pxx]/[data-rot]/[data-sc]  scroll parallax (positive = slower than the page, negative = faster)
 *  - [data-sp] / [data-sp="pin"]                writes --sp (0..1) scroll progress for CSS to use in calc()
 *  - [data-scene="deg"]                          3D scene that leans toward the cursor (springs), idle sway otherwise
 *  - [data-tilt="deg"]                           per-element 3D tilt with a moving glare (event delegation)
 *  - [data-mag]                                  magnetic buttons
 * Everything is skipped when the visitor prefers reduced motion.
 */
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

class Spring {
  x: number; v = 0; t: number;
  constructor(public k = 170, public c = 24, x = 0) { this.x = x; this.t = x; }
  step(dt: number) {
    if (!(dt > 0)) return this.x; // a zero or negative step must never reach the loop below
    let n = Math.min(12, Math.ceil(dt * 120));
    const h = dt / n;
    while (n-- > 0) { this.v += (-this.k * (this.x - this.t) - this.c * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
  get live() { return Math.abs(this.x - this.t) > 0.002 || Math.abs(this.v) > 0.002; }
}

/** Build a CSS linear() easing from a real spring so transitions can overshoot like one. */
function springLinear(damping: number, stiffness: number, steps = 36) {
  let x = 0, v = 0;
  const pts: number[] = [], N = 240, dt = 1 / 120;
  for (let i = 0; i <= N; i++) { pts.push(x); v += (-stiffness * (x - 1) - damping * v) * dt; x += v * dt; }
  const out: number[] = [];
  for (let i = 0; i <= steps; i++) out.push(Math.round(pts[Math.round((i / steps) * N)] * 1000) / 1000);
  out[steps] = 1;
  return 'linear(' + out.join(',') + ')';
}

const docTop = (el: HTMLElement) => { let y = 0; let e: HTMLElement | null = el; while (e) { y += e.offsetTop; e = e.offsetParent as HTMLElement | null; } return y; };

export function mountMotion(scope: HTMLElement): () => void {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  try {
    if (CSS.supports('animation-timing-function', 'linear(0,1)')) {
      root.style.setProperty('--spring', springLinear(11, 140));
      root.style.setProperty('--spring-soft', springLinear(18, 120));
    }
  } catch { /* older browsers keep the cubic-bezier fallback */ }

  const cleanups: (() => void)[] = [];
  type PX = { el: HTMLElement; top: number; h: number; fy: number; fx: number; fr: number; fs: number; last: string };
  type SP = { el: HTMLElement; top: number; h: number; pin: boolean; last: number };
  let px: PX[] = [], sps: SP[] = [], vh = window.innerHeight;
  const layout = () => {
    vh = window.innerHeight;
    px = Array.from(scope.querySelectorAll<HTMLElement>('[data-px],[data-pxx],[data-rot],[data-sc]')).map((el) => ({
      el, top: docTop(el), h: el.offsetHeight, fy: +(el.dataset.px || 0), fx: +(el.dataset.pxx || 0), fr: +(el.dataset.rot || 0), fs: +(el.dataset.sc || 0), last: '',
    }));
    sps = Array.from(scope.querySelectorAll<HTMLElement>('[data-sp]')).map((el) => ({ el, top: docTop(el), h: el.offsetHeight, pin: el.dataset.sp === 'pin', last: -1 }));
    force = true;
  };
  let force = true;
  layout();
  const ro = 'ResizeObserver' in window ? new ResizeObserver(layout) : null;
  ro?.observe(scope);
  window.addEventListener('resize', layout); cleanups.push(() => window.removeEventListener('resize', layout));
  document.fonts?.ready.then(layout);
  const lt = window.setTimeout(layout, 700);

  // pointer
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, t: -1e9, fine: false };
  const onMove = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); ptr.fine = e.pointerType !== 'touch'; };
  window.addEventListener('pointermove', onMove); cleanups.push(() => window.removeEventListener('pointermove', onMove));

  // 3D scenes
  const scenes = Array.from(scope.querySelectorAll<HTMLElement>('[data-scene]')).map((el) => ({ el, max: +(el.dataset.scene || 8), sx: new Spring(90, 16), sy: new Spring(90, 16), ph: Math.random() * 6 }));

  // delegated tilt + magnetic
  const tilts = new Map<HTMLElement, { sx: Spring; sy: Spring; gx: Spring; gy: Spring; max: number }>();
  const mags = new Map<HTMLElement, { x: Spring; y: Spring }>();
  const getTilt = (el: HTMLElement) => { let t = tilts.get(el); if (!t) { t = { sx: new Spring(220, 20), sy: new Spring(220, 20), gx: new Spring(200, 26, 50), gy: new Spring(200, 26, 30), max: +(el.dataset.tilt || 8) }; tilts.set(el, t); } return t; };
  const getMag = (el: HTMLElement) => { let m = mags.get(el); if (!m) { m = { x: new Spring(260, 18), y: new Spring(260, 18) }; mags.set(el, m); } return m; };
  const pm = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || mq.matches) return;
    const te = (e.target as HTMLElement).closest?.('[data-tilt]') as HTMLElement | null;
    if (te) { const r = te.getBoundingClientRect(), t = getTilt(te); const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5; t.sx.t = -ny * 2 * t.max; t.sy.t = nx * 2 * t.max; t.gx.t = (nx + 0.5) * 100; t.gy.t = (ny + 0.5) * 100; }
    const me = (e.target as HTMLElement).closest?.('[data-mag]') as HTMLElement | null;
    if (me) { const r = me.getBoundingClientRect(), m = getMag(me); m.x.t = (e.clientX - (r.left + r.width / 2)) * 0.28; m.y.t = (e.clientY - (r.top + r.height / 2)) * 0.34; }
  };
  const po = (e: PointerEvent) => {
    const from = e.target as HTMLElement;
    const te = from.closest?.('[data-tilt]') as HTMLElement | null;
    if (te && !te.contains(e.relatedTarget as Node | null)) { const t = getTilt(te); t.sx.t = 0; t.sy.t = 0; t.gx.t = 50; t.gy.t = 30; }
    const me = from.closest?.('[data-mag]') as HTMLElement | null;
    if (me && !me.contains(e.relatedTarget as Node | null)) { const m = getMag(me); m.x.t = 0; m.y.t = 0; }
  };
  scope.addEventListener('pointermove', pm); scope.addEventListener('pointerout', po);
  cleanups.push(() => { scope.removeEventListener('pointermove', pm); scope.removeEventListener('pointerout', po); });

  let raf = 0, last = performance.now(), lastScroll = -1, alive = true;
  const frame = (now: number) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (mq.matches) return;
    const sy = window.scrollY;
    if (sy !== lastScroll || force) {
      lastScroll = sy; force = false;
      const mid = sy + vh / 2;
      for (const p of px) {
        const delta = mid - (p.top + p.h / 2);
        if (Math.abs(delta) > vh * 1.8 + p.h) continue;
        const t = `translate3d(${(delta * p.fx).toFixed(1)}px,${(delta * p.fy).toFixed(1)}px,0)` + (p.fr ? ` rotate(${((delta / vh) * p.fr).toFixed(2)}deg)` : '') + (p.fs ? ` scale(${(1 + (delta / vh) * p.fs).toFixed(3)})` : '');
        if (t !== p.last) { p.el.style.transform = t; p.last = t; }
      }
      for (const s of sps) {
        let v = s.pin ? (sy - s.top) / Math.max(1, s.h - vh) : (sy + vh - s.top) / (vh + s.h);
        v = Math.round(clamp(v, 0, 1) * 1000) / 1000;
        if (v !== s.last) { s.el.style.setProperty('--sp', String(v)); s.last = v; }
      }
    }
    const idle = now - ptr.t > 2200 || !ptr.fine;
    for (const sc of scenes) {
      const r = sc.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      if (idle) { const t = now / 1000 + sc.ph; sc.sy.t = Math.sin(t * 0.55) * sc.max * 0.55; sc.sx.t = Math.cos(t * 0.42) * sc.max * 0.3; }
      else { sc.sy.t = clamp((ptr.x - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1) * sc.max; sc.sx.t = -clamp((ptr.y - (r.top + r.height / 2)) / (innerHeight / 2), -1, 1) * sc.max * 0.7; }
      sc.el.style.setProperty('--ry', sc.sy.step(dt).toFixed(2) + 'deg');
      sc.el.style.setProperty('--rx', sc.sx.step(dt).toFixed(2) + 'deg');
      sc.el.style.setProperty('--nx', (sc.sy.x / sc.max).toFixed(3));
    }
    tilts.forEach((t, el) => {
      if (!t.sx.live && !t.sy.live && !t.gx.live && !t.gy.live) { if (!el.matches(':hover')) { el.style.removeProperty('--tx'); el.style.removeProperty('--ty'); tilts.delete(el); } return; }
      el.style.setProperty('--tx', t.sx.step(dt).toFixed(2) + 'deg'); el.style.setProperty('--ty', t.sy.step(dt).toFixed(2) + 'deg');
      el.style.setProperty('--gx', t.gx.step(dt).toFixed(1) + '%'); el.style.setProperty('--gy', t.gy.step(dt).toFixed(1) + '%');
    });
    mags.forEach((m, el) => {
      if (!m.x.live && !m.y.live) { if (!el.matches(':hover')) { el.style.transform = ''; mags.delete(el); } return; }
      el.style.transform = `translate3d(${m.x.step(dt).toFixed(1)}px,${m.y.step(dt).toFixed(1)}px,0)`;
    });
  };
  raf = requestAnimationFrame(frame);

  return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(lt); ro?.disconnect(); cleanups.forEach((f) => f()); };
}
