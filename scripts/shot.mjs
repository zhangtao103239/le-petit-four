import { chromium } from 'playwright';
import os from 'os';

const out = process.argv[2] || 'shots/day.png';
const query = process.argv[3] || 'auto=0';
const width = parseInt(process.argv[4] || '1440', 10);
const height = parseInt(process.argv[5] || '900', 10);
const url = `${process.env.BASE || 'http://127.0.0.1:5173'}/?${query}`;
const chromePath = `${os.homedir()}/.cache/ms-playwright/chromium-1259/chrome-linux-arm64/chrome`;

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--ignore-gpu-blocklist', '--enable-gpu', '--use-gl=angle', '--use-angle=gl-egl'],
});
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
page.setDefaultTimeout(60000);
page.on('console', (m) => { if (m.type() === 'error') console.log('[console.error]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
const t0 = Date.now();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => window.__bakery !== undefined, null, { timeout: 30000 }).catch(() => console.log('no __bakery hook'));
const frames = query.includes('still=1') ? 2 : 3;
await page.waitForFunction((n) => (window.__frames || 0) >= n, frames, { timeout: 30000 }).catch(() => console.log('frames timeout'));
await page.evaluate(() => {
  const l = document.getElementById('loader'); if (l) { l.classList.add('done'); l.style.display = 'none'; }
});
if (process.env.EVAL) {
  await page.evaluate(process.env.EVAL);
  await page.waitForTimeout(300);
}
await page.waitForTimeout(550);
await page.screenshot({ path: out, timeout: 30000 });
console.log('saved', out, `(${((Date.now() - t0) / 1000).toFixed(1)}s)`);
await browser.close();
