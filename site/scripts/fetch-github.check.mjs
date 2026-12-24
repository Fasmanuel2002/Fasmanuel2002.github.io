// Self-check for fetch-github.mjs, without network: `node scripts/fetch-github.check.mjs`.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { toSection } from './fetch-github.mjs';

const PROFILE = 'https://github.com/someone';
const now = new Date('2026-12-24T23:30:00Z');

// Sunday 2025-12-21 to Thursday 2026-12-24: 52 full weeks and one of 5 days, one contribution a day in March.
const answer = () => {
  const days = Array.from({ length: 369 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 11, 21 + i)).toISOString().slice(0, 10);
    const count = date.startsWith('2026-03') ? 1 : 0;
    return { date, contributionCount: count, contributionLevel: count ? 'FOURTH_QUARTILE' : 'NONE' };
  });
  const weeks = Array.from({ length: 53 }, (_, i) => ({ contributionDays: days.slice(i * 7, i * 7 + 7) }));
  const repo = (name) => ({
    name,
    url: `${PROFILE}/${name}`,
    description: null,
    pushedAt: '2026-12-23T23:59:00Z',
    primaryLanguage: null,
  });
  return {
    contributionsCollection: { contributionCalendar: { totalContributions: 1031, weeks } },
    repositories: { totalCount: 8, nodes: ['someone', 'a', 'b', 'c', 'd', 'e', 'f', 'g'].map(repo) },
  };
};

const section = toSection(answer(), PROFILE, now);
assert.equal(section.contributions, '1,031');
assert.equal(section.updatedDisplay, 'Dec 24, 2026');
assert.match(section.calendar.alt, /from December 21, 2025 to December 24, 2026\. The busiest month was March 2026, with 31\.$/);
assert.deepEqual(section.repositories.map((repo) => repo.name), ['a', 'b', 'c', 'd', 'e', 'f']);

// Geometry: every day is one square, no two share a place, and the second half starts with a month name.
const { halves } = section.calendar;
assert.deepEqual(halves.map((half) => half.weeks), [27, 26]);
const places = halves.flatMap((half, i) => half.levels.join('').match(/M\d+ \d+/g).map((place) => i + place));
assert.equal(places.length, 369);
assert.equal(new Set(places).size, 369);
assert.ok(halves[1].levels[0].endsWith('M300 53h10')); // last column, Thursday row
assert.deepEqual(halves[0].months[0], { column: 2, label: 'Jan' });
assert.deepEqual(halves[1].months[0], { column: 1, label: 'Jul' });

// Validation: each broken answer is refused.
const refuses = (breakIt) => {
  const user = answer();
  breakIt(user.contributionsCollection.contributionCalendar, user.repositories);
  assert.throws(() => toSection(user, PROFILE, now));
};
refuses((calendar) => (calendar.totalContributions = null));
refuses((calendar) => calendar.weeks.splice(10));
refuses((calendar) => (calendar.weeks[3].contributionDays[0].date = 'yesterday'));
refuses((calendar) => (calendar.weeks[3].contributionDays[0].contributionLevel = 'HUGE'));
refuses((calendar, repositories) => (repositories.nodes = []));
refuses((calendar, repositories) => (repositories.nodes[0].url = 'https://example.com/someone/a'));

// Fallback: no token means a warning, exit code 0 and an unchanged snapshot.
const snapshot = resolve(import.meta.dirname, '../src/app/content/github.json');
const before = readFileSync(snapshot, 'utf8');
const run = spawnSync(process.execPath, [resolve(import.meta.dirname, 'fetch-github.mjs')], {
  env: { ...process.env, GITHUB_TOKEN: '' },
  encoding: 'utf8',
});
assert.equal(run.status, 0);
assert.match(run.stderr, /GITHUB_TOKEN is not set; keeping the committed github\.json/);
assert.equal(readFileSync(snapshot, 'utf8'), before);

console.log('fetch-github.check: ok');
