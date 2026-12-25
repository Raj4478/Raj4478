// Draws the activity chart: one bar per week, standing on the line.
import { line, measure, save, text } from './draw.mjs';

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
  const W = 846, base = 226, tall = 104, fmt = v => v.toLocaleString('en-US');
  const step = (W - 24) / (weeks.length - 1), max = Math.max(1, ...weeks.map(w => w.total));
  const title = `${fmt(total)} contributions in the last 12 months, ${fmt(merged)} pull requests merged, current streak ${current} days, longest streak ${longest} days`;
  save('stats', { width: W, height: 330, title }, t => {
    const month = i => new Date(`${weeks[i].start}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }).slice(0, 3);
    let last = -99;
    const months = weeks.map((_, i) => {
      if (i === 0 || month(i) === month(i - 1) || i - last < 8 || i > weeks.length - 4) return '';
      last = i;
      return text(month(i), { x: 12 + i * step, y: 264, size: 26, fill: t.soft });
    }).join('');
    const beside = measure(fmt(total), 80, 900) + 22;
    const facts = [[fmt(merged), 'pull requests merged'], [String(current), 'day streak'], [String(longest), 'day best']];
    // Spread the three facts across the full width with equal gaps.
    const widths = facts.map(([value, label]) => measure(value, 34, 900) + 12 + measure(label, 26));
    const gap = (W - widths.reduce((sum, w) => sum + w, 0)) / 2;
    const at = [0, widths[0] + gap, W - widths[2]];
    return text(fmt(total), { x: 0, y: 62, size: 80, weight: 900, fill: t.green })
      + text('contributions', { x: beside, y: 32, size: 28, fill: t.ink })
      + text('in the last 12 months', { x: beside, y: 64, size: 28, fill: t.ink })
      + weeks.map((w, i) => w.total ? line(`M${(12 + i * step).toFixed(1)} ${base}V${(base - 4 - tall * w.total / max).toFixed(1)}`, w.total === max ? t.gold : t.green, 9) : '').join('')
      + line(`M8 ${base}H${W - 8}`, t.green, 9) + months
      + facts.map(([value, label], i) => text(value, { x: at[i], y: 318, size: 34, weight: 900, fill: t.ink })
        + text(label, { x: at[i] + measure(value, 34, 900) + 12, y: 318, size: 26, fill: t.soft })).join('');
  });
  return title;
}
