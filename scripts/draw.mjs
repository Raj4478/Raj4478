// Shared drawing helpers: palette, outlined text, and a writer that saves a light and a dark file.
import fs from 'node:fs';

const fonts = JSON.parse(fs.readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

export const themes = {
  light: { ink: '#1f252d', soft: '#59616c', navy: '#2f4b6e', rule: '#c9ced6' },
  dark: { ink: '#e8eaed', soft: '#a0a8b3', navy: '#a9bfdb', rule: '#3a424d' }
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const n = v => String(Math.round(v * 10) / 10);

export function measure(string, size, face = 'roman') {
  const font = fonts[face], chars = [...string];
  return chars.reduce((sum, c, i) => {
    if (!(c in font.advance)) throw new Error(`No outline for "${c}". Add it in scripts/extract-glyphs.py.`);
    return sum + font.advance[c] + (font.kern[c + chars[i + 1]] || 0);
  }, 0) * size / font.unitsPerEm;
}

export function text(string, { x, y, size, fill, face = 'roman', anchor = 'start' }) {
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

export const rule = (x, y, width, color, weight = 1.5) => `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${weight}" fill="${color}"/>`;

// draw(theme) returns the inside of the SVG. Both files come from the same drawing.
export function save(name, { width, height, title, style = '' }, draw) {
  for (const [mode, theme] of Object.entries(themes)) {
    fs.writeFileSync(new URL(`../assets/${name}-${mode}.svg`, import.meta.url),
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${esc(title)}</title>${style && `<style>${style}</style>`}${draw(theme)}</svg>\n`);
  }
}
