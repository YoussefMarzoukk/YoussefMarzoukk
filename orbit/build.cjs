const fs = require('node:fs');
const path = require('node:path');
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

async function renderBanner(browser, script, file, width, height) {
  const count = Number(process.env.ORBIT_FRAMES || 192);
  const page = await browser.newPage({ viewport: { width, height } });
  const frames = [];
  try {
    await page.addScriptTag({ content: script });
    await page.evaluate(() => window.prepare());
    for (let i = 0; i < count; i++) {
      const png = await page.evaluate((t) => window.frame(t), i / count);
      frames.push(
        await sharp(Buffer.from(png, 'base64'))
          .resize(width, height, { fit: 'fill' })
          .removeAlpha()
          .raw()
          .toBuffer(),
      );
    }
  } finally {
    await page.close();
  }

  const raw = { width, height: height * count, channels: 3, pageHeight: height };
  const output = await sharp(Buffer.concat(frames), { raw })
    .gif({
      delay: Math.round(15360 / count),
      loop: 0,
      colours: 256,
      dither: 0,
      effort: 2,
      interFrameMaxError: 9,
      interPaletteMaxError: 256,
    })
    .toFile(file);
  const check = await sharp(file, { animated: true }).metadata();
  if (check.pages !== count || check.width !== width || check.pageHeight !== height) {
    throw new Error('Unexpected banner dimensions or frame count for ' + file);
  }
  console.log(file, output.size, 'bytes', check.pages, 'frames');
}

async function render() {
  writeSite();
  if (process.argv.includes('--site')) return;
  const script = bundle('banner.js');
  const browser = await chromium.launch({
    channel: process.env.ORBIT_BROWSER || undefined,
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    await renderBanner(browser, script, 'site/alexandria.gif', 864, 416);
    await renderBanner(browser, script, 'site/alexandria-mobile.gif', 536, 592);
  } finally {
    await browser.close();
  }
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
