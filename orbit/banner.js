import * as THREE from 'three';
import { drawPilot } from './pilot.js';
import { starField } from './sky.js';
import { drawComet } from './comets.js';
import { historyData } from './data.js';
import { vertexShader, fragmentShader, noise, planetStyles } from './planets.js';

const tau = 2 * Math.PI;
const phone = window.innerWidth <= 680;
const W = phone ? 640 : 1080,
  H = phone ? 708 : 520;
function layer(width = W, height = H) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}
const sky = layer(),
  screen = layer(),
  star = new Image();
const ctx = screen.getContext('2d', { alpha: false });
let dustSeed = 10029;
const rand = () => {
  dustSeed = (Math.imul(dustSeed, 1664525) + 1013904223) >>> 0;
  return dustSeed / 4294967296;
};
const positions = phone
  ? [
      [162, 217, 86, 0.32],
      [461, 353, 84, -0.29],
      [163, 477, 69, 0.23],
    ]
  : [
      [196, 240, 103, 0.31],
      [553, 194, 87, -0.31],
      [894, 249, 77, 0.25],
    ];
const planes = positions.slice(0, historyData.commits.length).map(([x, y, r, tilt], i) => {
  const repo = historyData.commits[i];
  const theme = planetStyles[i];
  return {
    ...theme,
    x,
    y,
    r,
    tilt,
    name: repo.name === 'finpay-recon-platform' ? 'FinPay' : repo.name,
    count: repo.items.length,
    orb: r * 1.61,
    flatten: [0.36, 0.4, 0.37][i],
  };
});
const pilot = [false, true].map((wave) => {
  const c = layer(48, 48);
  drawPilot(c, wave);
  return c;
});
const prs = historyData.pr.slice(-3);
const text = (c, s, x, y, font, color, align = 'center') => {
  c.save();
  c.font = font;
  c.textAlign = align;
  c.fillStyle = color;
  c.fillText(s, x, y, phone ? 285 : 324);
  c.restore();
};
function shine(c, x, y, r, color, intensity) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha *= intensity;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [offset, alpha] of [
    [0, 'ff'],
    [0.1, 'cd'],
    [0.3, '61'],
    [0.65, '16'],
    [1, '00'],
  ])
    g.addColorStop(offset, color + alpha);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function sparkle(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -size);
  for (let n = 0; n < 4; n++) {
    c.quadraticCurveTo(size * 0.07, -size * 0.07, size, 0);
    c.rotate(Math.PI * 0.5);
  }
  c.fill();
  c.restore();
}
function renderGlobes() {
  const gl = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  gl.setSize(512, 512);
  const cam = new THREE.PerspectiveCamera((2 * Math.atan(1.035 / 6) * 180) / Math.PI, 1, 0.1, 20);
  cam.position.set(0, 0, 6);
  const geo = new THREE.SphereGeometry(1, 100, 90);
  for (const [i, p] of planes.entries()) {
    const scene = new THREE.Scene();
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        noise: { value: noise },
        deep: { value: new THREE.Color(p.base) },
        mid: { value: new THREE.Color(p.middle) },
        ice: { value: new THREE.Color(p.high) },
        glow: { value: new THREE.Color(p.color) },
        offset: { value: i * 11.3 + 0.8 },
      },
      vertexShader,
      fragmentShader,
    });
    const body = new THREE.Mesh(geo, mat);
    body.rotation.z = -p.tilt;
    scene.add(body);
    gl.render(scene, cam);
    p.globe = layer(512, 512);
    p.globe.getContext('2d').drawImage(gl.domElement, 0, 0);
    mat.dispose();
  }
  geo.dispose();
  gl.dispose();
}
function coord(p, a, k = 1) {
  const x = p.orb * Math.cos(a) * k,
    y = p.orb * p.flatten * Math.sin(a) * k;
  return [
    p.x + x * Math.cos(p.tilt) - y * Math.sin(p.tilt),
    p.y + x * Math.sin(p.tilt) + y * Math.cos(p.tilt),
  ];
}
function rings(c, p, front) {
  const from = front ? 0 : Math.PI;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [scale, alpha, width] of [
    [1, 0.1, 7],
    [1, 0.67, 0.9],
    [0.91, 0.27, 0.7],
    [1.05, 0.47, 0.75],
    [0.973, 0.52, 0.55],
  ]) {
    c.beginPath();
    c.ellipse(p.x, p.y, p.orb * scale, p.orb * p.flatten * scale, p.tilt, from, from + Math.PI);
    c.strokeStyle = p.color;
    c.lineWidth = width;
    c.globalAlpha = alpha;
    c.stroke();
  }
  for (let i = 0; i < 2200; i++) {
    const [x, y] = coord(
      p,
      from + Math.PI * rand(),
      1 + 0.087 * (rand() - rand()) + (i % 7 === 0 ? 0.08 : 0),
    );
    c.fillStyle = i % 3 ? p.color : '#fff6da';
    c.globalAlpha = 0.12 + 0.52 * rand();
    const k = 0.25 + rand() ** 4 * 1.12;
    c.fillRect(x, y, k, k);
  }
  c.restore();
}
function buildBackground() {
  const c = sky.getContext('2d');
  c.fillStyle = '#070a20';
  c.fillRect(0, 0, W, H);
  c.drawImage(star, 0, 0, W, H);
  const fade = c.createLinearGradient(0, 0, 0, H);
  fade.addColorStop(0, '#0704228c');
  fade.addColorStop(0.33, '#110d3025');
  fade.addColorStop(0.66, '#16103618');
  fade.addColorStop(1, '#02061bf5');
  c.fillStyle = fade;
  c.fillRect(0, 0, W, H);
  for (const p of planes) {
    shine(c, p.x - p.r * 0.2, p.y - p.r * 0.4, p.r * 2.1, p.middle, 0.7);
    rings(c, p, false);
    c.save();
    c.shadowColor = p.color;
    c.shadowBlur = 14;
    c.drawImage(p.globe, p.x - p.r * 1.02, p.y - p.r * 1.02, p.r * 2.04, p.r * 2.04);
    c.restore();
    rings(c, p, true);
    c.save();
    c.shadowBlur = 8;
    c.shadowColor = '#000317';
    c.lineJoin = 'round';
    const yy = p.y + p.r + (phone ? 32 : 33);
    text(
      c,
      p.name,
      p.x,
      yy,
      phone
        ? '700 29px "Segoe UI", "Liberation Sans", sans-serif'
        : '650 24px "Segoe UI", "Liberation Sans", sans-serif',
      '#f8f7ff',
    );
    text(
      c,
      p.count + (p.count === 1 ? ' commit' : ' commits'),
      p.x,
      yy + (phone ? 26 : 23),
      phone
        ? 'bold 21px Consolas, "Liberation Mono", monospace'
        : 'bold 17px Consolas, "Liberation Mono", monospace',
      p.color,
    );
    c.restore();
  }
  const total = historyData.commits.reduce((n, v) => n + v.items.length, 0);
  if (!phone) {
    c.save();
    c.translate(44, H - 52);
    c.strokeStyle = '#a9dfff';
    c.fillStyle = '#bbf5ff';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, 0, 13, 5, -0.45, 0, tau);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, 3.1, 0, tau);
    c.fill();
    text(
      c,
      total + ' commits',
      24,
      6,
      '600 19px "Segoe UI", "Liberation Sans", sans-serif',
      '#d6ecff',
      'left',
    );
    c.translate(160, 0);
    c.strokeStyle = '#dab4ff';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-6, -4);
    c.lineTo(-6, 6);
    c.moveTo(-6, -4);
    c.bezierCurveTo(-6, 4, 4, 0, 6, 6);
    c.stroke();
    for (const [x, y] of [
      [-6, -7],
      [-6, 9],
      [7, 8],
    ]) {
      c.beginPath();
      c.arc(x, y, 3, 0, tau);
      c.stroke();
    }
    text(
      c,
      historyData.pr.length + (historyData.pr.length === 1 ? ' merged PR' : ' merged PRs'),
      24,
      6,
      '600 19px "Segoe UI", "Liberation Sans", sans-serif',
      '#ecdfff',
      'left',
    );
    c.restore();
  }
}
function commits(c, p, i, t) {
  const n = Math.min(35, p.count);
  for (let j = 0; j < n; j++) {
    const a = tau * (j / n + [1, 1, 2][i] * t + 0.017 + i * 0.104);
    const [x, y] = coord(p, a);
    const d = Math.hypot(x - p.x, y - p.y);
    const back = Math.sin(a) < 0;
    if (back && d < p.r - 1) continue;
    const opacity = back ? Math.min(0.82, (d - p.r + 1) / 10) : 1;
    c.save();
    c.globalAlpha = Math.max(0, opacity);
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      c.ellipse(p.x, p.y, p.orb, p.orb * p.flatten, p.tilt, a - 0.12 / (1 + k), a);
      c.strokeStyle = p.color + (k ? 'a0' : '44');
      c.lineWidth = k ? 2.4 : 1.7;
      c.stroke();
    }
    shine(c, x, y, 17, p.color, 0.98);
    c.fillStyle = '#fffcef';
    c.beginPath();
    c.arc(x, y, (3.9 + 0.85 * Math.sin(a)) * (phone ? 1.08 : 1), 0, tau);
    c.fill();
    c.restore();
  }
}
function meteors(c, t) {
  const period = W + (phone ? 290 : 164);
  for (const [i, pr] of prs.entries()) {
    const name =
      pr.repo === 'ebiten' ? 'Ebitengine' : pr.repo === 'WebGAL_Terre' ? 'WebGAL' : pr.repo;
    const key = name + ' #' + pr.number;
    let x = ((t + (phone ? 0.182 : 0.116) + i / prs.length) % 1) * period - 70;
    const y =
      (phone ? 62 : 63) + (phone ? 13 : 15) * Math.sin(tau * (t + i * 0.382) + 1.4) - 12 * (x / W);
    const angle = -0.105 + 0.06 * Math.cos(tau * (t + i * 0.382));
    drawComet(c, x, y, phone ? 145 : 174, angle, t * 15.36, i, false);
    c.save();
    c.font = (phone ? 'bold 21px' : 'bold 17px') + ' "Segoe UI", "Liberation Sans", sans-serif';
    const w = Math.min(c.measureText(key).width, phone ? 224 : 280);
    c.globalAlpha = Math.max(0, Math.min(1, (x + 4) / 30, (W - x - w - 18) / 30));
    c.shadowColor = '#02071b';
    c.shadowBlur = 7;
    c.fillStyle = ['#ead7ff', '#ffd8ee', '#c1edff'][i];
    c.fillText(key, x + 23, y + 6, w);
    c.restore();
  }
}
const jokes = [
  'My favorite Git command? Fetch.',
  'It works on my planet.',
  'My first commit was a little ruff.',
  'I put the husky in pre-commit.',
];
const sparkles = Array.from({ length: phone ? 36 : 58 }, () => [
  rand() * W,
  rand() * (H - 69),
  0.5 + rand() ** 2 * 3.75,
  rand(),
  1 + Math.floor(rand() * 3),
]);
function canine(c, t) {
  const time = t * jokes.length,
    progress = time % 1,
    line = jokes[Math.floor(time) % jokes.length];
  const size = phone ? 104 : 97;
  const px = W - size - (phone ? 18 : 24),
    py = H - size - 12 + Math.round(4 * Math.sin(t * tau * 3));
  c.save();
  c.imageSmoothingEnabled = false;
  const wave = (t * 8) % 1 < 0.36;
  shine(c, px + size * 0.5, py + size * 0.54, size * 0.8, '#398efb', 0.42);
  c.drawImage(pilot[wave ? 1 : 0], px, py, size, size);
  c.globalAlpha = Math.min(1, (1 - progress) * 16);
  c.translate(px - 12, H - 57 + (phone ? -4 : 0));
  c.fillStyle = '#fff8e7';
  c.font = phone
    ? 'bold 24px Consolas, "Liberation Mono", monospace'
    : 'bold 19px Consolas, "Liberation Mono", monospace';
  const bw = Math.ceil(c.measureText(line).width) + 38,
    bh = phone ? 57 : 49;
  c.shadowColor = '#79c5fb';
  c.shadowOffsetY = 4;
  c.beginPath();
  c.roundRect(-bw, -bh / 2, bw, bh, 10);
  c.fill();
  c.shadowOffsetY = 0;
  c.beginPath();
  c.moveTo(-1, -9);
  c.lineTo(12, 1);
  c.lineTo(-1, 10);
  c.closePath();
  c.fill();
  c.textAlign = 'center';
  c.fillStyle = '#0c1936';
  c.fillText(line, -bw / 2, phone ? 8 : 6);
  c.restore();
}
window.prepare = async () => {
  star.src = starField();
  await star.decode();
  renderGlobes();
  buildBackground();
};
window.frame = (t) => {
  ctx.drawImage(sky, 0, 0);
  for (const [x, y, r, q, s] of sparkles) {
    if (planes.some((p) => Math.hypot(x - p.x, y - p.y) < p.r + 10)) continue;
    const f = (0.5 + 0.5 * Math.sin((q + s * t) * tau)) ** 3;
    if (f < 0.12) continue;
    shine(ctx, x, y, 3 * r, q > 0.7 ? '#ffbc83' : '#93abff', 0.6 * f);
    sparkle(ctx, x, y, r * f, q > 0.7 ? '#ffe7ad' : '#f3faff');
  }
  meteors(ctx, t);
  planes.forEach((p, i) => commits(ctx, p, i, t));
  canine(ctx, t);
  return screen.toDataURL('image/png').split(',')[1];
};
