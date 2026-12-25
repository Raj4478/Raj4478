// Draws everything in assets/ except the activity chart. Run: node scripts/build.mjs
import { measure, rule, save, text } from './draw.mjs';

const W = 846; // width of the README column on a desktop profile page

// The name fills the column, like a title page.
{
  const name = 'Rajeshwar Singh', size = 100 * (W - 6) / measure(name, 100);
  save('name', { width: W, height: 230, title: 'Rajeshwar Singh. Software engineer, backend and distributed systems.' }, t =>
    text(name, { x: 0, y: 102, size, fill: t.ink })
    + rule(0, 160, W, t.rule)
    + text('Software engineer, backend and distributed systems', { x: 1, y: 210, size: 34, face: 'italic', fill: t.navy }));
}

for (const [name, label] of Object.entries({ results: 'Results', experience: 'Experience', 'open-source': 'Merged upstream', projects: 'Things I’ve built', stack: 'Stack', activity: 'Activity' })) {
  save(`h-${name}`, { width: Math.ceil(measure(label, 27)) + 4, height: 40, title: label }, t => text(label, { x: 0, y: 28, size: 27, fill: t.ink }));
}

save('results', { width: W, height: 172, title: 'Claim processing time down 65%, unhandled queue errors down 90%, database response time down 55%' }, t =>
  [['−65%', 'Time to process', 'a claim'], ['−90%', 'Unhandled', 'queue errors'], ['−55%', 'Database', 'response time']].map(([cut, a, b], i) =>
    text(cut, { x: i * 294, y: 70, size: 76, fill: t.navy })
    + text(a, { x: i * 294 + 2, y: 122, size: 28, fill: t.soft }) + text(b, { x: i * 294 + 2, y: 159, size: 28, fill: t.soft })).join(''));

const projects = {
  'mcp-guard': ['MCP Guard', 'A popup that lets you allow or', 'block every tool call Claude makes.'],
  socially: ['Socially', 'A social app for short posts, follows', 'and #topics. 200+ beta users.'],
  hospital: ['Hospital Management', 'Patients, doctors and every meal,', 'tracked from kitchen to bedside.'],
  linkedin: ['LinkedIn Pipeline', 'Writes and posts three times a day', 'for software engineers in India.'],
  stickman: ['Stickman Reels', 'Hindi life-lesson Reels, written,', 'voiced and drawn by GitHub Actions.'],
  yardagelab: ['YardageLab', 'Calculators for quilting, sewing and', 'curtains, with the maths shown.']
};
for (const [file, [name, a, b]] of Object.entries(projects)) save(`project-${file}`, { width: 419, height: 136, title: `${name}. ${a} ${b}` }, t =>
  rule(0, 4, 396, t.rule) + text(name, { x: 0, y: 44, size: 25, fill: t.navy })
  + text(a, { x: 0, y: 78, size: 18, fill: t.soft }) + text(b, { x: 0, y: 105, size: 18, fill: t.soft }));

save('end', { width: W, height: 70, title: 'First, solve the problem. Then, write the code.' }, t =>
  text('First, solve the problem. Then, write the code.', { x: 0, y: 42, size: 34, face: 'italic', fill: t.navy }));
