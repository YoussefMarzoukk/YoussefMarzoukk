const test = require('node:test');
const assert = require('node:assert/strict');
const { collect, search, discover, enrichLatest } = require('./activity.cjs');

const owner = { login: 'YoussefMarzoukk' };
const repo = {
  id: 1,
  owner,
  name: 'TinyRateLimiter',
  default_branch: 'main',
  private: false,
  visibility: 'public',
  archived: false,
  disabled: false,
  fork: false,
  topics: [],
  language: 'Java',
  description: 'Limit API calls',
};
const commit = {
  author: owner,
  sha: 'a'.repeat(40),
  commit: { author: { date: '2026-07-02T01:00:00+03:00' }, message: 'Refill tokens\nMore detail' },
};

test('the timeline uses UTC and displays each commit by the owner once per repository', async () => {
  const projects = await discover(async (url) => {
    if (url.pathname.endsWith('/repos')) return Response.json([repo]);
    assert.equal(url.pathname, '/repos/YoussefMarzoukk/TinyRateLimiter/commits');
    assert.equal(url.searchParams.get('sha'), 'main');
    assert.equal(url.searchParams.has('author'), false);
    return Response.json([
      commit,
      commit,
      { ...commit, sha: 'b'.repeat(40), author: null },
      { ...commit, sha: 'c'.repeat(40), author: { login: 'example' } },
    ]);
  });
  assert.deepEqual(projects[0].items, [
    {
      date: '2026-07-01',
      title: 'Refill tokens',
      url: 'https://github.com/YoussefMarzoukk/TinyRateLimiter/commit/' + commit.sha,
    },
  ]);
});

test('excluded repositories never trigger a request for commits', async () => {
  const excluded = [
    { private: true },
    { visibility: 'internal' },
    { fork: true },
    { archived: true },
    { disabled: true },
    { owner: { login: 'someone-else' } },
    { topics: ['java', 'orbit-hide'] },
    { id: 1012011338, name: 'renamed-backup' },
    { name: 'youssefmarzoukk' },
    { name: 'YoussefMarzoukk.github.io' },
    { name: '.github' },
    { name: '../another-repo' },
  ].map((overrides, id) => ({ ...repo, id, ...overrides }));
  const projects = await discover(async (url) => {
    assert.equal(url.pathname, '/users/YoussefMarzoukk/repos');
    assert.equal(url.searchParams.get('type'), 'owner');
    return Response.json(excluded);
  });
  assert.deepEqual(projects, []);
});

test('discovers new projects across pages, keeping the three curated repositories first', async () => {
  const next = { headers: { Link: '<https://api.github.com/next>; rel="next"' } };
  const projects = await discover(async (url) => {
    const page = Number(url.searchParams.get('page'));
    if (url.pathname.endsWith('/repos')) {
      if (page === 1) return Response.json([repo, { ...repo, id: 2, name: 'RecognaAI' }], next);
      return Response.json([
        { ...repo, id: 3, name: 'finpay-recon-platform' },
        { ...repo, id: 4, name: 'Analytics', language: null, default_branch: 'stable' },
      ]);
    }
    if (url.pathname.includes('/Analytics/')) {
      assert.equal(url.searchParams.get('sha'), 'stable');
      if (page === 1) return Response.json([{ ...commit, author: null }], next);
    }
    return Response.json([commit]);
  });
  assert.deepEqual(
    projects.map((p) => p.name),
    ['finpay-recon-platform', 'RecognaAI', 'TinyRateLimiter', 'Analytics'],
  );
  assert.deepEqual(projects[3], {
    name: 'Analytics',
    language: '',
    description: repo.description,
    items: [
      {
        ...projects[2].items[0],
        url: 'https://github.com/YoussefMarzoukk/Analytics/commit/' + commit.sha,
      },
    ],
  });
});

test('empty projects and projects without an authored commit are omitted', async () => {
  const projects = await discover(async (url) => {
    if (url.pathname.endsWith('/repos')) return Response.json([repo, { ...repo, id: 2, name: 'new' }]);
    if (url.pathname.endsWith('/new/commits')) return new Response(null, { status: 409 });
    return Response.json([{ ...commit, author: null }]);
  });
  assert.deepEqual(projects, []);
});

test('API failure stops discovery instead of publishing an incomplete catalogue', async () => {
  const failed = async (url) =>
    url.pathname.endsWith('/repos') ? Response.json([repo]) : new Response(null, { status: 403 });
  await assert.rejects(discover(failed), /HTTP 403/);
});

