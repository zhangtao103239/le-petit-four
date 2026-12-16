import { chromium } from 'playwright';
import os from 'os';

const browser = await chromium.launch({
  executablePath: `${os.homedir()}/.cache/ms-playwright/chromium-1259/chrome-linux-arm64/chrome`,
  headless: true,
  args: ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-gpu', '--use-gl=angle', '--use-angle=gl-egl'],
});
const page = await browser.newPage({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(180000);
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') { errors.push(m.text()); console.log('[console.error]', m.text()); } });
page.on('pageerror', (e) => { errors.push(e.message); console.log('[pageerror]', e.message); });

// speed: software path (no bloom), still mode for fast frame
await page.goto(`${process.env.BASE || 'http://127.0.0.1:4174'}/?auto=0&still=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => (window.__frames || 0) >= 2, null, { timeout: 170000 });
await page.evaluate(() => { const l = document.getElementById('loader'); if (l) { l.classList.add('done'); l.style.display = 'none'; } });
await page.waitForTimeout(400);

const info = await page.evaluate(() => {
  const b = window.__bakery;
  const names = b.interactives.map((i) => i.info.name);
  return { count: b.interactives.length, names };
});
console.log('interactives:', info.count, info.names.join(' | '));

async function clickTreat(match, label) {
  const pos = await page.evaluate((m) => {
    const b = window.__bakery;
    const it = b.interactives.find((i) => i.info.name.includes(m));
    if (!it) return null;
    const p = new b.THREE.Vector3();
    it.root.getWorldPosition(p);
    // click at the visible top of the treat: compute a hit via raycasting downward? use world pos + small up
    p.y += 0.06;
    p.project(b.camera);
    return { x: (p.x * 0.5 + 0.5) * window.innerWidth, y: (-p.y * 0.5 + 0.5) * window.innerHeight, name: it.info.name };
  }, match);
  if (!pos) { console.log('NOT FOUND', match); return; }
  console.log(label, 'click at', pos.x.toFixed(1), pos.y.toFixed(1), pos.name);
  await page.mouse.move(pos.x, pos.y);
  await page.waitForTimeout(100);
  await page.mouse.down();
  await page.waitForTimeout(60);
  await page.mouse.up();
  await page.waitForTimeout(500);
  const toast = await page.evaluate(() => {
    const t = document.getElementById('toast');
    return { shown: t.classList.contains('show'), name: document.getElementById('toast-name').textContent, price: document.getElementById('toast-price').textContent, desc: document.getElementById('toast-desc').textContent };
  });
  console.log('  toast:', JSON.stringify(toast));
}

await clickTreat('黄油可颂', 'croissant');
await clickTreat('草莓奶油蛋糕', 'cake');
await clickTreat('店长', 'cat');

// Buttons: mood toggle, reset, rotate
await page.click('#btn-mood');
await page.waitForTimeout(200);
const moodOn = await page.evaluate(() => ({ dusk: window.__bakery.dusk, btn: document.getElementById('btn-mood').classList.contains('active'), label: document.querySelector('#btn-mood span').textContent }));
console.log('mood after click:', JSON.stringify(moodOn));
await page.click('#btn-mood');
await page.waitForTimeout(200);
console.log('mood after 2nd click:', JSON.stringify(await page.evaluate(() => ({ dusk: window.__bakery.dusk, label: document.querySelector('#btn-mood span').textContent }))));

await page.click('#btn-rotate');
console.log('rotate btn after click:', await page.evaluate(() => ({ btnActive: document.getElementById('btn-rotate').classList.contains('active') })));
await page.click('#btn-reset');
console.log('camAnim started, controls.enabled:', await page.evaluate(() => window.__bakery.controls.enabled));

console.log('errors:', errors.length, errors.slice(0, 5));
await browser.close();
