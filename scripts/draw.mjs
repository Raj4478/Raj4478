// Shared drawing helpers: palette, outlined text, and a writer that saves a light and a dark file.
import fs from 'node:fs';

const fonts = JSON.parse(fs.readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

// peri, lilac, peach and mint are the four block colours. They always run in that order along a chain.
export const themes = {
  light: { ink: '#1b1c33', soft: '#5a5d78', panel: '#eef0f9', panel2: '#e4e9f4', edge: '#cfd4ea', grid: '#d9deef', peri: '#6673d0', lilac: '#9a74c9', peach: '#d58a63', mint: '#45a693', hi: '#ffffff', lo: '#1b1c33' },
  dark: { ink: '#eceefa', soft: '#a2a6c4', panel: '#161830', panel2: '#1b2036', edge: '#30345a', grid: '#22264a', peri: '#8b97e6', lilac: '#b598e0', peach: '#e3a580', mint: '#7accba', hi: '#ffffff', lo: '#0b0c1c' }
};
export const chain = ['peri', 'lilac', 'peach', 'mint'];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const n = v => String(Math.round(v * 10) / 10);

export function measure(string, size, face = 'text') {
  const font = fonts[face], chars = [...string];
  return chars.reduce((sum, c, i) => {
    if (!(c in font.advance)) throw new Error(`No outline for "${c}". Add it in scripts/extract-glyphs.py.`);
    return sum + font.advance[c] + (font.kern[c + chars[i + 1]] || 0);
  }, 0) * size / font.unitsPerEm;
}

export function text(string, { x, y, size, fill, face = 'text', anchor = 'start' }) {
  const font = fonts[face], k = size / font.unitsPerEm, chars = [...string];
  const width = measure(string, size, face);
  let cx = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x;
  const d = chars.map((c, i) => {
    const at = cx;
    cx += (font.advance[c] + (font.kern[c + chars[i + 1]] || 0)) * k;
    return font.path[c].replace(/([A-Z])([^A-Z]*)/g, (_, cmd, args) => {
      const v = (args.match(/-?\d+/g) || []).map(Number);
      if (cmd === 'H') return `H${n(at + v[0] * k)}`;
      if (cmd === 'V') return `V${n(y - v[0] * k)}`;
      return cmd + v.map((value, j) => n(j % 2 ? y - value * k : at + value * k)).join(' ');
    });
  }).join('');
  return `<path fill="${fill}" d="${d}"/>`;
}

export const line = (d, color, width = 4, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

export function mix(a, b, share) {
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * share).toString(16).padStart(2, '0')).join('')}`;
}

// An upright box seen from above. (x, y) is the middle of its top face, s the edge, h the height.
export function box(t, x, y, s, color, h = s, { glass = false, open = false } = {}) {
  const w = s * 0.866, q = s / 2, p = (...v) => `M${v.map(([a, b]) => `${n(a)} ${n(b)}`).join('L')}Z`;
  const N = [x, y - q], E = [x + w, y], S = [x, y + q], W = [x - w, y], down = ([a, b]) => [a, b + h];
  const faces = [p(N, E, S, W), p(W, S, down(S), down(W)), p(S, E, down(E), down(S))];
  if (open) return line(`${p(N, E, down(E), down(S), down(W), W)}M${n(S[0])} ${n(S[1])}L${n(W[0])} ${n(W[1])}M${n(S[0])} ${n(S[1])}L${n(E[0])} ${n(E[1])}M${n(S[0])} ${n(S[1])}V${n(S[1] + h)}`, color, 2.5, 'stroke-dasharray="5 7"');
  if (glass) return faces.map((d, i) => `<path d="${d}" fill="${color}" fill-opacity="${[0.1, 0.16, 0.05][i]}" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`).join('');
  return faces.map((d, i) => `<path d="${d}" fill="${[mix(color, t.hi, 0.32), color, mix(color, t.lo, 0.3)][i]}"/>`).join('');
}

// Small cubes on a grid: [across, back, up, colour].
export const voxels = (t, cells, ox, oy, s) => [...cells].sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2])
  .map(([x, y, z, color]) => box(t, ox + (x - y) * s * 0.866, oy + (x + y) * s / 2 - z * s, s, t[color])).join('');

// draw(theme) returns the inside of the SVG. Both files come from the same drawing.
export function save(name, { width, height, title, style = '' }, draw) {
  for (const [mode, theme] of Object.entries(themes)) {
    fs.writeFileSync(new URL(`../assets/${name}-${mode}.svg`, import.meta.url),
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${esc(title)}</title>${style && `<style>${style}</style>`}${draw(theme)}</svg>\n`);
  }
}
