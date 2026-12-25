// Draws the activity chart: one thin bar per week.
import { measure, rule, save, text } from './draw.mjs';

export function streaks(days) {
  let longest = 0, run = 0;
  for (const day of days) { run = day.count ? run + 1 : 0; longest = Math.max(longest, run); }
  // Today may still be empty, so the current streak may end yesterday.
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count) current++;
    else if (i < days.length - 1) break;
  }
  return { current, longest };
}

// weeks: [{ start: 'YYYY-MM-DD', total }], oldest first
export function drawActivity({ weeks, total, merged, current, longest }) {
  const W = 846, base = 176, tall = 84, fmt = v => v.toLocaleString('en-US');
  const step = (W - 4) / (weeks.length - 1), max = Math.max(1, ...weeks.map(w => w.total));
  const title = `${fmt(total)} contributions in the last 12 months, ${fmt(merged)} pull requests merged, current streak ${current} days, longest streak ${longest} days`;
  save('year', { width: W, height: 282, title }, t => {
    const month = i => new Date(`${weeks[i].start}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }).slice(0, 3);
    let last = -99;
    const months = weeks.map((_, i) => {
      if (i === 0 || month(i) === month(i - 1) || i - last < 8 || i > weeks.length - 4) return '';
      last = i;
      return text(month(i), { x: i * step, y: 214, size: 27, face: 'italic', fill: t.soft });
    }).join('');
    return text(fmt(total), { x: 0, y: 52, size: 62, fill: t.ink })
      + text('contributions in the last 12 months', { x: measure(fmt(total), 62) + 20, y: 52, size: 28, fill: t.soft })
      + weeks.map((w, i) => w.total ? rule(i * step, base - tall * w.total / max, 4, t.navy, (tall * w.total / max).toFixed(1)) : '').join('')
      + rule(0, base, W, t.rule) + months
      + text(`${fmt(merged)} pull requests merged. ${current} day streak, ${longest} at best.`, { x: 0, y: 266, size: 28, fill: t.soft });
  });
  return title;
}
