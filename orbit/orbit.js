import { drawPilot } from './pilot.js';
import { mergeMap } from './merge-map.js';
import { drawComet } from './comets.js';
import { starField } from './sky.js';
import * as THREE from 'three';
import { drawSky } from './scene.js';
import { historyData } from './data.js';

const byId = (id) => document.getElementById(id);
const day = 86400000;
const dates = [...historyData.commits.flatMap((repo) => repo.items), ...historyData.pr].map((item) =>
  Date.parse(item.date),
);
const start = dates.reduce((a, b) => Math.min(a, b));
const ending = dates.reduce((a, b) => Math.max(a, b));
const banner = location.hash === '#banner';
const days = (ending - start) / day;
const slider = byId('time');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const format = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
let planets = [];
const planetStyles = [
  {
    color: '#79d6ff',
    base: '#172856',
    middle: '#1c86c8',
    high: '#b3f8ff',
    size: 1.54,
    tilt: -0.29,
  },
  {
    color: '#ffb361',
    base: '#551c54',
    middle: '#ed6838',
    high: '#fff6b7',
    size: 1.34,
    tilt: 0.32,
  },
  {
    color: '#a9f8d9',
    base: '#22184e',
    middle: '#1cb597',
    high: '#d7fff0',
    size: 1.04,
    tilt: -0.17,
  },
];
let date = ending,
  playing = false,
  paused = reduced || banner;
let hovered = null;
const render = () => {
  if (!banner) update();
};
const pilot = byId('pilot');
const pet = byId('pet');
const speech = byId('speech');
const pass = byId('pass');
const jokes = [
  'My favorite Git command? Fetch.',
  'It works on my planet.',
  'My first commit was a little ruff.',
  'I quit Java. Too many dependencies.',
  'I chased a bug. It was my tail.',
  'I only bark on main.',
  'My UDP joke? You might not get it.',
  'I put the husky in pre-commit.',
  'Best bar in orbit? The space bar.',
  'Sit. Stay. Deploy.',
];
let jokeIndex = 0;
let nextJoke = 9;
let speechTimer;
function quietPilot() {
  clearTimeout(speechTimer);
  speech.hidden = true;
  pet.setAttribute('aria-expanded', 'false');
  drawPilot(pilot);
}
function tellJoke() {
  clearTimeout(speechTimer);
  byId('quip').textContent = jokes[jokeIndex];
  jokeIndex = (jokeIndex + 1) % jokes.length;
  speech.hidden = false;
  drawPilot(pilot, true);
  pet.setAttribute('aria-expanded', 'true');
  speechTimer = setTimeout(quietPilot, 5400);
  nextJoke = 23;
}
pet.onclick = tellJoke;
byId('shh').onclick = () => {
  quietPilot();
  nextJoke = Infinity;
  pet.focus({ preventScroll: true });
};
pet.onpointerenter = () => drawPilot(pilot, true);
pet.onpointerleave = () => drawPilot(pilot, !speech.hidden);
drawPilot(pilot);

byId('goldStar').onclick = () => {
  quietPilot();
  clearHover();
  pass.showModal();
};
pass.onclick = (event) => {
  if (event.target === pass) pass.close();
};
byId('dismissPass').onclick = () => pass.close();
const shortName = (pr) =>
  pr.repo === 'ebiten' ? 'Ebitengine' : pr.repo === 'WebGAL_Terre' ? 'WebGAL Terre' : pr.repo;
const contributions = {
  'hajimehoshi/ebiten#4074': [
    'Windows race tests',
    'Windows builds now run Go’s race detector on amd64 in CI. This gives maintainers another way to catch concurrency bugs before a release.',
  ],
  'OpenWebGAL/WebGAL_Terre#679': [
    'Project name validation',
    'A project name ending in a dot or space could leave a folder that Windows Explorer couldn’t open. The editor now flags those names before creating a project. Dots inside a name still work.',
  ],
  'OpenWebGAL/WebGAL_Terre#680': [
    'Animated GIFs',
    'The editor’s image picker left GIFs out of the file list. I added GIF support and checked that the chosen animation played on Windows.',
  ],
};
const projectNotes = [
  [
    'Java 21 · Spring Boot · PostgreSQL · Kafka',
    'A payment can succeed even if the caller never gets the response. FinPay returns the original result on retry. Two transfers competing for the same balance lock the accounts in a consistent order.',
  ],
  [
    'C# · ASP.NET Core · Python · Kafka',
    'RecognaAI splits a packet of financial documents, sends uncertain cases to a reviewer and archives approved PDFs. In a recovery test, four Kafka deliveries for three uploads produced exactly three archived files.',
  ],
  [
    'Java · Redis · Lua',
    'A client that retries every 100 ms can lose its refill credit if each attempt rounds down. Both the in-memory and Redis implementations keep the fractional credit until a full token is available.',
  ],
];
const story = (pr) => contributions[pr.project + '#' + pr.number] || [pr.title, pr.project];
const formatDay = (item) => format.format(Date.parse(item.date));
const cometColors = ['#d7b7ff', '#ffbce8', '#9fe5ff'];
const panel = byId('panel');
let returnFocus = null;
let visiblePRs = [],
  progress = 0;
