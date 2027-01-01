const palettes = [
  ['#7955ff', '#deabff'],
  ['#bb43a5', '#ffb3e8'],
  ['#7153ef', '#94ecff'],
];

export function drawComet(ctx, x, y, length, radians, t, index, active) {
  const [plasma, light] = palettes[index % palettes.length];
  const phase = index * 2.4;
  const radius = Math.min(17, 11 + length / 32) + (active ? 3 : 0);
  const intensity = ctx.globalAlpha * (active ? 1 : 0.83);
  const center = (u) => length * u * (0.035 + 0.115 * u);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(radians);
  ctx.globalCompositeOperation = 'lighter';

  // The outer strands drift apart as the gas cools behind the nucleus.
  const trail = ctx.createLinearGradient(0, 0, -length, 0);
  trail.addColorStop(0, '#fffaff');
  trail.addColorStop(0.13, light);
  trail.addColorStop(0.45, plasma + 'ae');
  trail.addColorStop(1, plasma + '00');
  ctx.strokeStyle = trail;
  ctx.lineCap = 'round';
  for (let i = -3; i < 10; i++) {
    const offset = i < 0 ? 0 : Math.sin(i * 4.8) * 0.42;
    ctx.globalAlpha = intensity * (i < 0 ? [0.065, 0.15, 0.35][i + 3] : 0.42);
    ctx.lineWidth = i < 0 ? radius * [1.55, 0.75, 0.28][i + 3] : 0.55 + 0.12 * (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let j = 1; j <= 32; j++) {
      const u = j / 32;
      const ripple = Math.sin(12 * u - t * 2.7 + phase + i) * Math.min(1, u * 5);
      const drift = offset * radius * Math.sin(Math.PI * u) * (1 + 0.45 * ripple);
      ctx.lineTo(-length * u, center(u) + drift + ripple * (i < 0 ? 0.3 : 1.2));
    }
    ctx.stroke();
  }

  // Staggered phases keep the dust flowing continuously even at low frame rates.
  for (let i = 0; i < 62; i++) {
    const k = i * 2.4 + phase;
    const u = (i * 0.618034 + t * (0.21 + 0.08 * Math.cos(k))) % 1;
    const dy = Math.sin(k) * (0.3 + 0.7 * Math.cos(k * 8)) * radius * (0.4 + 1.15 * u);
    ctx.globalAlpha = intensity * Math.sin(Math.PI * u) * (1 - u);
    ctx.fillStyle = i % 3 ? light : '#fffaff';
    ctx.beginPath();
    ctx.arc(-length * u, center(u) + dy, i % 7 ? 0.56 : 1.05, 0, 2 * Math.PI);
    ctx.fill();
  }

  const reach = radius * 2.9;
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
  halo.addColorStop(0, '#ffffff');
  halo.addColorStop(0.09, light);
  halo.addColorStop(0.24, plasma + 'b3');
  halo.addColorStop(0.55, plasma + '36');
  halo.addColorStop(1, plasma + '00');
  ctx.globalAlpha = intensity;
  ctx.fillStyle = halo;
  ctx.fillRect(-reach, -reach, reach * 2, reach * 2);
  ctx.strokeStyle = active ? '#ffffff' : light + 'ce';
  ctx.lineWidth = active ? 1.5 : 1;
  for (const start of [0, Math.PI]) {
    const angle = start + phase + t * (active ? 1.4 : 0.4);
    ctx.beginPath();
    ctx.arc(0, 0, radius, angle, angle + 2.32);
    ctx.stroke();
  }

  ctx.rotate(-radians + 0.12);
  const tip = radius * (0.83 + 0.08 * Math.sin(t * 3 + phase));
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(tip, 0);
  for (let i = 0; i < 4; i++) {
    ctx.bezierCurveTo(2, 1, 1, 2, 0, tip);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fill();
  ctx.restore();
}
