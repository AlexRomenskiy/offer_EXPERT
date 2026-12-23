// Render an audit page to PDF and/or preview screenshots.
// Usage: node scripts/audit/render.mjs <baseUrl> <slug> <pdfOut|-> [shotsDir] [page for shots: index.html|review.html]. The PDF is always the clean page.
// Example: node scripts/audit/render.mjs http://127.0.0.1:8765 eurofood-tri-city-77sq public/audit/eurofood-tri-city-77sq/x.pdf /tmp/shots review.html
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const [base, slug, pdfOut, shotsDir, pageName = 'index.html'] = process.argv.slice(2);
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } : undefined;
const browser = await chromium.launch({ proxy });

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

if (pdfOut && pdfOut !== '-') {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${base}/audit/${slug}/?static`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await settle(page);
  await page.pdf({ path: pdfOut, format: 'A4', printBackground: true, preferCSSPageSize: true, scale: 0.6 });
  console.log('pdf', pdfOut);
  await ctx.close();
}

if (shotsDir) {
  for (const [name, vp, dsf] of [['desktop', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf });
    const page = await ctx.newPage();
    await page.goto(`${base}/audit/${slug}/${pageName}?static`, { waitUntil: 'networkidle' });
    await settle(page);
    const out = `${shotsDir}/${name}.jpg`;
    await page.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 82 });
    console.log('shot', out);
    await ctx.close();
  }
}
await browser.close();
