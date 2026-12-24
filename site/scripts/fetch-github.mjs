// Reads the public GitHub activity shown on Home and writes src/app/content/github.json.
//
// It runs at build time because the contribution calendar needs a token, which must never reach the
// browser. The committed github.json is the fallback: without GITHUB_TOKEN, or if the request or the
// response fails, this script prints a warning, keeps that file and exits normally, so a GitHub
// outage never breaks a deploy. Self-check: `node scripts/fetch-github.check.mjs`.

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

// Public repositories the author chose not to name, as "owner/name". Their contributions still count.
const HIDDEN = ['FasmanuelBISITE/T2.7.1'];

// `privacy: PUBLIC` matters: the author's own token can also see private repositories. The activity
// lists have no such filter, so publicWork() drops private repositories by `isPrivate`.
// shortcut: at most 100 entries per list and per repository, with a warning; add paging if it appears.
const QUERY = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        repository { ...repo }
        contributions(first: 100) { pageInfo { hasNextPage } nodes { occurredAt commitCount } }
      }
      pullRequestContributions(first: 100) { pageInfo { hasNextPage } nodes { occurredAt pullRequest { repository { ...repo } } } }
      issueContributions(first: 100) { pageInfo { hasNextPage } nodes { occurredAt issue { repository { ...repo } } } }
      pullRequestReviewContributions(first: 100) { pageInfo { hasNextPage } nodes { occurredAt pullRequestReview { repository { ...repo } } } }
      repositoryContributions(first: 100) { pageInfo { hasNextPage } nodes { occurredAt repository { ...repo } } }
    }
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes { name description url pushedAt primaryLanguage { name } }
    }
  }
}
fragment repo on Repository { nameWithOwner url isPrivate }`;

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

const formatInt = (n) => n.toLocaleString('en-US');
// Dates are formatted here, in UTC, so the prerendered page and the browser show the same text.
const formatDate = (date, options) => new Date(date).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
const shortDate = (date) => formatDate(date, { dateStyle: 'medium' });
const longDate = (date) => formatDate(date, { dateStyle: 'long' });

const plural = (n, noun) => `${formatInt(n)} ${noun}${n === 1 ? '' : 's'}`;

/**
 * What was done on each day, public repositories only and without the HIDDEN ones: [{ count, more, work: [{ repo, what }] }].
 * `repo` points into `repos`; `more` is the part of the count that is not in `work`.
 */
function publicWork(collection, days, login) {
  const { commitContributionsByRepository: commits, ...lists } = collection;
  const pages = [
    ...commits.map(({ contributions }) => contributions),
    lists.pullRequestContributions,
    lists.issueContributions,
    lists.pullRequestReviewContributions,
    lists.repositoryContributions,
  ];
  if (pages.some((page) => page.pageInfo.hasNextPage)) {
    console.warn('fetch-github: more than 100 entries in a list; some days will show fewer details.');
  }

  const entries = [
    ...commits.flatMap(({ repository, contributions }) =>
      contributions.nodes.map((node) => ({ ...node, repository, noun: 'commit', count: node.commitCount })),
    ),
    ...lists.pullRequestContributions.nodes.map((node) => ({ ...node, ...node.pullRequest, noun: 'pull request', count: 1 })),
    ...lists.issueContributions.nodes.map((node) => ({ ...node, ...node.issue, noun: 'issue', count: 1 })),
    ...lists.pullRequestReviewContributions.nodes.map((node) => ({ ...node, ...node.pullRequestReview, noun: 'code review', count: 1 })),
    ...lists.repositoryContributions.nodes.map((node) => ({ ...node, noun: null, count: 1 })),
  ].filter(
    // Never let a private or hidden name past this line.
    ({ repository }) =>
      repository?.isPrivate === false &&
      !HIDDEN.some((name) => name.toLowerCase() === repository.nameWithOwner.toLowerCase()),
  );

  const repos = [];
  const perDay = new Map(days.map((day) => [day.date, new Map()]));
  for (const { occurredAt, repository, noun, count } of entries) {
    const { nameWithOwner, url } = repository;
    expect(url.startsWith('https://github.com/'), `unexpected repository URL "${url}"`);
    expect(Number.isInteger(count), `no commit count on ${occurredAt}`);
    let repo = repos.findIndex((known) => known.url === url);
    if (repo < 0) {
      const [owner, name] = nameWithOwner.split('/');
      repo = repos.push({ name: owner === login ? name : nameWithOwner, url }) - 1;
    }
    const day = perDay.get(occurredAt.slice(0, 10));
    if (!day) continue; // outside the calendar
    if (!day.has(repo)) day.set(repo, new Map());
    day.get(repo).set(noun, (day.get(repo).get(noun) ?? 0) + count);
  }

  const work = days.map(({ date, contributionCount: count }) => {
    const done = [...perDay.get(date)];
    const more = count - done.flatMap(([, nouns]) => [...nouns.values()]).reduce((sum, n) => sum + n, 0);
    expect(more >= 0, `more public details than contributions on ${date}`);
    return {
      count,
      ...(more && { more }),
      ...(done.length && {
        work: done.map(([repo, nouns]) => ({
          repo,
          what: [...nouns].map(([noun, n]) => (noun ? plural(n, noun) : 'created the repository')).join(', '),
        })),
      }),
    };
  });
  return { repos, days: work };
}

/** Checks GitHub's answer and turns it into the text and shapes the page shows. */
export function toSection(user, profileUrl, now) {
  const { totalContributions: total, weeks } = user.contributionsCollection.contributionCalendar;
  const { totalCount, nodes } = user.repositories;
  const days = weeks.flatMap((week) => week.contributionDays);

  expect(Number.isInteger(total), 'the contribution total is not a number');
  expect(weeks.length >= 52 && weeks.length <= 54, `unexpected number of weeks: ${weeks.length}`);
  for (const day of days) {
    expect(/^\d{4}-\d{2}-\d{2}$/.test(day.date), `unexpected date "${day.date}"`);
    expect(Number.isInteger(day.contributionCount), `no contribution count for ${day.date}`);
    expect(LEVELS.includes(day.contributionLevel), `unknown contribution level "${day.contributionLevel}"`);
  }
  // The page finds a clicked day by its place, so the days must run from a Sunday without gaps.
  const start = Date.parse(days[0].date);
  expect(new Date(start).getUTCDay() === 0, 'the calendar does not start on a Sunday');
  expect(days.every((day, i) => Date.parse(day.date) === start + i * 86_400_000), 'the calendar has gaps');
  expect(Number.isInteger(totalCount) && nodes.length > 0, 'no public repositories');
  for (const repo of nodes) {
    expect(repo.url.startsWith(`${profileUrl}/`), `unexpected repository URL "${repo.url}"`);
  }

  const perMonth = new Map();
  for (const day of days) {
    const month = day.date.slice(0, 7);
    perMonth.set(month, (perMonth.get(month) ?? 0) + day.contributionCount);
  }
  const [busiest, busiestCount] = [...perMonth].reduce((best, month) => (month[1] > best[1] ? month : best));
  const busiestMonth = formatDate(busiest, { month: 'long', year: 'numeric' });

  // One column per week. The year is cut in two at the month start nearest its middle, so on phones
  // the halves stack and the second one also begins with a month name.
  const monthStarts = weeks.flatMap((week, column) => {
    const first = week.contributionDays.find((day) => day.date.endsWith('-01'));
    return first ? [{ column, label: formatDate(first.date, { month: 'short' }) }] : [];
  });
  const offCentre = (column) => Math.abs(column - weeks.length / 2);
  const cut = monthStarts.map(({ column }) => column).sort((a, b) => offCentre(a) - offCentre(b))[0];
  // A month name needs about three columns of room.
  const months = monthStarts.filter(({ column }, i) => (monthStarts[i + 1]?.column ?? weeks.length) - column >= 3);

  // Squares of 10 units every 12, drawn as short, thick lines: one <path> per level, not 370 elements.
  const squares = (part, level) =>
    part
      .flatMap((week, column) =>
        week.contributionDays
          .filter((day) => day.contributionLevel === level)
          .map((day) => `M${column * 12} ${new Date(day.date).getUTCDay() * 12 + 5}h10`),
      )
      .join('');
  const half = (from, to) => ({
    firstWeek: from,
    weeks: to - from,
    months: months
      .filter(({ column }) => column >= from && column < to)
      .map(({ column, label }) => ({ column: column - from + 1, label })),
    levels: LEVELS.map((level) => squares(weeks.slice(from, to), level)),
  });

  const login = profileUrl.split('/').pop();
  return {
    updated: now.toISOString().slice(0, 10),
    updatedDisplay: shortDate(now),
    contributions: formatInt(total),
    publicRepositories: formatInt(totalCount),
    calendar: {
      alt:
        `Contribution calendar: ${formatInt(total)} contributions from ${longDate(days[0].date)} to ` +
        `${longDate(days.at(-1).date)}. The busiest month was ${busiestMonth}, with ${formatInt(busiestCount)}. ` +
        'Single days are described below the calendar.',
      busiest: `Busiest month: ${busiestMonth}, ${formatInt(busiestCount)} contributions`,
      weeks: weeks.length,
      halfWeeks: Math.max(cut, weeks.length - cut),
      halves: [half(0, cut), half(cut, weeks.length)],
    },
    firstDay: days[0].date,
    ...publicWork(user.contributionsCollection, days, login),
    repositories: nodes
      .filter((repo) => repo.name !== login) // the profile README
      .slice(0, 6)
      .map((repo) => ({
        name: repo.name,
        url: repo.url,
        description: repo.description,
        language: repo.primaryLanguage?.name ?? null,
        updated: repo.pushedAt.slice(0, 10),
        updatedDisplay: shortDate(repo.pushedAt),
      })),
  };
}

if (import.meta.main) {
  const token = process.env.GITHUB_TOKEN;
  try {
    expect(token, 'GITHUB_TOKEN is not set');
    const data = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../data/data.json'), 'utf8'));
    const profileUrl = data.projects.github_profile_link.url;
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'portfolio-build' },
      body: JSON.stringify({ query: QUERY, variables: { login: profileUrl.split('/').pop() } }),
      signal: AbortSignal.timeout(15_000),
    });
    expect(response.ok, `GitHub answered ${response.status}`);
    const { data: result, errors } = await response.json();
    expect(!errors && result?.user, `GitHub answered with an error: ${errors?.[0]?.message}`);
    const section = toSection(result.user, profileUrl, new Date());
    writeFileSync(resolve(import.meta.dirname, '../src/app/content/github.json'), `${JSON.stringify(section)}\n`);
    console.log(`fetch-github: wrote src/app/content/github.json (${section.contributions} contributions)`);
  } catch (error) {
    // An invalid-header error quotes the header, so take the token out of the message.
    const reason = token ? error.message.replaceAll(token, '***') : error.message;
    console.warn(`fetch-github: ${reason}; keeping the committed github.json.`);
  }
}
