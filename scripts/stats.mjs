// Redraws assets/activity-light.svg and assets/activity-dark.svg from the GitHub API. Run daily by .github/workflows/stats.yml.
// Usage: GITHUB_TOKEN=... node scripts/stats.mjs [login]
import fs from 'node:fs';
import { drawActivity, streaks } from './activity.mjs';

const login = process.argv[2] || process.env.GITHUB_LOGIN || 'Raj4478';
const token = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN;
if (!token) throw new Error('Set GITHUB_TOKEN (or STATS_TOKEN to include private contribution counts).');

const query = `query($login: String!) { user(login: $login) {
  pullRequests(states: MERGED) { totalCount }
  contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } }
} }`;
const response = await fetch('https://api.github.com/graphql', {
  method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
  body: JSON.stringify({ query, variables: { login } })
});
const { data, errors } = await response.json();
if (errors || !data?.user) throw new Error(`GitHub API error: ${JSON.stringify(errors || response.status)}`);

const calendar = data.user.contributionsCollection.contributionCalendar;
const weeks = calendar.weeks.map(({ contributionDays: days }) => ({ start: days[0].date, total: days.reduce((sum, day) => sum + day.contributionCount, 0) }));
const days = calendar.weeks.flatMap(week => week.contributionDays).map(day => ({ count: day.contributionCount }));
console.log(drawActivity({ weeks, total: calendar.totalContributions, merged: data.user.pullRequests.totalCount, ...streaks(days) }));

for (const old of ['stats-light', 'stats-dark']) fs.rmSync(new URL(`../assets/${old}.svg`, import.meta.url), { force: true }); // charts from the previous design
