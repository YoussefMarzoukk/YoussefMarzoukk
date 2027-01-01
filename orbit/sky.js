// A seeded field keeps the same dust lanes and stars throughout a replay.
export function starField() {
  const canvas = document.createElement('canvas');
  const w = (canvas.width = 1600),
    h = (canvas.height = 960);
  const ctx = canvas.getContext('2d');
  let seed = 370;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const grid = Float32Array.from({ length: 256 * 256 }, rand);
  const mix = (a, b, t) => a + (b - a) * t;
  const at = (x, y) => grid[(x & 255) + ((y & 255) << 8)];
  function cloud(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y);
    let u = x - i,
      v = y - j;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
  }
  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h;
      const band = v - 0.81 + 0.7 * u + 0.094 * Math.sin(8 * u + 1.2);
      const a = u * 6,
        b = band * 9;
      const d = cloud(a, b);
      let f = 0;
      for (let n = 1, weight = 0.56; n <= 64; n *= 2.13, weight *= 0.49) {
        f += weight * (cloud(n * (a + 1.5 * d), n * (b + 0.8 * d)) - 0.43);
      }
      const narrow = band + 0.17 * (d - 0.5) + 0.1 * f;
      const mist = Math.exp(-6 * band * band);
      const light = Math.max(0, 0.19 + f) * (0.14 * mist + 0.65 * Math.exp(-50 * narrow * narrow));
      const highlight = Math.max(0, f - 0.18) * Math.exp(-115 * narrow * narrow);
      const idx = (y * w + x) * 4;
      image.data[idx] = 3 + light * (74 + 125 * u) + highlight * 350;
      image.data[idx + 1] = 7 + light * (102 - 49 * u) + highlight * 248;
      image.data[idx + 2] = 21 + light * 215 + mist * 6 + highlight * 150;
      image.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  for (let i = 0; i < 9900; i++) {
    const x = rand() * w,
      band = 0.81 - (0.7 * x) / w - 0.094 * Math.sin((8 * x) / w + 1.2);
    const y = (i < 5900 ? band + 0.23 * (rand() + rand() + rand() - 1.5) : rand()) * h;
    const size = i < 9750 ? rand() ** 4 * 1.35 + 0.35 : 1.2 + 1.4 * rand();
    ctx.globalAlpha = 0.12 + 0.82 * rand() ** 2;
    ctx.fillStyle = ['#a7c5ff', '#ffdaa5', '#cfd1ff', '#f9feff'][i % 4];
    ctx.fillRect(x, y, size, size);
    if (i > 9840) {
      ctx.globalAlpha = 0.55;
      ctx.fillRect(x - 3, y + 1, 8, 0.8);
      ctx.fillRect(x + 1, y - 3, 0.8, 8);
    }
  }
  return canvas.toDataURL();
}
