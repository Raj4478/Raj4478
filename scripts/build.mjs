// Draws everything in assets/ except the activity chart. Run: node scripts/build.mjs
import { line, measure, save, station, text } from './draw.mjs';

const W = 846; // width of the README column on a desktop profile page

// Hero: a request runs along the line, fails, loops round for a retry, and carries on.
{
  const y = 372, cx = 628, r = 82, run = cx + 2 * Math.PI * r + (W - cx);
  const track = `M-20 ${y}H${cx}A${r} ${r} 0 1 0 ${cx} ${y - 2 * r}A${r} ${r} 0 1 0 ${cx} ${y}H${W + 20}`;
  // The dot runs once and stops. Browsers can ignore prefers-reduced-motion inside an <img>, so the README picks hero-still instead.
  const rest = Math.round(run - 30);
  const dot = `.go{stroke-dasharray:0 ${Math.ceil(run + 200)};stroke-dashoffset:-${rest}}`;
  const move = '.go{animation:go 4.5s .4s cubic-bezier(.45,.05,.4,1) backwards}@keyframes go{from{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.go{animation:none}}';
  for (const [name, style] of [['hero', dot + move], ['hero-still', dot]]) save(name, {
    width: W, height: 446, title: 'Rajeshwar Singh, software engineer, backend and distributed systems', style
  }, t => `<clipPath id="c"><rect width="${W}" height="446" rx="14"/></clipPath><g clip-path="url(#c)"><rect width="${W}" height="446" fill="${t.ground}"/>`
    + text('Rajeshwar', { x: 34, y: 150, size: 152, weight: 900, fill: t.onGround })
    + text('Singh', { x: 34, y: 290, size: 152, weight: 900, fill: t.onGround })
    + line(track, t.lineOnGround, 12)
    + `<path class="go" d="${track}" fill="none" stroke="${t.onGround}" stroke-width="28" stroke-linecap="round"/>`
    + text('retry', { x: cx, y: y - r + 10, size: 34, fill: t.lineOnGround, anchor: 'middle' })
    + text('Software engineer, backend and distributed systems', { x: 36, y: 422, size: 28, fill: t.onGroundSoft })
    + '</g>');
}

// Section headings.
for (const [name, label] of [['results', 'Results in production'], ['experience', 'Experience'], ['open-source', 'Merged upstream'], ['projects', 'Things I’ve built'], ['stack', 'Stack'], ['activity', 'Activity']]) {
  save(`h-${name}`, { width: Math.ceil(measure(label, 30, 900)) + 4, height: 38, title: label }, t => text(label, { x: 0, y: 28, size: 30, weight: 900, fill: t.ink }));
}

// Results: the pale track is before, the solid line is what is left now.
save('results', { width: W, height: 312, title: 'Claim processing time down 65%, unhandled queue errors down 90%, database response time down 55%' }, t =>
  [[65, 'Time to process a claim'], [90, 'Unhandled queue errors'], [55, 'Database response time']].map(([cut, label], i) => {
    const y = 14 + i * 108, x0 = 252, x1 = W - 14, now = x0 + (x1 - x0) * (100 - cut) / 100;
    return text(`−${cut}%`, { x: 0, y: y + 66, size: 78, weight: 900, fill: t.green })
      + text(label, { x: x0 - 8, y: y + 30, size: 30, fill: t.ink })
      + line(`M${x0} ${y + 58}H${x1}`, t.track, 14)
      + line(`M${x0} ${y + 58}H${now}`, t.green, 14)
      + station(now, y + 58, t.green, t.onGround, 12);
  }).join(''));

// Open source: three branches join the main line on the day they merged.
save('merged', { width: W, height: 262, title: 'Pull requests merged into NestJS, Mermaid and Vitest in September 2026' }, t => {
  const y = 190;
  return line(`M8 ${y}H${W - 8}`, t.green, 12)
    + [['NestJS', '14 Sep 2026', 0], ['Mermaid', '15 Sep 2026', 270], ['Vitest', '17 Sep 2026', 540]].map(([name, day, x]) => {
      const join = x + 214;
      return text(name, { x: x + 2, y: 46, size: 52, weight: 900, fill: t.ink })
        + line(`M${x + 8} 82H${x + 96}C${x + 164} 82 ${x + 140} ${y} ${join} ${y}`, t.plum, 12)
        + station(join, y, t.plum, t.onGround, 14)
        + text(day, { x: join, y: 244, size: 28, fill: t.soft, anchor: 'middle' });
    }).join('');
});

