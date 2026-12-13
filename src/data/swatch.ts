// Procedurally drawn textile swatches used as sample product photos.
// Pure SVG, no external files, always on-brand.

const PALETTES: string[][] = [
  ['#8E2B26', '#E4A11B', '#F4ECDD', '#4A1512'], // madder + turmeric
  ['#222F63', '#F4ECDD', '#E4A11B', '#121A3D'], // indigo
  ['#2F5D50', '#F4ECDD', '#E4A11B', '#17302A'], // bottle green
  ['#C9577A', '#F4ECDD', '#8E2B26', '#5A1B30'], // rani pink
  ['#E4A11B', '#8E2B26', '#F4ECDD', '#6B4A08'], // marigold
  ['#3B2A22', '#E4A11B', '#F4ECDD', '#1F1712'], // kohl
  ['#6C7AA8', '#F4ECDD', '#222F63', '#2D3558'], // dusk blue
  ['#B4532A', '#F4ECDD', '#2F5D50', '#5E270F'], // terracotta
];

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function swatchSvg(seed: string): string {
  const h = hash(seed);
  const r = rng(h);
  const pal = PALETTES[h % PALETTES.length];
  const [bg, a, b, dark] = pal;
  const kind = Math.floor(r() * 4);
  const W = 600, H = 800;
  let body = '';

  if (kind === 0) {
    // bandhani: dotted grid
    const step = 44;
    for (let y = 30; y < H + step; y += step) {
      for (let x = ((y / step) % 2) * (step / 2); x < W + step; x += step) {
        const rad = 5 + r() * 3;
        body += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${a}"/>`;
        body += `<circle cx="${x}" cy="${y}" r="${rad / 2.6}" fill="${b}"/>`;
      }
    }
  } else if (kind === 1) {
    // ikat stripes with feathered edges
    let x = -20;
    while (x < W) {
      const w = 26 + r() * 70;
      const col = [a, b, dark][Math.floor(r() * 3)];
      body += `<rect x="${x}" y="0" width="${w}" height="${H}" fill="${col}" opacity="${0.55 + r() * 0.4}"/>`;
      for (let y = 0; y < H; y += 14) {
        const j = (r() - 0.5) * 12;
        body += `<rect x="${x + w - 3 + j}" y="${y}" width="9" height="7" fill="${bg}" opacity=".8"/>`;
      }
      x += w + 6;
    }
  } else if (kind === 2) {
    // block print: scattered buti flowers
    for (let i = 0; i < 28; i++) {
      const cx = r() * W, cy = r() * H, s = 16 + r() * 26;
      const col = i % 3 === 0 ? b : a;
      let petals = '';
      for (let p = 0; p < 6; p++) {
        petals += `<ellipse cx="0" cy="${-s * 0.62}" rx="${s * 0.28}" ry="${s * 0.5}" fill="${col}" transform="rotate(${p * 60})"/>`;
      }
      body += `<g transform="translate(${cx} ${cy}) rotate(${r() * 60})">${petals}<circle r="${s * 0.2}" fill="${dark}"/></g>`;
    }
  } else {
    // mandala/diamond lattice
    for (let y = -40; y < H + 80; y += 90) {
      for (let x = -40; x < W + 80; x += 90) {
        body += `<path d="M${x} ${y - 38}L${x + 38} ${y}L${x} ${y + 38}L${x - 38} ${y}Z" fill="none" stroke="${a}" stroke-width="3"/>`;
        body += `<path d="M${x} ${y - 20}L${x + 20} ${y}L${x} ${y + 20}L${x - 20} ${y}Z" fill="${b}" opacity=".85"/>`;
        body += `<circle cx="${x + 45}" cy="${y + 45}" r="5" fill="${dark}"/>`;
      }
    }
  }

  // border band top & bottom (like a saree pallu)
  const border = `<rect y="0" width="${W}" height="38" fill="${dark}"/><rect y="38" width="${W}" height="6" fill="${a}"/><rect y="${H - 38}" width="${W}" height="38" fill="${dark}"/><rect y="${H - 44}" width="${W}" height="6" fill="${a}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${body}${border}</svg>`;
}

const cache = new Map<string, string>();
export function swatchUrl(seed: string): string {
  let u = cache.get(seed);
  if (!u) {
    u = 'data:image/svg+xml;utf8,' + encodeURIComponent(swatchSvg(seed));
    cache.set(seed, u);
  }
  return u;
}

/** Turn any stored image reference into something an <img> can load. */
export function resolveSrc(src: string): string {
  if (src.startsWith('swatch:')) return swatchUrl(src.slice(7));
  return src;
}
