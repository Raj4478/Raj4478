// Draws everything in assets/ except the activity chart. Run: node scripts/build.mjs
import { readChain } from './chain.mjs';
import { box, chain, line, save, text, voxels } from './draw.mjs';

const W = 846; // width of the README column on a desktop profile page
const blocks = readChain();
const short = hash => hash.slice(0, 8);

// Hero: the first block of the page, and a chain that is confirmed one block at a time.
{
  const H = 444, s = 50, gap = 108, at = i => [512 + i * gap, 262]; // the last block runs off the edge: the chain goes on
  const pop = '.b{animation:b .7s ease-out backwards}@keyframes b{from{opacity:.12}}' + [0, 1, 2, 3].map(i => `.b${i}{animation-delay:${(0.5 + i * 0.6).toFixed(1)}s}`).join('') + '@media(prefers-reduced-motion:reduce){.b{animation:none}}';
  // Browsers can ignore prefers-reduced-motion inside an <img>, so the README picks hero-still instead.
  for (const [name, style] of [['hero', pop], ['hero-still', '']]) save(name, { width: W, height: H, title: 'Rajeshwar Singh, software engineer, backend and distributed systems', style }, t => {
    let grid = '';
    for (let i = -10; i < 26; i++) grid += `M${i * 60} 0l${H * 1.732} ${H}M${i * 60} ${H}l${H * 1.732} ${-H}`;
    let art = '';
    for (let i = 0; i < 4; i++) {
      const [x, y] = at(i);
      if (i) art += line(`M${x - gap + 52} ${y + s / 2}H${x - 52}`, t.soft, 5);
      art += `<g class="b b${i}">${box(t, x, y, s, t[chain[i]])}</g>`;
    }
    return `<clipPath id="c"><rect width="${W}" height="${H}" rx="16"/></clipPath><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${t.panel}"/><stop offset="1" stop-color="${t.panel2}"/></linearGradient><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#g)"/><path d="${grid}" stroke="${t.grid}" stroke-width="1.2"/>`
      + text(`block 0   ${short(blocks.about.hash)}`, { x: 40, y: 62, size: 26, face: 'mono', fill: t.soft })
      + text('Rajeshwar', { x: 34, y: 176, size: 118, face: 'display', fill: t.ink })
      + text('Singh', { x: 34, y: 314, size: 118, face: 'display', fill: t.ink })
      + art
      + text('Software engineer, backend and distributed systems', { x: 40, y: 404, size: 29, fill: t.ink })
      + `</g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15" fill="none" stroke="${t.edge}" stroke-width="2"/>`;
  });
}

// Section headings: one block each, with its own hash and the one it points back to.
const heads = { results: 'Results', experience: 'Experience', 'open-source': 'Merged upstream', projects: 'Things I’ve built', stack: 'Stack', activity: 'Activity' };
for (const [name, label] of Object.entries(heads)) {
  const { index, hash, prev } = blocks[name], width = 420;
  save(`h-${name}`, { width, height: 70, title: label }, t =>
    box(t, 27, 18, 27, t[chain[index % 4]]) + text(label, { x: 68, y: 33, size: 29, face: 'display', fill: t.ink })
    + text(`block ${index}  ${short(hash)}  prev ${short(prev)}`, { x: 69, y: 60, size: 16.5, face: 'mono', fill: t.soft }));
}

// Results: each glass block shows how much is left.
save('results', { width: W, height: 330, title: 'Claim processing time down 65%, unhandled queue errors down 90%, database response time down 55%' }, t =>
  [[65, 'Time to process', 'a claim', 'peri'], [90, 'Unhandled', 'queue errors', 'peach'], [55, 'Database', 'response time', 'mint']].map(([cut, a, b, color], i) => {
    const x = i * 286, s = 78, cx = x + 70, top = 46, left = s * 1.35 * (100 - cut) / 100, h = s * 1.35;
    return box(t, cx, top + h - left, s - 7, t[color], left) + box(t, cx, top, s, t[color], h, { glass: true })
      + text(`−${cut}%`, { x, y: 252, size: 58, face: 'display', fill: t.ink })
      + text(a, { x: x + 2, y: 288, size: 27, fill: t.soft }) + text(b, { x: x + 2, y: 320, size: 27, fill: t.soft });
  }).join(''));

