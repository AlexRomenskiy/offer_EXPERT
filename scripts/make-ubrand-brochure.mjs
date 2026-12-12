// Printable brochure for the U-Brand "5 free cases" offer (event Dec 12, 2026).
// Craft Lions blue flowing into Tania's warm red, one abstract motif, little text.
// Run: npm i --no-save qrcode pdfkit && node scripts/make-ubrand-brochure.mjs <outDir>
// Output: U-Brand-5-cases-A5.pdf and U-Brand-5-cases-A4.pdf (same layout, scaled).

import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';
import PDFDocument from 'pdfkit';

const OUT_DIR = path.resolve(process.argv[2] || '.');
const LOGO = path.resolve('public/logo/mark-on-light.png');
const TARGET_URL = 'https://www.craftlions.ca/ubrand';

const FONT_DIR = '/usr/share/fonts/opentype/inter';
const F = {
  reg: path.join(FONT_DIR, 'Inter-Regular.otf'),
  med: path.join(FONT_DIR, 'Inter-Medium.otf'),
  semi: path.join(FONT_DIR, 'Inter-SemiBold.otf'),
};
const has = (p) => fs.existsSync(p);

const ink = '#1a1a1a';
const muted = '#5b5350';
const burgundy = '#800020';
const burgundyDark = '#5a0016';
const blue = '#175ae8';
const violet = '#5a2a8a';
// Brand blend: Craft Lions blue at the top flowing into Tania's warm red
const blendStops = (g) => g.stop(0, blue).stop(0.45, violet).stop(1, burgundy);

const qrBuffer = await QRCode.toBuffer(TARGET_URL, {
  type: 'png', width: 900, margin: 1, errorCorrectionLevel: 'M',
  color: { dark: '#1a1a1a', light: '#ffffff' },
});

const BASE_W = 419.53; // A5 width (pt); layout drawn for A5, scaled for A4
const BASE_H = 595.28;

async function make(size, file) {
  const doc = new PDFDocument({ size, margin: 0, info: { Title: 'U-Brand: 5 free spots', Author: 'Craft Lions' } });
  const font = (k, fallback) => (has(F[k]) ? doc.font(F[k]) : doc.font(fallback));
  const stream = fs.createWriteStream(path.join(OUT_DIR, file));
  doc.pipe(stream);
  doc.scale(doc.page.width / BASE_W);
  const W = BASE_W, H = BASE_H, cx = W / 2;

  // Warm background
  const bg = doc.linearGradient(0, 0, 0, H);
  bg.stop(0, '#d6e4f6').stop(0.2, '#e8eef6').stop(0.5, '#f3efec').stop(0.78, '#f0e0dc').stop(1, '#e6c6c3');
  doc.rect(0, 0, W, H).fill(bg);
  // soft burgundy glow
  const glow = doc.radialGradient(cx, H + 40, 10, cx, H + 40, 300);
  glow.stop(0, burgundy, 0.18).stop(1, burgundy, 0);
  doc.rect(0, 0, W, H).fill(glow);

  // Top line
  if (has(LOGO)) doc.image(LOGO, 28, 24, { width: 18 });
  font('semi', 'Helvetica-Bold').fontSize(8.5).fillColor(ink).text('CRAFT ', 50, 29, { continued: true }).fillColor(blue).text('LIONS');
  font('semi', 'Helvetica-Bold').fontSize(9).fillColor(burgundy).text('U-Brand', W - 28 - 50, 29, { width: 50, align: 'right' });

  // Badge
  const bText = 'ONLY FOR WOMEN AT THE EVENT';
  font('semi', 'Helvetica-Bold').fontSize(7);
  const bW = doc.widthOfString(bText, { characterSpacing: 1.6 }) + 30;
  const bGrad = doc.linearGradient(cx - bW / 2, 0, cx + bW / 2, 0);
  blendStops(bGrad);
  doc.roundedRect(cx - bW / 2, 70, bW, 22, 11).fill(bGrad);
  doc.fillColor('#ffffff').text(bText, cx - bW / 2, 77.5, { width: bW, align: 'center', characterSpacing: 1.6 });

  // Headline
  font('semi', 'Helvetica-Bold').fontSize(46).fillColor(ink)
    .text('5 free spots', 0, 106, { width: W, align: 'center', characterSpacing: -1.2 });
  font('med', 'Helvetica').fontSize(17).fillColor(burgundy)
    .text('15 days to build your brand', 0, 162, { width: W, align: 'center' });

  // Abstract motif: the path from point A (blue) to point B (warm red), same as the landing
  const my = 240;
  doc.save().lineWidth(1.1).strokeColor('#ffffff').strokeOpacity(0.9);
  doc.circle(cx + 52, my - 6, 34).stroke();
  doc.strokeOpacity(0.5).circle(cx + 52, my - 6, 48).stroke();
  doc.restore();
  const pathGrad = doc.linearGradient(cx - 120, 0, cx + 90, 0);
  blendStops(pathGrad);
  doc.save().lineWidth(3.2).lineCap('round')
    .moveTo(cx - 120, my + 24)
    .bezierCurveTo(cx - 70, my + 24, cx - 50, my - 22, cx, my - 12)
    .bezierCurveTo(cx + 40, my - 4, cx + 60, my + 14, cx + 90, my - 30)
    .stroke(pathGrad).restore();
  doc.circle(cx - 120, my + 24, 5.5).fill(blue);
  doc.circle(cx + 90, my - 30, 6.5).fill(burgundy);
  doc.save().lineWidth(1).strokeColor(burgundy).strokeOpacity(0.35).circle(cx + 90, my - 30, 12).stroke().restore();

  // QR card
  const qr = 150, qy = 300;
  doc.save();
  doc.roundedRect(cx - qr / 2 - 16, qy - 16, qr + 32, qr + 58, 20).fill('#ffffff');
  doc.restore();
  doc.image(qrBuffer, cx - qr / 2, qy, { width: qr });
  font('semi', 'Helvetica-Bold').fontSize(12).fillColor(burgundy)
    .text('Scan to apply', cx - qr / 2, qy + qr + 13, { width: qr, align: 'center' });

  // Deadline bar
  const barY = 528, barW = 320, barH = 34;
  const bar = doc.linearGradient(cx - barW / 2, 0, cx + barW / 2, 0);
  blendStops(bar);
  doc.roundedRect(cx - barW / 2, barY, barW, barH, 17).fill(bar);
  font('semi', 'Helvetica-Bold').fontSize(10.5).fillColor('#ffffff')
    .text('Apply by Mon, Dec 14 · 12:00 PM', cx - barW / 2, barY + 11, { width: barW, align: 'center' });

  font('reg', 'Helvetica').fontSize(8.5).fillColor(muted)
    .text('Tania Lav & Olexandr  ·  craftlions.ca/ubrand', 0, barY + 44, { width: W, align: 'center' });

  doc.end();
  await new Promise((res) => stream.on('finish', res));
  console.log('PDF written:', path.join(OUT_DIR, file));
}

await make('A5', 'U-Brand-5-cases-A5.pdf');
await make('A4', 'U-Brand-5-cases-A4.pdf');
