const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const esbuild = require('esbuild');
const { chromium } = require('playwright');
const sharp = require('sharp');

fs.mkdirSync('site', { recursive: true });
function bundle(entry) {
  return esbuild.buildSync({
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    minify: true,
    write: false,
    target: 'es2020',
    legalComments: 'inline',
  }).outputFiles[0].text;
}
function writeSite() {
  const license = fs.readFileSync(
    path.join(path.dirname(require.resolve('three')), '../LICENSE'),
    'utf8',
  );
  const image = 'data:image/png;base64,' + fs.readFileSync('Alexandria.png').toString('base64');
  const html = fs
    .readFileSync('template.html', 'utf8')
    .replace('__ART__', () => image)
    .replace('__APP__', () => '/*\n' + license + '\n*/\n' + bundle('orbit.js'));
  fs.writeFileSync('site/index.html', html);
}
async function render() {
  writeSite();
  if (process.argv.includes('--site')) return;
  const browser = await chromium.launch({
    channel: process.env.ORBIT_BROWSER || undefined,
    headless: true,
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1152, height: 384 } });
    page.on('pageerror', (error) => console.error(error.message));
    await page.goto(pathToFileURL(path.resolve('site/index.html')).href + '#banner', {
      waitUntil: 'commit',
    });
    await page.waitForFunction(() => !!window.drawFrame, null, { timeout: 60000 });
    const count = Number(process.env.ORBIT_FRAMES || 80);
    const frames = [];
    for (let i = 0; i < count; i++) {
      const url = await page.evaluate((t) => window.drawFrame(t), (8 * i) / count);
      const png = Buffer.from(url.split(',')[1], 'base64');
      frames.push(await sharp(png).removeAlpha().raw().toBuffer());
    }
    const raw = { width: 1152, height: 384 * count, channels: 3, pageHeight: 384 };
    const output = await sharp(Buffer.concat(frames), { raw })
      .gif({
        delay: Math.round(8000 / count),
        loop: 0,
        colours: 256,
        dither: 0.4,
        effort: 6,
        interPaletteMaxError: 256,
      })
      .toFile('site/alexandria.gif');
    const check = await sharp('site/alexandria.gif', { animated: true }).metadata();
    if (check.pages !== count) throw new Error('Missing animation frames');
    console.log('Banner', output.size, 'bytes', check.pages, 'frames');
  } finally {
    await browser.close();
  }
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
