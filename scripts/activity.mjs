// Draws the activity chart: one stack per week, as tall as the week was busy.
import { box, line, measure, save, text } from './draw.mjs';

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
  const W = 846, base = 236, tall = 112, fmt = v => v.toLocaleString('en-US');
  const step = (W - 24) / (weeks.length - 1), max = Math.max(1, ...weeks.map(w => w.total));
  const title = `${fmt(total)} contributions in the last 12 months, ${fmt(merged)} pull requests merged, current streak ${current} days, longest streak ${longest} days`;
  save('activity', { width: W, height: 344, title }, t => {
    const month = i => new Date(`${weeks[i].start}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }).slice(0, 3);
    let last = -99;
    const months = weeks.map((_, i) => {
      if (i === 0 || month(i) === month(i - 1) || i - last < 8 || i > weeks.length - 4) return '';
      last = i;
      return text(month(i), { x: 12 + i * step, y: 278, size: 26, fill: t.soft });
    }).join('');
    const beside = measure(fmt(total), 66, 'display') + 24;
    const facts = [[fmt(merged), 'pull requests merged'], [String(current), 'day streak'], [String(longest), 'day best']];
    // Spread the three facts across the full width with equal gaps.
    const widths = facts.map(([value, label]) => measure(value, 30, 'display') + 12 + measure(label, 26));
    const gap = (W - widths.reduce((sum, w) => sum + w, 0)) / 2;
    const at = [0, widths[0] + gap, W - widths[2]];
    return text(fmt(total), { x: 0, y: 58, size: 66, face: 'display', fill: t.ink })
      + text('contributions', { x: beside, y: 28, size: 28, fill: t.soft })
      + text('in the last 12 months', { x: beside, y: 60, size: 28, fill: t.soft })
      + weeks.map((w, i) => {
        const h = w.total ? 5 + tall * w.total / max : 0, x = 12 + i * step;
        return h ? box(t, x, base - 4 - h, 8, w.total === max ? t.peach : t.peri, h) : box(t, x, base - 4, 8, t.edge, 1);
      }).join('') + months
      + facts.map(([value, label], i) => text(value, { x: at[i], y: 334, size: 30, face: 'display', fill: t.ink })
        + text(label, { x: at[i] + measure(value, 30, 'display') + 12, y: 334, size: 26, fill: t.soft })).join('');
  });
  return title;
}