let focusIndex = -1,
  selectedCommit = null,
  selectedMerge = null;
const detail = byId('detail');
const space = byId('space');
function showGuide() {
  const guide = byId('help');
  if (selectedMerge) guide.textContent = 'Follow the issue, pull request and merge commit on GitHub';
  else if (!panel.hidden) guide.textContent = 'Close the panel or press Esc to return';
  else guide.textContent = 'Drag to rotate · Select a planet, ring, light or comet';
}
function display(kicker, title, meta = '', body = '', color = '#d8b5ff') {
  quietPilot();
  if (panel.hidden) returnFocus = document.activeElement;
  if (playing) {
    playing = false;
    progress = 0;
  }
  hovered = null;
  detail.hidden = true;
  byId('eyebrow').textContent = kicker;
  byId('heading').textContent = title;
  byId('meta').textContent = meta;
  byId('info').textContent = body;
  byId('list').replaceChildren();
  byId('actions').replaceChildren();
  byId('journey').hidden = true;
  byId('delta').replaceChildren();
  byId('pageTurn').hidden = true;
  panel.style.setProperty('--accent', color);
  panel.hidden = false;
  showGuide();
  panel.scrollTop = 0;
  if (!panel.contains(document.activeElement)) byId('close').focus({ preventScroll: true });
}
function action(text, target) {
  const link = typeof target === 'string';
  const el = document.createElement(link ? 'a' : 'button');
  el.textContent = text;
  if (link) {
    el.href = target;
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
  } else el.onclick = target;
  byId('actions').append(el);
}
function pages(items, item, select) {
  const i = items.indexOf(item);
  byId('pageTurn').hidden = items.length < 2;
  byId('step').textContent = i + 1 + ' / ' + items.length;
  byId('prev').onclick = () => select(items[(i + items.length - 1) % items.length]);
  byId('next').onclick = () => select(items[(i + 1) % items.length]);
}
function entry(meta, title, onClick) {
  const li = document.createElement('li');
  const button = document.createElement('button');
  const info = document.createElement('small');
  info.textContent = meta;
  button.append(info, title + ' →');
  button.onclick = onClick;
  li.append(button);
  byId('list').append(li);
}
function showMerge(pr) {
  selectedMerge = pr;
  focusIndex = -1;
  selectedCommit = null;
  const [title, description] = story(pr);
  display(
    'Merged  ·  ' + formatDay(pr),
    title,
    shortName(pr) + '  #' + pr.number,
    description,
    cometColors[historyData.pr.indexOf(pr) % 3],
  );
  mergeMap(byId('journey'), pr, cometColors[historyData.pr.indexOf(pr) % 3]);
  if (Number.isInteger(pr.files)) {
    for (const [style, text] of [
      ['files', pr.files + ' ' + (pr.files === 1 ? 'file' : 'files') + ' changed'],
      ['plus', '+' + pr.additions],
      ['minus', '−' + pr.deletions],
    ]) {
      const span = document.createElement('span');
      span.className = style;
      span.textContent = text;
      byId('delta').append(span);
    }
  }
  action('View pull request ↗', pr.url);
  action('Files changed ↗', pr.url + '/files');
  pages(visiblePRs, pr, showMerge);
  render();
}
function openPanel(index, mode = 'overview', item = null) {
  focusIndex = index;
  selectedCommit = item;
  selectedMerge = null;
  const p = planets[index];
  if (!p) {
    display('Open source', 'Merged pull requests');
    for (const pr of [...visiblePRs].reverse()) {
      entry(shortName(pr) + ' #' + pr.number + ' · ' + formatDay(pr), story(pr)[0], () => showMerge(pr));
    }
  } else {
    const repoURL = 'https://github.com/YoussefMarzoukk/' + p.repo.name;
    const openLog = () => openPanel(index, 'history');
    const choose = (commit) => openPanel(index, 'commit', commit);
    if (item) {
      display(
        'Commit  ·  ' + p.name,
        item.title,
        formatDay(item) + '  ·  ' + item.url.slice(-40, -33),
        '',
        p.color,
      );
      action('View commit ↗', item.url);
      action('All commits', openLog);
      pages(p.visible, item, choose);
    } else if (mode === 'history') {
      display(
        'Commit history',
        p.name,
        p.count.textContent + ' through ' + format.format(date),
        '',
        p.color,
      );
      for (const c of [...p.visible].reverse())
        entry(formatDay(c) + '  ·  ' + c.url.slice(-40, -33), c.title, () => choose(c));
    } else {
      const [tech, note] = projectNotes[styles.indexOf(p.repo.name)] || [
        p.repo.language || 'Public repository',
        p.repo.description || p.repo.items.at(-1).title,
      ];
      display('Project  ·  ' + p.count.textContent, p.name, tech, note, p.color);
      action('View repository ↗', repoURL);
      action('Commit history', openLog);
    }
  }
  render();
}
function closePanel() {
  const wasVisible = !panel.hidden;
  focusIndex = -1;
  selectedCommit = null;
  selectedMerge = null;
  panel.hidden = true;
  byId('journey').hidden = true;
  if (wasVisible && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  if (wasVisible) {
    showGuide();
    render();
  }
}
byId('close').onclick = closePanel;
space.addEventListener('click', (event) => {
  if (selectedMerge && (event.target === byId('mapStars') || event.target === space)) closePanel();
});
byId('prs').onclick = () => openPanel(-1);
byId('start').textContent = format.format(start);
document.addEventListener('keydown', (e) => {
  if (pass.open) return;
  if (e.key === 'Escape') {
    if (!speech.hidden) nextJoke = Infinity;
    quietPilot();
    closePanel();
  }
  if (panel.hidden || byId('pageTurn').hidden || e.target === slider) return;
  if (e.key === 'ArrowLeft') byId('prev').click();
  if (e.key === 'ArrowRight') byId('next').click();
});
slider.max = days;
slider.value = days;
for (const pr of historyData.pr) {
  const star = document.createElement('i');
  star.style.left = (100 * (Date.parse(pr.date) - start)) / day / Math.max(days, 1) + '%';
  byId('streaks').append(star);
}
const slots = 3;
const allProjects = historyData.commits;
const styles = ['finpay-recon-platform', 'RecognaAI', 'TinyRateLimiter'];
const pageCount = Math.max(1, Math.ceil(allProjects.length / slots));
let pageIndex = 0;
function displayName(repo) {
  return repo.name === 'finpay-recon-platform' ? 'FinPay' : repo.name;
}
// Derive the clouds and ring colour from the repository name so moving pages keeps the same look.
function themeFor(repo, index) {
  const key = styles.indexOf(repo.name);
  if (key !== -1) return { ...planetStyles[key], offset: 11.3 * key + 0.8 };
  let seed = 0;
  for (const char of repo.name) seed = (Math.imul(31, seed) + char.charCodeAt(0)) >>> 0;
  const hue = seed % 360;
  return {
    ...planetStyles[index],
    color: `hsl(${hue},96%,82%)`,
    base: `hsl(${(hue + 33) % 360},60%,19%)`,
    middle: `hsl(${hue},76%,49%)`,
    high: `hsl(${(hue + 335) % 360},95%,87%)`,
    tilt: ((seed % 59) - 29) / 100,
    offset: (seed % 997) / 29,
  };
}
function selectPage(page) {
  pageIndex = (page + pageCount) % pageCount;
  closePanel();
  clearHover();
  quietPilot();
  zoom = 0;
  zoomed = -1;
  shift = pitch = 0;
  for (const p of planets) {
    if (!p.world) continue;
    group.remove(p.world);
    p.world.traverse((obj) => {
      if (obj.geometry && !obj.isSprite && obj.geometry !== sphere) obj.geometry.dispose();
      obj.material?.dispose();
    });
  }
  byId('labels').replaceChildren();
  const start = pageIndex * slots;
  const choices = allProjects.slice(start, start + slots);
  planets = choices.map((repo, index) => {
    const theme = themeFor(repo, index);
    const p = { ...theme, repo, name: displayName(repo), visible: [] };
    p.label = document.createElement('button');
    p.label.className = 'planet';
    p.label.style.setProperty('--accent', p.color);
    p.count = document.createElement('small');
    const name = document.createElement('span');
    name.textContent = p.name;
    p.label.append(name, p.count);
    p.label.title = p.name;
    p.label.onclick = () => openPanel(index);
    byId('labels').append(p.label);
    if (renderer) makePlanet(p, index);
    else p.label.style.left = ((index + 0.5) / choices.length) * 100 + '%';
    return p;
  });
  const range = choices.length === 1 ? start + 1 : start + 1 + '–' + (start + choices.length);
  byId('projectIndex').textContent =
    (pageCount > 1 ? range + ' of ' : '') +
    allProjects.length +
    (allProjects.length === 1 ? ' project' : ' projects');
  byId('back').hidden = byId('forward').hidden = pageCount < 2;
  setDay(+slider.value);
}
byId('back').onclick = () => selectPage(pageIndex - 1);
byId('forward').onclick = () => selectPage(pageIndex + 1);
byId('projectIndex').onclick = () => {
  focusIndex = -1;
  selectedCommit = selectedMerge = null;
  display('Repositories', 'Project index');
  for (const [i, repo] of allProjects.entries()) {
    entry(
      [repo.language, repo.items.length + (repo.items.length === 1 ? ' commit' : ' commits')]
        .filter(Boolean)
        .join('  ·  '),
      displayName(repo),
      () => {
        if (!repo.items.some((item) => Date.parse(item.date) <= date)) slider.value = days;
        selectPage(Math.floor(i / slots));
        openPanel(i % slots);
      },
    );
  }
  render();
};
// Keep hits distinct on long histories. The ring always opens the entire list.
const maxLights = 48;
function orbitItems(p) {
  const until = selectedCommit ? p.visible.indexOf(selectedCommit) : -1;
  const end = until < 0 ? p.visible.length : Math.min(p.visible.length, Math.max(until + 1, maxLights));
  return p.visible.slice(Math.max(0, end - maxLights), end);
}
function setDay(value) {
  clearHover();
  byId('detail').hidden = true;
  date = start + value * day;
  slider.value = value;
  const included = (e) => Date.parse(e.date) <= date;
  visiblePRs = historyData.pr.filter(included);

  byId('prCount').textContent = visiblePRs.length;
  byId('prs').disabled = !visiblePRs.length;
  byId('last').textContent = format.format(date);
  const count = allProjects.reduce((n, repo) => n + repo.items.filter(included).length, 0);
  for (const p of planets) {
    p.visible = p.repo.items.filter(included);
    const n = p.visible.length;
    p.count.textContent = n + (n === 1 ? ' commit' : ' commits');
    p.label.disabled = n === 0;
    p.label.hidden = !n;
    if (!p.world) continue;
    p.lights.forEach((light, i) => (light.visible = i < n));
  }
  byId('count').textContent = count;
  render();
}
function playback(on) {
  paused = !on;
  document.querySelector('main').classList.toggle('paused', paused);

  byId('pause').textContent = paused ? 'Resume' : 'Pause';
}
byId('pause').onclick = () => playback(paused);
slider.oninput = () => {
  closePanel();
  playing = false;
  progress = 0;
  setDay(Number(slider.value));
};
byId('replay').onclick = () => {
  closePanel();
  progress = 0;
  setDay(0);
  playing = true;
  playback(true);
};
playback(!paused);
const canvas = byId('globe');
const meteors = byId('meteors');
const brush = meteors.getContext('2d');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
const group = new THREE.Group();
scene.add(group);
const raycaster = new THREE.Raycaster();
const vector = new THREE.Vector3();
let renderer,
  drag,
  elapsed = 0,
  shift = 0,
  pitch = 0,
  small,
  width,
  height,
  span,
  distance;
let zoom = 0,
  zoomed = -1,
  turning = false;
let paths = [];
const tags = historyData.pr.map((pr, i) => {
  const b = document.createElement('button');
  b.className = 'comet';
  b.style.setProperty('--accent', cometColors[i % 3]);
  b.setAttribute('aria-label', 'Merged ' + shortName(pr) + ' #' + pr.number + ' · ' + story(pr)[0]);
  const n = document.createElement('small'),
    note = document.createElement('span');
  n.textContent = '#' + pr.number;
  note.textContent = story(pr)[0];
  b.append(shortName(pr), n, note);
  b.onclick = () => showMerge(pr);
  b.onpointerenter = () => {
    if (!playing) {
      hovered = { pr };
      detail.hidden = true;
      render();
    }
  };
  b.onpointerleave = () => {
    hovered = null;
    render();
  };
  byId('cometLabels').append(b);
  return b;
});
function initMap() {
  byId('mapStars').style.backgroundImage = 'url(' + starField() + ')';
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    byId('fallback').hidden = false;
    space.classList.add('flat');
  }
  if (renderer) stars();
  new ResizeObserver(resize).observe(space);
}
const sphere = new THREE.SphereGeometry(1, 72, 48);
const vertexShader = `
  varying vec3 surface;
  varying vec3 norm;
  varying vec3 eye;
  void main() {
    surface = position;
    norm = normalMatrix * normal;
    vec4 v = modelViewMatrix * vec4(position,1.);
    eye = -v.xyz;
    gl_Position = projectionMatrix * v;
  }`;
