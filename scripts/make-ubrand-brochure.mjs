// Printable brochure for the U-Brand "5 free cases" offer (event Dec 12, 2026).
// Run: npm i --no-save qrcode pdfkit && node scripts/make-ubrand-brochure.mjs <outDir>
// Output: U-Brand-5-cases-A5.pdf and U-Brand-5-cases-A4.pdf (same layout, scaled).

import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';
import PDFDocument from 'pdfkit';

const OUT_DIR = path.resolve(process.argv[2] || '.');
// Canonical host is www (apex redirects to www): one hop for the phone.
const TARGET_URL = 'https://www.craftlions.ca/ubrand';
const LOGO = path.resolve('public/logo/stacked-on-light.png');

const navy = '#020f2d';
const blue = '#175ae8';
const slate = '#475569';
const muted = '#64748b';
const orange = '#f97316';

const qrBuffer = await QRCode.toBuffer(TARGET_URL, {
  type: 'png', width: 900, margin: 1, errorCorrectionLevel: 'M',
  color: { dark: navy, light: '#ffffff' },
});

const BASE_W = 419.53; // A5 width in pt; layout is drawn for A5 and scaled for A4

async function make(size, file) {
  const doc = new PDFDocument({ size, margin: 0, info: { Title: 'U-Brand: 5 free cases', Author: 'Craft Lions' } });
  const stream = fs.createWriteStream(path.join(OUT_DIR, file));
  doc.pipe(stream);
  const k = doc.page.width / BASE_W;
  doc.scale(k);
  const W = BASE_W;
  const cx = W / 2;
  const M = 30;

  // Logo
  const logoW = 92;
  if (fs.existsSync(LOGO)) doc.image(LOGO, cx - logoW / 2, 14, { width: logoW });

  // Eyebrow
  doc.font('Helvetica').fontSize(7.5).fillColor(muted)
    .text('U-BRAND   ·   TANIA LAV  &  OLEXANDR   ·   CRAFT LIONS', 0, 108, { width: W, align: 'center', characterSpacing: 1.6 });

  // Headline
  doc.font('Helvetica-Bold').fontSize(27).fillColor(navy)
    .text('5 free brand cases', 0, 124, { width: W, align: 'center' });
  doc.font('Helvetica-Bold').fontSize(19).fillColor(blue)
    .text('15 days of work, on us', 0, 156, { width: W, align: 'center' });

  // Sub
  doc.font('Helvetica').fontSize(9.6).fillColor(slate)
    .text('For women at today’s event only. We pick 5 of you and build your personal brand and marketing together for 15 days.',
      M + 14, 184, { width: W - 2 * (M + 14), align: 'center', lineGap: 1.5 });

  // What you get
  const items = [
    'Brand and social media strategy',
    'Fast launch of your profile and offer',
    'Tania on camera with you, if you need it',
    'You leave with a clear plan and next steps',
  ];
  let y = 222;
  const colX = 92;
  for (const it of items) {
    doc.circle(colX, y + 4.5, 5.2).fill(blue);
    doc.save().lineWidth(1.3).strokeColor('#ffffff').lineCap('round').lineJoin('round')
      .moveTo(colX - 2.4, y + 4.7).lineTo(colX - 0.6, y + 6.6).lineTo(colX + 2.6, y + 2.6).stroke().restore();
    doc.font('Helvetica').fontSize(9.8).fillColor(navy).text(it, colX + 12, y, { lineBreak: false });
    y += 17;
  }
  doc.font('Helvetica-Oblique').fontSize(8.6).fillColor(muted)
    .text('In return: your honest feedback and a video review.', 0, y + 3, { width: W, align: 'center' });

  // QR card
  const qr = 132;
  const qy = 318;
  doc.lineWidth(0.8).roundedRect(cx - qr / 2 - 9, qy - 9, qr + 18, qr + 18, 12).fillAndStroke('#ffffff', '#cbd5e1');
  doc.image(qrBuffer, cx - qr / 2, qy, { width: qr });

  doc.font('Helvetica-Bold').fontSize(11).fillColor(navy)
    .text('Scan to apply', 0, qy + qr + 16, { width: W, align: 'center' });
  doc.font('Courier-Bold').fontSize(10.5).fillColor(blue)
    .text('craftlions.ca/ubrand', 0, qy + qr + 31, { width: W, align: 'center' });

  // Deadline pill
  const pillW = 300, pillH = 28, pillY = 515;
  doc.roundedRect(cx - pillW / 2, pillY, pillW, pillH, 14).fill(orange);
  doc.font('Helvetica-Bold').fontSize(9.4).fillColor('#ffffff')
    .text('Apply by Mon, Dec 14, 12:00 PM  ·  only 5 spots', cx - pillW / 2, pillY + 9.5, { width: pillW, align: 'center' });

  doc.font('Helvetica').fontSize(7.6).fillColor(muted)
    .text('Late applications aren’t accepted. We contact only the people we pick.', 0, pillY + 37, { width: W, align: 'center' });

  doc.font('Helvetica').fontSize(7.6).fillColor(muted)
    .text('Tania Lav & Olexandr, co-founders of Craft Lions', 0, 572, { width: W, align: 'center' });

  doc.end();
  await new Promise((r) => stream.on('finish', r));
  console.log('PDF written:', path.join(OUT_DIR, file));
}

await make('A5', 'U-Brand-5-cases-A5.pdf');
await make('A4', 'U-Brand-5-cases-A4.pdf');
