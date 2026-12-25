// Shared drawing helpers: palette, outlined text, and a writer that saves a light and a dark file.
import fs from 'node:fs';

const fonts = JSON.parse(fs.readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

// green = the main line, gold = a retry, plum = a merge.
export const themes = {
  light: { ink: '#1d2b28', soft: '#55645f', green: '#1f6a5d', gold: '#b87f24', plum: '#83517f', panel: '#edf2ee', track: '#dbe4de', ground: '#1e5b52', onGround: '#f3f1e8', onGroundSoft: '#c3d8d0', lineOnGround: '#e0b15c' },
  dark: { ink: '#e7ece8', soft: '#a3b0ab', green: '#6fb3a4', gold: '#d9a955', plum: '#c096bb', panel: '#172220', track: '#2a3835', ground: '#17443d', onGround: '#f0eee5', onGroundSoft: '#aecbc1', lineOnGround: '#d9a955' }
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const n = v => String(Math.round(v * 10) / 10);

export function measure(string, size, weight = 600) {
  const font = fonts[weight], chars = [...string];
  return chars.reduce((sum, c, i) => {
    if (!(c in font.advance)) throw new Error(`No outline for "${c}". Add it in scripts/extract-glyphs.py.`);
    return sum + font.advance[c] + (font.kern[c + chars[i + 1]] || 0);
  }, 0) * size / font.unitsPerEm;
}

export function text(string, { x, y, size, fill, weight = 600, anchor = 'start' }) {
  const font = fonts[weight], k = size / font.unitsPerEm, chars = [...string];
  const width = measure(string, size, weight);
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

export const line = (d, color, width = 8) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const station = (x, y, ring, inside, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${inside}" stroke="${ring}" stroke-width="${r * 0.55}"/>`;

// draw(theme) returns the inside of the SVG. Both files come from the same drawing.
export function save(name, { width, height, title, style = '' }, draw) {
  for (const [mode, theme] of Object.entries(themes)) {
    fs.writeFileSync(new URL(`../assets/${name}-${mode}.svg`, import.meta.url),
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${esc(title)}</title>${style && `<style>${style}</style>`}${draw(theme)}</svg>\n`);
  }
}
