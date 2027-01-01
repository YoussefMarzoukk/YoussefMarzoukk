const fs = require('node:fs');
const path = require('node:path');

const owner = 'YoussefMarzoukk';
const featured = ['finpay-recon-platform', 'RecognaAI', 'TinyRateLimiter'];
const excludedNames = new Set([owner.toLowerCase(), owner.toLowerCase() + '.github.io', '.github']);
const backupId = 1012011338;
const day = (timestamp) => new Date(timestamp).toISOString().slice(0, 10);
const byDate = (a, b) => a.date.localeCompare(b.date) || a.url.localeCompare(b.url);

function eligible(repo) {
  if (repo?.owner?.login !== owner || repo.visibility !== 'public' || repo.private !== false)
    return false;
  if (repo.fork !== false || repo.disabled !== false || repo.archived !== false) return false;
  if (!Number.isSafeInteger(repo.id) || repo.id === backupId) return false;
  if (typeof repo.name !== 'string' || !/^[\w.-]+$/.test(repo.name) || /^\.+$/.test(repo.name))
    return false;
  if (excludedNames.has(repo.name.toLowerCase()) || !repo.default_branch) return false;
  return Array.isArray(repo.topics) && !repo.topics.includes('orbit-hide');
}

function projectRank({ name }) {
  const index = featured.indexOf(name);
  return index < 0 ? featured.length : index;
}

function projectHistory(repo, commits) {
  const items = [];
  const seen = new Set();
  for (const c of commits) {
    if (c.author?.login !== owner || seen.has(c.sha)) continue;
    if (!/^[a-f0-9]{40}$/.test(c.sha)) continue;
    const date = c.commit?.author?.date;
    if (!Number.isFinite(Date.parse(date)) || typeof c.commit?.message !== 'string') continue;
    seen.add(c.sha);
    items.push({
      date: day(date),
      title: c.commit.message.split(/\r?\n/, 1)[0].trim() || 'Untitled commit',
      url: 'https://github.com/' + owner + '/' + repo.name + '/commit/' + c.sha,
    });
  }
  return {
    name: repo.name,
    description: typeof repo.description === 'string' ? repo.description.trim() : '',
    language: typeof repo.language === 'string' ? repo.language.trim() : '',
    items: items.sort(byDate),
  };
}

function collect(commits, requests) {
  const pr = [];
  const seenRequests = new Set();
  for (const request of requests) {
    const mergedAt = request.pull_request?.merged_at;
    if (request.state !== 'closed' || !mergedAt) continue;
    if (request.user?.login !== owner || request.repository?.private) continue;
    const project = request.repository_url.split('/repos/')[1];
    const [organization, repo] = project.split('/');
    if (organization.toLowerCase() === owner.toLowerCase()) continue;
    const url = 'https://github.com/' + project + '/pull/' + request.number;
    if (seenRequests.has(url)) continue;
    seenRequests.add(url);
    // A contribution first appears on the day the upstream project accepted it.
    const date = day(mergedAt);
    pr.push({
      date,
      title: request.title,
      number: request.number,
      url,
      repo,
      project,
      state: 'Merged',
      resolved: date,
    });
  }
  return {
    commits,
    other: [],
    pr: pr.sort(byDate),
  };
}

function githubHeaders() {
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  return headers;
}

async function list(endpoint, params, request) {
  const url = new URL('https://api.github.com/' + endpoint);
  const rows = [];
  for (let page = 1; ; page++) {
    url.search = new URLSearchParams({ ...params, per_page: 100, page });
    const response = await request(url, {
      headers: githubHeaders(),
      signal: AbortSignal.timeout(30000),
    });
    // An empty repository has no commit history yet.
    if (response.status === 409 && endpoint.endsWith('/commits') && page === 1) return [];
    if (!response.ok) throw new Error(endpoint + ' returned HTTP ' + response.status);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error('Unexpected response for ' + endpoint);
    rows.push(...batch);
    if (!response.headers.get('link')?.includes('rel="next"')) return rows;
  }
}

async function discover(request = fetch) {
  const repos = await list('users/' + owner + '/repos', { type: 'owner', sort: 'full_name' }, request);
  const projects = [];
  const visited = new Set();
  for (const repo of repos) {
    if (!eligible(repo) || visited.has(repo.id)) continue;
    visited.add(repo.id);
    // The API's author filter misses older linked identities on FinPay.
    // Match GitHub's resolved author login in projectHistory instead.
    const commits = await list(
      'repos/' + owner + '/' + repo.name + '/commits',
      { sha: repo.default_branch },
      request,
    );
    const project = projectHistory(repo, commits);
    if (project.items.length) projects.push(project);
  }
  return projects.sort((a, b) => projectRank(a) - projectRank(b) || a.name.localeCompare(b.name));
}

async function search(resource, query, request = fetch) {
  const results = [];
  const headers = githubHeaders();
  for (let page = 1; page <= 10; page++) {
    const url = new URL('https://api.github.com/search/' + resource);
    url.search = new URLSearchParams({ q: query, per_page: 100, page });
    const response = await request(url, { headers, signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(resource + ' returned HTTP ' + response.status);
    const body = await response.json();
    if (body.incomplete_results || (body.items.length === 0 && results.length < body.total_count)) {
      throw new Error('Incomplete search for ' + resource);
    }
    results.push(...body.items);
    if (results.length >= body.total_count) return results;
  }
  throw new Error('Over 1,000 matches. Split ' + resource + ' into date ranges before publishing.');
}

function mergeDetails(pr, data) {
  const repo = data.base?.repo;
  if (!data.merged || !data.merged_at || data.number !== pr.number || data.user?.login !== owner) return;
  if (repo?.private !== false || repo.full_name !== pr.project || day(data.merged_at) !== pr.date)
    return;
  const { merge_commit_sha: mergeSha, changed_files: files, additions, deletions } = data;
  if (typeof mergeSha !== 'string' || !/^[a-f0-9]{40}$/.test(mergeSha)) return;
  if (![files, additions, deletions].every((n) => Number.isSafeInteger(n) && n >= 0)) return;

  const details = { mergeSha, files, additions, deletions };
  const body = typeof data.body === 'string' ? data.body : '';
  const issue = body.match(/^[ \t]*(?:fix(?:es|ed)?|updates?|closes?|resolves?)[ \t]+#([1-9]\d*)\b/im);
  if (issue && Number.isSafeInteger(Number(issue[1]))) details.issue = Number(issue[1]);
  return details;
}

async function enrichLatest(pr, request = fetch) {
  // The replay still works when optional change counts are unavailable.
  for (const item of pr.slice(-3)) {
    const url = 'https://api.github.com/repos/' + item.project + '/pulls/' + item.number;
    try {
      const response = await request(url, {
        headers: githubHeaders(),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) continue;
      const details = mergeDetails(item, await response.json());
      if (details) Object.assign(item, details);
    } catch {
      console.warn('Skipping merge details for ' + item.project + '#' + item.number);
    }
  }
}

async function run() {
  const query = 'author:' + owner + ' is:public';
  const commits = await discover();
  const requests = await search('issues', query + ' is:pr is:merged');
  const data = collect(commits, requests);
  await enrichLatest(data.pr);
  // Escape characters that could end an inline script in a commit title.
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  fs.writeFileSync(path.join(__dirname, 'data.js'), 'export const historyData = ' + json + ';\n');
}
module.exports = { collect, search, discover, enrichLatest };
if (require.main === module)
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