const merge = {
  user: owner,
  title: 'Handle retries',
  repository_url: 'https://api.github.com/repos/example/service',
  number: 12,
  created_at: '2026-11-01',
  closed_at: '2026-11-04',
  pull_request: { merged_at: '2026-11-04T01:00:00+02:00' },
  state: 'closed',
};

test('only confirmed merges by the author in another public repository count', () => {
  const { pr } = collect(
    [],
    [
      { ...merge, number: 1, pull_request: { merged_at: null } },
      { ...merge, number: 2, state: 'open', closed_at: null, pull_request: {} },
      { ...merge, number: 3, pull_request: undefined },
      { ...merge, number: 4, repository_url: 'https://api.github.com/repos/youssefmarzoukk/sample' },
      { ...merge, number: 5, repository: { private: true } },
      { ...merge, number: 6, user: { login: 'another-author' } },
      { ...merge, number: 7, state: 'open' },
      merge,
    ],
  );
  assert.equal(pr.length, 1);
  assert.equal(pr[0].state, 'Merged');
  assert.equal(pr[0].url, 'https://github.com/example/service/pull/12');
});

test('each merge appears once on its UTC merge day, even across pages', () => {
  const earlier = { ...merge, number: 13, pull_request: { merged_at: '2026-11-02' } };
  const { pr } = collect([], [merge, earlier, merge]);
  assert.deepEqual(
    pr.map(({ date, number }) => [date, number]),
    [
      ['2026-11-02', 13],
      ['2026-11-03', 12],
    ],
  );
});

const details = {
  merged: true,
  merged_at: merge.pull_request.merged_at,
  base: { repo: { full_name: 'example/service', private: false } },
  user: owner,
  merge_commit_sha: 'a'.repeat(40),
  changed_files: 1,
  additions: 5,
  deletions: 0,
};

test('only the three latest merges get stats and explicit issue links, never the body', async () => {
  const { pr } = collect(
    [],
    [10, 11, 12, 13].map((number) => ({ ...merge, number })),
  );
  const urls = [];
  const bodies = ['Updates #3851.', 'Reference #234.\nFixes #644', 'Mentions #999'];
  await enrichLatest(pr, async (url) => {
    urls.push(url);
    return Response.json({ ...details, number: Number(url.split('/').pop()), body: bodies.shift() });
  });
  assert.deepEqual(
    urls,
    [11, 12, 13].map((n) => 'https://api.github.com/repos/example/service/pulls/' + n),
  );
  assert.deepEqual(
    pr.map((p) => p.issue),
    [undefined, 3851, 644, undefined],
  );
  assert.deepEqual(
    pr.map((p) => p.files),
    [undefined, 1, 1, 1],
  );
  assert.equal(pr[1].mergeSha, details.merge_commit_sha);
  assert.equal(pr[1].additions, 5);
  assert.equal(pr[1].deletions, 0);
  assert.ok(pr.every((p) => !('body' in p)));
});

test('bad responses cannot replace a verified merge or prevent later lookups', async () => {
  const { pr } = collect(
    [],
    [10, 11, 12].map((number) => ({ ...merge, number })),
  );
  const original = structuredClone(pr);
  const responses = [
    new Response(null, { status: 503 }),
    Response.json({ ...details, number: 11, merged: false }),
    Response.json({ ...details, number: 12 }),
  ];
  await enrichLatest(pr, async () => responses.shift());
  assert.deepEqual(pr.slice(0, 2), original.slice(0, 2));
  assert.equal(pr[2].files, 1);
  assert.ok(!('issue' in pr[2]));
});

test('unrelated or malformed detail records are ignored', async () => {
  const { pr } = collect(
    [],
    [10, 11, 12].map((number) => ({ ...merge, number })),
  );
  const original = structuredClone(pr);
  const invalid = [
    { number: 99 },
    { number: 11, base: { repo: { full_name: 'example/service', private: true } } },
    { number: 12, changed_files: -1 },
  ];
  await enrichLatest(pr, async () => Response.json({ ...details, ...invalid.shift() }));
  assert.deepEqual(pr, original);
});

test('paginates past the first 100 search results', async () => {
  const commits = Array.from({ length: 101 }, (_, id) => ({ id }));
  const result = await search('issues', 'author:example is:pr is:merged', async (url) => {
    const page = Number(url.searchParams.get('page'));
    return Response.json({
      total_count: commits.length,
      items: commits.slice((page - 1) * 100, page * 100),
    });
  });
  assert.deepEqual(result, commits);
});

test('incomplete results must not replace the last successful build', async () => {
  const partial = async () => Response.json({ incomplete_results: true, items: [] });
  await assert.rejects(search('issues', 'is:pr', partial), /Incomplete search/);
});
