// Map each selected change to its public issue, pull request and merge commit.
const orbit = `
<svg viewBox="0 0 720 340" aria-hidden="true" fill="none">
<defs>
  <radialGradient id="aura"><stop stop-color="#ffffff"/><stop offset=".045" stop-color="#9cefff"/><stop offset=".26" stop-color="#84c6ff" stop-opacity=".38"/><stop offset="1" stop-color="#5151ed" stop-opacity="0"/></radialGradient>
  <linearGradient id="beam"><stop stop-color="#5fa6ff"/><stop offset=".48" stop-color="#fff"/><stop offset="1" stop-color="#db86ff"/></linearGradient>
  <path id="flight" d="M105 221 C178 213 213 112 360 112 S544 223 615 221"/>
</defs>
<g stroke="currentColor" stroke-width=".9" opacity=".22" transform="rotate(-10 360 183)">
<ellipse cx="360" cy="183" rx="341" ry="104"/>
<ellipse cx="360" cy="183" rx="353" ry="112" stroke-dasharray="1 7"/>
<ellipse cx="360" cy="183" rx="287" ry="72" stroke-dasharray="4 12"/>
</g>
<g stroke="url(#beam)">
<path d="M105 221H615" stroke-dasharray="2 7" opacity=".72"/>
<use href="#flight" stroke-width="10" opacity=".12"/>
<use href="#flight" stroke-width="4" opacity=".35"/>
<use href="#flight" stroke-width="1.1"/>
<use href="#flight" class="flow" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 50"/>
</g>
<g transform="translate(360 112)">
<circle r="130" fill="url(#aura)"/>
<circle r="63" stroke="currentColor" stroke-dasharray="1 5" opacity=".65" stroke-width="3"/>
<circle r="47" fill="#131637" stroke="currentColor" stroke-width="1.5"/>
<circle r="42" fill="none" stroke="currentColor" stroke-opacity=".3"/>
<g stroke="currentColor" stroke-width="4" stroke-linecap="round"><circle cx="-11" cy="-17" r="6"/><circle cx="-11" cy="17" r="6"/><circle cx="17" cy="5" r="6"/><path d="M-11 -11V11M-11 -10Q-5 5 11 5"/></g>
</g>
<defs><g id="point"><circle r="70" fill="url(#aura)"/><circle r="20" stroke="currentColor"/><circle r="26" stroke="currentColor" stroke-dasharray="2 5" opacity=".8"/><path d="M0 -29 Q0 0 26 0 Q0 0 0 29 Q0 0 -26 0 Q0 0 0 -29Z" fill="white"/></g></defs>
<use href="#point" x="105" y="221"/><use href="#point" x="615" y="221"/>
</svg>`;

export function mergeMap(element, pr, accent) {
  element.style.setProperty('--accent', accent);
  element.innerHTML = orbit;
  const root = 'https://github.com/' + pr.project;
  const nodes = [
    [
      pr.issue ? 'Issue' : 'Repository',
      pr.issue ? '#' + pr.issue : pr.repo,
      pr.issue ? root + '/issues/' + pr.issue : root,
    ],
    ['Pull request', '#' + pr.number, pr.url],
    [
      pr.mergeSha ? 'Merged' : 'Files changed',
      pr.mergeSha?.slice(0, 7) || 'View diff',
      pr.mergeSha ? root + '/commit/' + pr.mergeSha : pr.url + '/files',
    ],
  ];
  for (const [index, [name, id, url]] of nodes.entries()) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className = ['issue', 'pull', 'merged'][index];
    const mark = document.createElement('small');
    mark.textContent = name;
    a.append(mark, id + ' ↗');
    element.append(a);
  }
  element.hidden = false;
}
