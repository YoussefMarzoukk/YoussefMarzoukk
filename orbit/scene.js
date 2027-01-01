// All dimensions use a 1152 by 384 design grid, shared by the profile animation and the observatory.
const alphabet = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [65, 99, 85, 73, 65, 65, 65],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [65, 65, 65, 73, 85, 85, 34],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  a: [0, 0, 14, 1, 15, 17, 15],
  b: [16, 16, 30, 17, 17, 17, 30],
  c: [0, 0, 15, 16, 16, 16, 15],
  d: [1, 1, 15, 17, 17, 17, 15],
  e: [0, 0, 14, 17, 31, 16, 15],
  f: [3, 4, 15, 4, 4, 4, 4],
  g: [0, 0, 15, 17, 17, 17, 15, 1, 14],
  h: [16, 16, 30, 17, 17, 17, 17],
  i: [2, 0, 6, 2, 2, 2, 7],
  j: [1, 0, 1, 1, 1, 1, 1, 1, 6],
  k: [16, 16, 17, 18, 28, 18, 17],
  l: [6, 2, 2, 2, 2, 2, 7],
  m: [0, 0, 118, 73, 73, 73, 73],
  n: [0, 0, 30, 17, 17, 17, 17],
  o: [0, 0, 14, 17, 17, 17, 14],
  p: [0, 0, 30, 17, 17, 17, 30, 16, 16],
  q: [0, 0, 15, 17, 17, 17, 15, 1, 1],
  r: [0, 0, 11, 12, 8, 8, 8],
  s: [0, 0, 15, 16, 14, 1, 30],
  t: [4, 4, 15, 4, 4, 4, 3],
  u: [0, 0, 17, 17, 17, 17, 15],
  v: [0, 0, 17, 17, 17, 10, 4],
  w: [0, 0, 65, 65, 73, 85, 34],
  x: [0, 0, 17, 10, 4, 10, 17],
  y: [0, 0, 17, 17, 17, 17, 15, 1, 14],
  z: [0, 0, 31, 2, 4, 8, 31],
};

function pixelType(ctx, text, x, y, size, color, weight = 0) {
  ctx.fillStyle = color;
  for (const letter of text) {
    const rows = alphabet[letter];
    const width = letter === ' ' ? 3 : Math.max(...rows).toString(2).length;
    rows.forEach((row, i) => {
      for (let j = 0; j < width; j++) {
        if (row & (1 << (width - 1 - j))) ctx.fillRect(x + j * size, y + i * size, size + weight, size);
      }
    });
    x += (width + 1) * size + weight;
  }
  return x;
}

function beacon(ctx, x, y, color, radius) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, '#ffffff');
  light.addColorStop(0.18, color);
  light.addColorStop(1, color + '00');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

const projectColors = ['#5eeaff', '#ffb769', '#a49aff'];
const windows = [
  { x: 437, y: 343 },
  { x: 592, y: 278 },
  { x: 713, y: 315 },
];
const pi = Math.PI * 2;

// Keep the flight paths clear of the name, crescent and astronaut.
const fleet = [
  {
    color: '#56deff',
    wide: [249, 229, 88],
    hull: [
      '.ww..............',
      '..awb............',
      '...swwb...ww.....',
      '.bwwwwwwbcacw....',
      'awaaawwwwwwwwwww.',
      '.bssswwwsssbb....',
      '...bwwasb........',
      '..swasb..........',
      '.aab.............',
    ],
  },
  {
    color: '#d894ff',
    wide: [512, 156, 54],
    hull: [
      '...aw............',
      '..baww.....a.....',
      '..bsswwwbbwcw....',
      '.wwwwwwwwwcaaw...',
      'saaawwswsswwwwww.',
      '.bsswwwwwwsssb...',
      '...bwwaaab.......',
      '..awwssb.........',
      '..asb............',
    ],
  },
  {
    color: '#ffaf50',
    wide: [756, 48, 64],
    hull: [
      '....a............',
      '....swwwwwww.....',
      '..aawwwwwccwwa...',
      '.bsswwwwcwwwcwaa.',
      'awwwwawwcwccwwaaa',
      '.bsswswwwcccwaa..',
      '..aawswwwwwss....',
      '....sawssss......',
      '....a............',
    ],
  },
];