const texture = document.createElement('canvas');
texture.width = texture.height = 256;
const ctx = texture.getContext('2d');
const pixels = ctx.createImageData(256, 256);
let seed = 92;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let i = 0; i < pixels.data.length; i += 4) {
  const grey = Math.floor(255 * random());
  pixels.data.set([grey, grey, grey, 255], i);
}
ctx.putImageData(pixels, 0, 0);
const noise = new THREE.CanvasTexture(texture);
noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
const fragmentShader = `
  varying vec3 surface;
  varying vec3 norm;
  varying vec3 eye;
  uniform sampler2D noise;
  uniform vec3 deep,mid,ice,glow;
  uniform float offset;
  float clouds(vec2 p) {
    float value = 0.;
    float weight = .54;
    for(int i=0; i<6; i++) {
      value += weight * texture2D(noise,p/256.).r;
      p = mat2(1.58,1.24,-1.24,1.58)*p+12.2;
      weight *= .5;
    }
    return value;
  }
  void main() {
    vec3 n=normalize(norm), v=normalize(eye);
    vec2 uv=vec2(surface.x+.63*surface.z, surface.y-.3*surface.x);
    uv=uv*vec2(5.,12.)+offset;
    float a=clouds(uv*.54);
    float b=clouds(uv+vec2(4.*a,a*5.));
    float c=clouds(uv*2.+b*3.);
    float f=.63*b+.37*c;
    vec3 color=mix(deep,mid,smoothstep(.26,.7,f));
    color=mix(color,ice,smoothstep(.51,.7,f)*.88);
    color+=ice*.48*pow(1.-abs(sin(23.*(f+.17*a))),6.)*smoothstep(.32,.6,f);
    float diffuse=dot(n,normalize(vec3(-.75,.63,.34)));
    float light=smoothstep(-.21,.68,diffuse);
    float edge=pow(1.-max(0.,dot(n,v)),3.);
    color*=.095+light*.87;
    color+=glow*edge*(.55+.87*light);
    color+=ice*.58*pow(edge,3.8);
    color+=vec3(.25,.14,.08)*pow(max(0.,diffuse),4.);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;
const soft = document.createElement('canvas');
soft.width = soft.height = 128;
const g = soft.getContext('2d');
const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
for (const [stop, opacity] of [
  [0, 1],
  [0.08, 0.94],
  [0.2, 0.45],
  [0.49, 0.12],
  [1, 0],
]) {
  gradient.addColorStop(stop, 'rgba(255,255,255,' + opacity + ')');
}
g.fillStyle = gradient;
g.fillRect(0, 0, 128, 128);
const haze = new THREE.CanvasTexture(soft);
function halo(parent, color, diameter, opacity) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haze,
      color,
      opacity,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  sprite.scale.setScalar(diameter);
  parent.add(sprite);
  return sprite;
}
function stars() {
  const points = [],
    colors = [];
  for (let i = 0; i < 5400; i++) {
    points.push((random() - 0.5) * 42, (random() - 0.5) * 27, -7 - random() * 5);
    const intensity = 0.25 + 0.72 * random();
    colors.push(intensity * 0.7, intensity * 0.83, intensity);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  scene.add(
    new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ vertexColors: true, size: 0.032, transparent: true, opacity: 0.75 }),
    ),
  );
  for (let i = 0; i < 58; i++) {
    const s = halo(scene, i % 3 ? '#8ac6ff' : '#ffcc88', 0.13 + random() * 0.4, 0.55);
    s.position.set((random() - 0.5) * 30, (random() - 0.5) * 18, -6);
  }
  for (const [x, y, color] of [
    [-5, 1, '#694aff'],
    [6, -2, '#0847f3'],
    [2, 2, '#671897'],
  ]) {
    const glow = halo(scene, color, 21, 0.16);
    glow.position.set(x, y, -9);
  }
}
function makePlanet(p, index) {
  p.world = new THREE.Group();
  group.add(p.world);
  const { size, color } = p;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      noise: { value: noise },
      deep: { value: new THREE.Color(p.base) },
      mid: { value: new THREE.Color(p.middle) },
      ice: { value: new THREE.Color(p.high) },
      glow: { value: new THREE.Color(color) },
      offset: { value: p.offset },
    },
    vertexShader,
    fragmentShader,
  });
  p.sphere = new THREE.Mesh(sphere, mat);
  p.sphere.scale.setScalar(size);
  p.sphere.rotation.z = p.tilt;
  p.world.add(p.sphere);
  halo(p.world, color, 6.8 * size, 0.32);
  const ring = new THREE.Group();
  ring.rotation.set(1.19, 0, p.tilt, 'ZXY');
  p.world.add(ring);
  p.ring = ring;
  const radius = size * 1.59;
  for (const [r, w, a] of [
    [1, 0.008, 0.7],
    [1.035, 0.004, 0.43],
    [0.91, 0.003, 0.34],
    [0.975, 0.014, 0.17],
  ]) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(radius * r, radius * r + w, 192),
      new THREE.MeshBasicMaterial({
        color,
        opacity: a,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    mesh.userData.opacity = a;
    ring.add(mesh);
  }
  // The hit surface spans the gaps between the drawn bands.
  p.hit = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.87, radius * 1.09, 128),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, visible: false }),
  );
  ring.add(p.hit);
  p.radius = radius;
  const particles = [];
  for (let i = 0; i < 2000; i++) {
    const a = random() * Math.PI * 2;
    const r = radius * (i % 5 ? 0.974 + random() * 0.048 : 0.91 + random() * 0.034);
    particles.push(r * Math.cos(a), r * Math.sin(a), 0.015 * (random() - 0.5));
  }
  const dust = new THREE.BufferGeometry();
  dust.setAttribute('position', new THREE.Float32BufferAttribute(particles, 3));
  ring.add(
    new THREE.Points(
      dust,
      new THREE.PointsMaterial({
        color,
        size: 0.017,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  p.orbit = new THREE.Group();
  ring.add(p.orbit);
  const lights = Math.min(p.repo.items.length, maxLights);
  p.lights = Array.from({ length: lights }, (_, i) => {
    const light = new THREE.Group();
    const angle = (2 * Math.PI * i) / lights;
    light.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1, 18, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff9ed }),
    );
    core.scale.setScalar(0.05);
    light.add(core);
    halo(light, color, 0.55, 1);
    p.orbit.add(light);
    return light;
  });
  p.spin = 0.4 * index;
}
function resize() {
  if (!space.clientWidth || !space.clientHeight) return;
  width = space.clientWidth;
  height = space.clientHeight;
  small = window.innerWidth <= 750;
  const ratio = Math.min(devicePixelRatio, 1.65);
  camera.aspect = width / height;
  span = small ? Math.max(13, 8 / camera.aspect) : Math.max(6.6, 14.45 / camera.aspect);
  distance = span / (2 * Math.tan(THREE.MathUtils.degToRad(21)));
  camera.position.z = distance;
  camera.updateProjectionMatrix();
  renderer?.setPixelRatio(ratio);
  renderer?.setSize(width, height, false);
  meteors.width = Math.round(width * ratio);
  meteors.height = Math.round(height * ratio);
  brush.setTransform(ratio, 0, 0, ratio, 0, 0);
  render();
}
function drawMerges() {
  brush.clearRect(0, 0, width, height);
  paths = [];
  const latest = visiblePRs.slice(-3);
  const fade = 1 - zoom;
  byId('cometLabels').style.opacity = fade;
  brush.globalAlpha = fade;
  for (const [index, pr] of historyData.pr.entries()) {
    const tag = tags[index],
      i = latest.indexOf(pr);
    tag.hidden = i < 0 || fade < 0.05;
    if (tag.hidden) continue;
    const on = hovered?.pr === pr;
    // Drift across the full desktop sky. On touch screens give each comet its own lane.
    const slot = width / latest.length;
    const phase = elapsed * 0.54 + i * 2.05;
    const length = Math.min(small ? 110 : 228, slot * (small ? 0.7 : 0.48));
    const flight = ((i + 0.4) / latest.length + elapsed / 48) % 1;
    const x = small ? slot * (i + 0.5) + Math.sin(phase) * Math.min(13, slot * 0.084) : flight * width;
    const y = small
      ? 45 + Math.cos(phase) * 9
      : height * [0.143, 0.106, 0.165][i] + Math.sin(phase + 0.65) * Math.min(23, height * 0.036);
    const angle = [-0.21, -0.08, -0.27][i] + Math.sin(phase) * 0.094;
    const opacity = small ? 1 : Math.min(1, x / 38, (width - x) / 38);
    brush.globalAlpha = fade * opacity;
    tag.style.opacity = opacity;
    tag.classList.toggle('edge', !small && x > width - Math.min(slot * 0.74, 205));
    drawComet(brush, x, y, length, angle, elapsed, index, on);
    paths.push({ x, y, length, angle, pr });
    tag.style.left = x + 'px';
    tag.style.top = y + 'px';
    tag.classList.toggle('active', on);
  }
}
function update() {
  if (!width || selectedMerge) return;
  drawMerges();
  if (!renderer) return;
  const mix = THREE.MathUtils.lerp;
  const z = zoom * zoom * (3 - 2 * zoom);
  const units = span / height;
  const layout = small
    ? [
        [0.3, 0.344],
        [0.697, 0.578],
        [0.294, 0.802],
      ]
    : [
        [0.205, 0.56],
        [0.514, 0.486],
        [0.822, 0.607],
      ];
  const focusX = small ? 0.5 : Math.min(0.32, 0.5 - (panel.offsetWidth + width * 0.04) / (2 * width));
  for (const [i, p] of planets.entries()) {
    const active = zoomed === i;
    const [u, v] =
      planets.length === 1
        ? [0.5, 0.52]
        : planets.length === 2
          ? (small
              ? [
                  [0.35, 0.38],
                  [0.65, 0.74],
                ]
              : [
                  [0.288, 0.55],
                  [0.705, 0.48],
                ])[i]
          : layout[i];
    const baseScale = small ? Math.min(1.04, span * 0.076) : Math.min(1.27, span * 0.128);
    const baseSize =
      p.size *
      baseScale *
      (p.visible.length ? 0.68 + (0.32 * p.visible.length) / p.repo.items.length : 0.32);
    const depth = (small ? 0.35 : 1) * Math.sin(shift) * (1.2 - i) * 1.38 * (1 - z);
    const scale = 1 - depth / distance;
    const radius = mix(
      baseSize,
      active
        ? small
          ? Math.min(span * 0.14, span * camera.aspect * 0.253)
          : Math.min(span * 0.286, span * camera.aspect * 0.161)
        : 0,
      z,
    );
    p.world.visible = !!p.visible.length && radius > 0.01;
    p.world.scale.setScalar(radius / p.size);
    const phase = elapsed * 0.47 + i * 2;
    p.world.position.set(
      (mix(u, active ? focusX : u, z) - 0.5) * span * camera.aspect * scale,
      (0.5 - mix(v, active ? (small ? 0.246 : 0.48) : v, z)) * span * scale + 0.056 * Math.sin(phase),
      depth,
    );
    p.ring.rotation.x = 1.19 + 0.057 * Math.sin(phase) + pitch;
    p.ring.rotation.z = p.tilt + 0.039 * Math.sin(phase) + Math.sin(shift) * 0.1;
    p.sphere.rotation.y = elapsed * 0.04 + shift;
    p.markers = orbitItems(p);
    const n = p.markers.indexOf(selectedCommit);
    const goal =
      n >= 0 ? Math.PI / 2 - (2 * Math.PI * n) / p.lights.length : elapsed * 0.105 + i * 0.45 + shift;
    const delta = goal - p.spin;
    const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
    if (n >= 0) turning = !reduced && active && Math.abs(angle) > 0.002;
    p.spin += angle * (n >= 0 && turning ? 0.175 : 1);
    p.orbit.rotation.z = p.spin;
    p.lights.forEach((light, j) => {
      const isSelected =
        selectedCommit === p.markers[j] || (hovered?.item && hovered.item === p.markers[j]);
      light.scale.setScalar(
        (isSelected ? 1.7 : 1) *
          Math.min(1.6, Math.max(0.62, (units * 91 * p.size) / Math.max(0.01, radius))),
      );
    });
    const bright = hovered?.planet === p && hovered.ring;
    p.ring.children.slice(0, 4).forEach((mesh) => {
      mesh.material.opacity = bright ? Math.min(1, mesh.userData.opacity * 3.6) : mesh.userData.opacity;
    });
  }
  renderer.render(scene, camera);
  if (selectedCommit && z > 0.97) {
    const p = planets[focusIndex];
    const index = p.markers.indexOf(selectedCommit);
    p.lights[index].getWorldPosition(vector).project(camera);
    const cx = ((1 + vector.x) * width) / 2,
      cy = ((1 - vector.y) * height) / 2;
    brush.save();
    brush.globalAlpha = 1;
    brush.translate(cx, cy);
    brush.shadowBlur = 4;
    brush.shadowColor = '#050719';
    brush.strokeStyle = '#fff';
    brush.lineWidth = 1.65;
    for (let i = 0; i < 4; i++) {
      brush.beginPath();
      brush.arc(0, 0, small ? 17 : 22, 0.25, 1.32);
      brush.stroke();
      brush.rotate(Math.PI / 2);
    }
    brush.restore();
  }
  for (const [i, p] of planets.entries()) {
    p.label.hidden = z > 0.04 || !p.visible.length;
    if (p.label.hidden) continue;
    p.world.getWorldPosition(vector);
    vector.y -= p.size * p.world.scale.x + units * (small ? 3 : 9);
    vector.project(camera);
    p.label.style.left = 50 + 50 * vector.x + '%';
    p.label.style.top = Math.min(height - (small ? 45 : 60), height * (1 - vector.y) * 0.5) + 'px';
  }
}
function pick(x, y, touch) {
  for (const path of paths) {
    const { angle, length, pr } = path;
    const dx = x - path.x,
      dy = y - path.y;
    const u = -(dx * Math.cos(angle) + dy * Math.sin(angle)) / length;
    const off = dy * Math.cos(angle) - dx * Math.sin(angle);
    if (
      Math.hypot(dx, dy) < 23 ||
      (u >= 0 && u < 0.97 && Math.abs(off - length * u * (0.035 + 0.115 * u)) < (touch ? 18 : 11))
    )
      return { pr };
  }
  if (!renderer) return null;
  raycaster.setFromCamera({ x: (2 * x) / width - 1, y: 1 - (2 * y) / height }, camera);
  const worlds = planets.filter((p) => p.world.visible);
  const hit = raycaster.intersectObjects(
    worlds.flatMap((p) => [p.sphere, p.hit]),
    false,
  )[0];
  let closest = touch ? 19 : 12;
  let found = null;
  for (const p of worlds) {
    for (const [i, item] of p.markers.entries()) {
      p.lights[i].getWorldPosition(vector);
      if (hit && hit.object !== p.hit && camera.position.distanceTo(vector) > hit.distance + 0.11)
        continue;
      vector.project(camera);
      const d = Math.hypot(x - (width * (1 + vector.x)) / 2, y - (height * (1 - vector.y)) / 2);
      if (d < closest) {
        closest = d;
        found = { planet: p, item };
      }
    }
  }
  if (found || !hit) return found;
  const planet = worlds.find((p) => p.sphere === hit.object || p.hit === hit.object);
  return { planet, ring: planet.hit === hit.object };
}
function pointer(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}
function clearHover() {
  hovered = null;
  detail.hidden = true;
  canvas.style.cursor = '';
}
function hintFor(target, x, y) {
  clearHover();
  if (!target) return;
  hovered = target;
  canvas.style.cursor = 'pointer';
  if (target.pr) return;
  const p = target.planet;
  const small = document.createElement('small');
  small.textContent = p.name + '  ·  ' + (target.item ? formatDay(target.item) : p.count.textContent);
  const text = target.item
    ? target.item.title
    : target.ring
      ? 'Browse commit history →'
      : 'Explore project →';
  detail.replaceChildren(small, text);
  detail.style.setProperty('--accent', p.color);
  detail.hidden = false;
  detail.style.left = Math.min(width - detail.offsetWidth - 8, Math.max(8, x + 17)) + 'px';
  detail.style.top = Math.min(height - detail.offsetHeight - 8, Math.max(8, y + 19)) + 'px';
}
canvas.onpointerdown = (e) => {
  const { x, y } = pointer(e);
  drag = { x, y, shift, pitch, target: pick(x, y, e.pointerType === 'touch') };
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  const { x, y } = pointer(e);
  if (!drag) {
    if (e.pointerType !== 'touch' && !playing) {
      hintFor(pick(x, y, false), x, y);
      render();
    }
    return;
  }
  if (Math.hypot(x - drag.x, y - drag.y) < 6) return;
  clearHover();
  shift = drag.shift + (x - drag.x) * 0.006;
  pitch = THREE.MathUtils.clamp(drag.pitch + (y - drag.y) * 0.003, -0.4, 0.21);
  render();
};
canvas.onpointerleave = clearHover;
canvas.onpointercancel = () => {
  drag = null;
  clearHover();
};
canvas.onpointerup = (e) => {
  if (!drag) return;
  const { x, y } = pointer(e);
  const clicked = Math.hypot(x - drag.x, y - drag.y) < 6;
  const target = drag.target;
  drag = null;
  clearHover();
  if (!clicked) return;
  if (!target) return closePanel();
  if (target.pr) return showMerge(target.pr);
  const index = planets.indexOf(target.planet);
  if (target.item) openPanel(index, 'commit', target.item);
  else openPanel(index, target.ring ? 'history' : 'overview');
};
if (banner) {
  const sky = byId('skyArt');
  sky.decode().then(() => {
    const frame = document.createElement('canvas');
    frame.width = 1152;
    frame.height = 384;
    const ctx = frame.getContext('2d');
    window.drawFrame = (time) => {
      drawSky(
        ctx,
        sky,
        time,
        allProjects.slice(0, slots).map((repo) => repo.items.length),
        historyData.pr,
      );
      return frame.toDataURL('image/png');
    };
  });
} else {
  showGuide();
  initMap();
  selectPage(0);
  resize();
  if (location.hash === '#pulls' && visiblePRs.length) showMerge(visiblePRs.at(-1));
}
let last = performance.now();
function tick(now) {
  if (now - last < 1000 / 40) {
    requestAnimationFrame(tick);
    return;
  }
  const delta = (now - last) / 1000;
  const dt = Math.min(0.1, delta);
  last = now;
  const moving = !paused && !hovered && !drag && panel.hidden && !pass.open;
  if (moving && !playing && !reduced && speech.hidden && !document.hidden) {
    nextJoke -= Math.min(delta,1);
    if (nextJoke <= 0) tellJoke();
  }
  if (moving) {
    elapsed += dt;
    if (playing) {
      progress += (dt * days) / 13;
      const next = Math.min(days, Math.floor(progress));
      if (next !== Number(slider.value)) setDay(next);
      if (next === days) {
        playing = false;
        progress = 0;
      }
    }
  }
  if (focusIndex !== -1 && zoomed !== focusIndex) {
    zoomed = focusIndex;
    zoom = 0;
  }
  const target = focusIndex < 0 ? 0 : 1;
  const step = reduced ? 1 : Math.min(dt * 2.05, 1);
  const changing = target !== zoom;
  if (changing) zoom += Math.sign(target - zoom) * Math.min(step, Math.abs(target - zoom));
  if (zoom === 0 && target === 0) zoomed = -1;
  if (moving || changing || (selectedCommit && turning)) render();

  requestAnimationFrame(tick);
}
if (!banner) requestAnimationFrame(tick);