// Open source: the real merge commits, in the order they landed.
save('merged', { width: W, height: 256, title: 'Pull requests merged into NestJS, Mermaid and Vitest in September 2026' }, t =>
  [['NestJS', 'ddbb4552', '14 Sep 2026', 'lilac'], ['Mermaid', 'cf834410', '15 Sep 2026', 'peach'], ['Vitest', '5b95efb6', '17 Sep 2026', 'mint']].map(([name, sha, day, color], i) => {
    const x = i * 286, s = 50;
    return (i < 2 ? line(`M${x + 106} 64H${x + 276}`, t.soft, 5) : line(`M${x + 106} 64H${W - 14}`, t.soft, 5, 'stroke-dasharray="1 14"'))
      + box(t, x + 48, 36, s, t[color]) + text(name, { x: x + 2, y: 166, size: 38, face: 'display', fill: t.ink })
      + text(sha, { x: x + 3, y: 204, size: 28, face: 'mono', fill: t.ink }) + text(day, { x: x + 3, y: 240, size: 27, fill: t.soft });
  }).join(''));

// Projects: small sculptures made of blocks.
const row = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));
const projects = [
  { file: 'mcp-guard', name: 'MCP Guard', lang: 'Python', about: ['A popup that lets you allow or block', 'every tool call Claude makes.'],
    art: t => line('M212 78H396', t.soft, 4) + box(t, 226, 66, 24, t.mint) + box(t, 306, 34, 34, t.peri, 70, { glass: true }) + box(t, 306, 66, 24, t.peach) + box(t, 384, 66, 20, t.soft, 20, { glass: true, open: true }) },
  { file: 'socially', name: 'Socially', lang: 'TypeScript', about: ['A social app for short posts, follows', 'and #topics. 200+ beta users.'],
    art: t => line('M232 92L300 46L372 92M232 92H372', t.soft, 4) + box(t, 232, 78, 28, t.peri) + box(t, 300, 28, 32, t.peach) + box(t, 372, 78, 28, t.mint) },
  { file: 'hospital', name: 'Hospital Management', lang: 'JavaScript', about: ['Patients, doctors and every meal,', 'tracked from kitchen to bedside.'],
    art: t => voxels(t, [[0, 0, 0, 'mint'], [0, 0, 1, 'mint'], [0, 0, 2, 'mint'], [-1, 0, 1, 'mint'], [1, 0, 1, 'mint']], 322, 88, 28) },
  { file: 'linkedin', name: 'LinkedIn Pipeline', lang: 'Python', about: ['Writes and posts three times a day', 'for software engineers in India.'],
    art: t => box(t, 262, 82, 27, t.peri, 27) + box(t, 317, 60, 27, t.lilac, 49) + box(t, 372, 32, 27, t.peach, 77) },
  { file: 'stickman', name: 'Stickman Reels', lang: 'Python', about: ['Hindi life-lesson Reels, written,', 'voiced and drawn by GitHub Actions.'],
    art: t => voxels(t, [[-1, 0, 0, 'peri'], [1, 0, 0, 'peri'], [0, 0, 1, 'lilac'], [0, 0, 2, 'lilac'], [-1, 0, 2, 'mint'], [1, 0, 2, 'mint'], [0, 0, 3, 'peach']], 326, 92, 21) },
  { file: 'yardagelab', name: 'YardageLab', lang: 'TypeScript', about: ['Calculators for quilting, sewing and', 'curtains, with the maths shown.'],
    art: t => voxels(t, row(4, x => row(4, y => [x, y, 0, chain[(x + y * 3) % 4]])).flat(), 322, 34, 20) }
];
for (const p of projects) save(`project-${p.file}`, { width: 419, height: 250, title: `${p.name}. ${p.about.join(' ')}` }, t =>
  `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${t.panel}"/><stop offset="1" stop-color="${t.panel2}"/></linearGradient><rect x="1" y="1" width="417" height="240" rx="14" fill="url(#g)" stroke="${t.edge}" stroke-width="2"/>`
  + text(p.lang, { x: 26, y: 44, size: 18, face: 'mono', fill: t.soft }) + p.art(t)
  + text(p.name, { x: 25, y: 168, size: 25, face: 'display', fill: t.ink })
  + p.about.map((copy, i) => text(copy, { x: 26, y: 197 + i * 24, size: 18.5, fill: t.soft })).join(''));

// The last block is still open.
save('end', { width: W, height: 170, title: 'First, solve the problem. Then, write the code.' }, t =>
  text('First, solve', { x: 0, y: 46, size: 42, face: 'display', fill: t.ink }) + text('the problem.', { x: 0, y: 96, size: 42, face: 'display', fill: t.ink })
  + text('Then, write the code.', { x: 1, y: 148, size: 30, fill: t.soft })
  + line('M520 86H594M700 86H728', t.soft, 5) + box(t, 647, 56, 56, t.mint) + box(t, 782, 56, 56, t.soft, 56, { glass: true, open: true }));

for (const [name, block] of Object.entries(blocks)) console.log(block.index, name, short(block.hash));