function ship(ctx, craft, x, y, phase) {
  const { color, hull } = craft;
  const palette = { w: '#fffbeb', b: '#172750', s: '#819acd', c: '#19608a', a: color };
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(-0.19 + 0.075 * Math.sin(phase * 2));
  const bend = 10 * Math.cos(phase * 2);
  const trail = ctx.createLinearGradient(-93, 0, -15, 0);
  trail.addColorStop(0, color + '00');
  trail.addColorStop(0.8, color);
  trail.addColorStop(1, '#fff9d9');
  ctx.strokeStyle = trail;
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.quadraticCurveTo(-54, 0, -93, bend);
  ctx.lineWidth = 6;
  ctx.globalAlpha = 0.19;
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.94;
  ctx.stroke();
  ctx.fillStyle = color;
  for (let i = 0; i < 9; i++) {
    const t = ((phase / pi) * 2 + i / 9) % 1;
    const px = Math.round(-15 - 78 * t);
    const py = Math.round(bend * t * t + (4 + 6 * t) * Math.sin(i * 8));
    ctx.globalAlpha = 1 - t;
    ctx.fillRect(px, py, 2, 2);
    if (i % 3 === 0) {
      ctx.fillRect(px - 2, py, 6, 1);
      ctx.fillRect(px, py - 2, 1, 6);
    }
  }
  ctx.globalAlpha = 1;
  beacon(ctx, -17, 0, color, 10 + 2 * Math.cos(phase * 6));
  ctx.globalCompositeOperation = 'source-over';
  hull.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue;
      ctx.fillStyle = palette[row[i]];
      ctx.fillRect(i * 2 - 17, j * 2 - 9, 2.25, 2.25);
    }
  });
  ctx.restore();
}

export function drawSky(ctx, image, seconds, counts, requests) {
  ctx.drawImage(image, 0, 0, 1152, 384);
  const angle = (pi * seconds) / 8;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 44; i++) {
    const x = (i * 457 + 33) % 955;
    const y = 8 + ((i * 139) % Math.max(10, 234 - Math.floor(0.116 * x)));
    const f = Math.pow(0.5 + 0.5 * Math.cos(angle * (2 + (i % 4)) + i * 34), 5);
    if (x < 630 && y > 42 && y < 214) continue;
    ctx.globalAlpha = 0.14 + f * 0.75;
    ctx.fillStyle = i % 4 ? '#abdfff' : '#ffdfb2';
    ctx.fillRect(x, y, 2, 2);
    if (i % 3 === 0 && f > 0.15) {
      const h = 1 + Math.round(4 * f);
      ctx.fillRect(x - h, y, 2 * h + 2, 1);
      ctx.fillRect(x, y - h, 1, h * 2 + 2);
      beacon(ctx, x, y, '#568bff', 8 * f);
    }
  }
  ctx.globalAlpha = 1;
  counts.forEach((count, idx) => {
    const { x, y } = windows[idx];
    const columns = [6, 5, 7][idx];
    for (let j = 0; j < Math.min(42, count); j++) {
      const px = x + ((j % columns) - Math.floor(columns / 2)) * 5;
      const py = y + Math.floor(j / columns) * 6;
      const intensity = 0.5 + 0.5 * Math.sin(angle * 3 - j * 0.58 + idx);
      ctx.globalAlpha = 0.43 + 0.55 * intensity;
      ctx.fillStyle = projectColors[idx];
      ctx.fillRect(px, py, 3, 2);
      beacon(ctx, px + 1, py, projectColors[idx], 3 + intensity * 3);
    }
  });
  ctx.globalAlpha = 0.95;
  for (const [x, y] of [
    [596, 218],
    [716, 243],
    [801, 244],
    [202, 320],
    [483, 306],
  ]) {
    const pulse = Math.pow(0.5 + 0.5 * Math.sin(angle * 4 + x), 6);
    beacon(ctx, x, y, '#ff6026', 2 + 6 * pulse);
  }
  for (let i = Math.max(0, requests.length - fleet.length); i < requests.length; i++) {
    const slot = i % fleet.length;
    const craft = fleet[slot];
    const [cx, cy, drift] = craft.wide;
    const phase = angle + slot * 1.7;
    const x = cx + drift * Math.sin(phase);
    const y = cy + 8 * Math.cos(phase * 2) - 0.1 * (x - cx);
    ship(ctx, craft, x, y, phase);
  }
  ctx.globalAlpha = 1;
  // Passing glint across the helmet glass.
  const flash = Math.pow(Math.max(0, Math.cos(angle)), 26);
  if (flash > 0.01) {
    ctx.globalAlpha = flash;
    beacon(ctx, 847, 122, '#8ce6ff', 16);
    ctx.fillStyle = '#d3ffff';
    ctx.fillRect(846, 112, 2, 20);
    ctx.fillRect(837, 121, 20, 2);
  }
  ctx.restore();
  pixelType(ctx, 'Youssef Marzouk', 52, 69, 6, '#233562', 3);
  pixelType(ctx, 'Youssef Marzouk', 52, 64, 6, '#f4f4ec', 3);
  const end = pixelType(ctx, 'Software Engineer', 53, 128, 3, '#85e5ff', 1);
  if (Math.sin(angle * 6 + 0.6) > 0) {
    ctx.fillStyle = '#98ecff';
    ctx.fillRect(end + 4, 147, 13, 3);
  }
  const arrowShift = Math.round(2 * Math.sin(angle * 3));
  ctx.fillStyle = '#ffba69';
  for (let i = 0; i < 4; i++) ctx.fillRect(53 + arrowShift + i * 3, 187 + i * 2, 3, 15 - i * 4);
  pixelType(ctx, 'Explore orbit', 78, 184, 3, '#ffcb8a');
}