// Project signs. Each picture is made from the same line.
const projects = [
  { file: 'mcp-guard', name: 'MCP Guard', about: ['A popup that lets you allow or block', 'every tool call Claude makes.'],
    art: t => line('M28 62H150', t.green) + line('M150 62C190 62 180 36 220 36H384', t.green) + line('M150 62C190 62 180 88 220 88H284', t.gold) + line('M284 72V104', t.gold) + station(150, 62, t.ink, t.panel, 13) },
  { file: 'socially', name: 'Socially', about: ['A social app for short posts, follows', 'and #topics. 200+ beta users.'],
    art: t => line('M28 88H130L186 36H384', t.green) + line('M28 36H130L186 88H384', t.plum) + line('M262 36V88', t.gold) + [[158, 62], [262, 36], [262, 88], [338, 36], [80, 88]].map(([x, y]) => station(x, y, t.ink, t.panel, 10)).join('') },
  { file: 'hospital', name: 'Hospital Management', about: ['Patients, doctors and every meal,', 'tracked from kitchen to bedside.'],
    art: t => line('M28 88H96C136 88 126 62 166 62H330', t.green) + [40, 196, 262].map((x, i) => station(x, i ? 62 : 88, t.ink, t.panel, 10)).join('') + line('M356 38V86M332 62H380', t.gold, 16) },
  { file: 'linkedin', name: 'LinkedIn Pipeline', about: ['Writes and posts three times a day', 'for software engineers in India.'],
    art: t => line('M28 62H384', t.green) + line('M96 62C136 62 126 36 166 36H384', t.gold) + line('M96 62C136 62 126 88 166 88H384', t.plum) + station(96, 62, t.ink, t.panel, 13) + [[250, 36], [300, 62], [350, 88]].map(([x, y]) => station(x, y, t.ink, t.panel, 9)).join('') },
  { file: 'stickman', name: 'Stickman Reels', about: ['Hindi life-lesson Reels, written,', 'voiced and drawn by GitHub Actions.'],
    art: t => line('M28 104H176L204 76L232 104H384', t.green) + line('M204 76V48M178 40L204 58L232 34', t.green) + `<circle cx="204" cy="32" r="13" fill="${t.panel}" stroke="${t.gold}" stroke-width="8"/>` },
  { file: 'yardagelab', name: 'YardageLab', about: ['Calculators for quilting, sewing and', 'curtains, with the maths shown.'],
    art: t => line('M28 88H384', t.green) + Array.from({ length: 15 }, (_, i) => line(`M${36 + i * 24.3} 88V${i % 7 === 0 ? 38 : 66}`, i % 7 === 0 ? t.gold : t.green, i % 7 === 0 ? 8 : 5)).join('') }
];
for (const p of projects) {
  save(`project-${p.file}`, { width: 419, height: 246, title: `${p.name}. ${p.about.join(' ')}` }, t =>
    `<rect width="419" height="238" rx="12" fill="${t.panel}"/>` + p.art(t)
    + text(p.name, { x: 26, y: 156, size: 31, weight: 900, fill: t.ink })
    + p.about.map((row, i) => text(row, { x: 26, y: 188 + i * 24, size: 18.5, fill: t.soft })).join(''));
}

// End of the line.
save('end', { width: W, height: 176, title: 'First, solve the problem. Then, write the code.' }, t =>
  text('First, solve the problem.', { x: 0, y: 48, size: 52, weight: 900, fill: t.ink })
  + text('Then, write the code.', { x: 0, y: 106, size: 52, weight: 900, fill: t.green })
  + line(`M8 154H${W - 12}`, t.green, 12) + line(`M${W - 12} 138V170`, t.green, 12));
