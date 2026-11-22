import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const SRC_DIR = 'c:/Users/Abo Hany ^_^/Desktop/image truserv';
const PUBLIC_ASSETS = 'c:/Users/Abo Hany ^_^/Desktop/truserv/public/assets';
const VENUE_DIR = path.join(PUBLIC_ASSETS, 'venue');
const SERVICES_DIR = path.join(PUBLIC_ASSETS, 'services');

const MAPPING = [
  // Exterior (3)
  { src: 'WhatsApp Image 2026-11-12 at 3.32.37 PM.jpeg', slug: 'storefront-day', category: 'exterior' },
  { src: '10.jpeg', slug: 'storefront-night', category: 'exterior' },
  { src: '11.jpeg', slug: 'storefront-angle', category: 'exterior' },
  // Reception & Lounge (8)
  { src: '13.jpeg', slug: 'lounge-editorial', category: 'lounge' },
  { src: '16.jpeg', slug: 'reception-wide', category: 'lounge' },
  { src: '19.jpeg', slug: 'entrance-view', category: 'lounge' },
  { src: '15.jpeg', slug: 'lobby-panorama', category: 'lounge' },
  { src: '28.jpeg', slug: 'reception-desk', category: 'lounge' },
  { src: '23.jpeg', slug: 'lounge-seating', category: 'lounge' },
  { src: '9.jpeg', slug: 'lounge-corner', category: 'lounge' },
  { src: '27.jpeg', slug: 'reception-duet', category: 'lounge' },
  // Luxury Details & Decor (7)
  { src: '12.jpeg', slug: 'decor-hourglass', category: 'decor' },
  { src: '14.jpeg', slug: 'decor-halo-lamp', category: 'decor' },
  { src: '18.jpeg', slug: 'decor-circle-frame', category: 'decor' },
  { src: 'WhatsApp Image 2026-11-12 at 3.30.41 PM.jpeg', slug: 'decor-evening-glow', category: 'decor' },
  { src: '17.jpeg', slug: 'decor-hourglass-wide', category: 'decor' },
  { src: '20.jpeg', slug: 'decor-sculpture-view', category: 'decor' },
  { src: '21.jpeg', slug: 'decor-twilight-lounge', category: 'decor' },
  // Suites & Facilities (3)
  { src: 'WhatsApp Image 2026-11-12 at 5.07.50 PM.jpeg', slug: 'suite-private', category: 'facilities' },
  { src: '26.jpeg', slug: 'hallway-marble', category: 'facilities' },
  { src: '25.jpeg', slug: 'hallway-detail', category: 'facilities' },
];

const OLD_FILES_TO_REMOVE = [
  'storefront.jpg',
  'reception.jpg',
  'lounge-tulips.jpg',
  'lounge-clock.jpg',
  'brand-render.jpg',
  'poster-services.jpg',
  'poster-benefits.jpg',
  'poster-menu.jpg',
];

const UNUSED_SERVICE_SLUGS = [
  'acupuncture',
  'ayurveda',
  'chiropractic',
  'exercises',
  'fitness',
  'hot-stones',
  'moroccan-bath',
  'shiatsu',
  'sliding-cupping',
];

async function run() {
  // 1. Remove old venue folder and raw old photos
  const oldCropped = path.join(PUBLIC_ASSETS, 'cropped');
  if (fs.existsSync(oldCropped)) {
    fs.rmSync(oldCropped, { recursive: true, force: true });
    console.log('Removed old directory:', oldCropped);
  }

  for (const oldFile of OLD_FILES_TO_REMOVE) {
    const p = path.join(PUBLIC_ASSETS, oldFile);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
      console.log('Removed old file:', oldFile);
    }
  }

  for (const slug of UNUSED_SERVICE_SLUGS) {
    for (const ext of ['.jpg', '.webp']) {
      const p = path.join(SERVICES_DIR, `${slug}${ext}`);
      if (fs.existsSync(p)) {
        fs.unlinkSync(p);
        console.log('Removed unused service image:', `${slug}${ext}`);
      }
    }
  }

  // 2. Ensure fresh venue dir
  if (fs.existsSync(VENUE_DIR)) {
    fs.rmSync(VENUE_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(VENUE_DIR, { recursive: true });

  // 3. Process all 21 new images
  const results = [];
  for (const item of MAPPING) {
    const inputPath = path.join(SRC_DIR, item.src);
    if (!fs.existsSync(inputPath)) {
      throw new Error(`Missing source file: ${inputPath}`);
    }

    const basePipe = sharp(inputPath)
      .rotate()
      .resize({ width: 1080, height: 1080, fit: 'inside', withoutEnlargement: true });

    const webpPath = path.join(VENUE_DIR, `${item.slug}.webp`);
    const jpgPath = path.join(VENUE_DIR, `${item.slug}.jpg`);

    const webpInfo = await basePipe.clone().webp({ quality: 78 }).toFile(webpPath);
    await basePipe.clone().jpeg({ quality: 76, mozjpeg: true }).toFile(jpgPath);

    results.push({
      slug: item.slug,
      category: item.category,
      width: webpInfo.width,
      height: webpInfo.height,
      orientation: webpInfo.width > webpInfo.height ? 'landscape' : 'portrait',
      webpKB: Math.round(webpInfo.size / 1024),
    });
  }

  console.log('\nProcessed 21 new venue images:');
  console.table(results);

  // 4. Regenerate OG image (1200x630) using the new reception-wide + logo
  const bgBuf = await sharp(path.join(VENUE_DIR, 'reception-wide.jpg'))
    .resize(1200, 630, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.55 })
    .toBuffer();

  const logoBuf = await sharp(path.join(PUBLIC_ASSETS, 'logo.png'))
    .resize({ width: 420, height: 260, fit: 'inside' })
    .toBuffer();

  const cardSvg = Buffer.from(`
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#06101E" stop-opacity="0.78"/>
          <stop offset="100%" stop-color="#0A5CBA" stop-opacity="0.45"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      <rect x="330" y="135" width="540" height="360" rx="36" fill="#FFFFFF" fill-opacity="0.94" stroke="#C9A66B" stroke-width="4"/>
    </svg>
  `);

  await sharp(bgBuf)
    .composite([
      { input: cardSvg, top: 0, left: 0 },
      { input: logoBuf, gravity: 'center' },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(PUBLIC_ASSETS, 'og-image.jpg'));

  console.log('\nRegenerated public/assets/og-image.jpg from new center photography!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
