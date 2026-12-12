import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import sharp from 'sharp';
import { generateTrackformMark } from './optimize-brand.mjs';

const { values: options } = parseArgs({
  options: {
    'render-font-dir': { type: 'string' },
    'backgrounds-only': { type: 'boolean', default: false },
    'brand-only': { type: 'boolean', default: false },
    proxy: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});
const execute = promisify(execFile);
const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
// Supplied originals live outside public/: nothing here is published, only its derivatives.
const assetsDirectory = fileURLToPath(new URL('../assets/', import.meta.url));
const optimizedDirectory = path.join(publicDirectory, 'img', 'optimized');
const input = (relativePath) => path.join(publicDirectory, relativePath);
const original = (relativePath) => path.join(assetsDirectory, relativePath);
const fonts = {
  inter: input('fonts/inter-latin.woff2'),
  playfair: input('fonts/playfair-display-latin.woff2'),
  italic: input('fonts/playfair-display-italic-latin.woff2'),
};

const renderFontSources = {
  inter: {
    name: 'Inter.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/4662aa00aa3cbe69de11428b65ead922c2ab9683/ofl/inter/Inter%5Bopsz,wght%5D.ttf',
    sha256: '29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031',
  },
  playfair: {
    name: 'PlayfairDisplay.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/4662aa00aa3cbe69de11428b65ead922c2ab9683/ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf',
    sha256: 'c40f2293766a503bc70cce9e512ef844a4ccb7cbcde792fe2ea31d191917d8d6',
  },
};

const originals = {
  memories: 'img/My Music/Memories in Motion.webp',
  nothing: 'img/My Music/Nothing but You and Me.webp',
  progressive: 'img/My Music/Progressive Therapy.webp',
  avatar: 'img/icon/Akiro.jpg',
  home: 'img/background/Home.webp',
  about: 'img/background/About.webp',
  album: 'img/background/album.webp',
  platforms: 'img/background/Music Links.webp',
  contact: 'img/background/Contact.webp',
};

const backgroundImageJobs = ['about', 'album', 'platforms', 'contact'].flatMap((source) =>
  [640, 1280].map((width) => ({
    source,
    relativePath: `img/optimized/${source}-${width}.webp`,
    width,
    quality: 78,
  })),
);

const imageJobs = [
  ...[
    ['memories', 'memories-in-motion'],
    ['nothing', 'nothing-but-you-and-me'],
    ['progressive', 'progressive-therapy'],
  ].flatMap(([source, name]) => [320, 640].map((width) => ({
    source,
    relativePath: `img/optimized/${name}-${width}.webp`,
    width,
    quality: 82,
  }))),
  ...[160, 320].map((width) => ({
    source: 'avatar',
    relativePath: `img/optimized/akiro-${width}.webp`,
    width,
    quality: 86,
  })),
  ...[640, 1280].map((width) => ({
    source: 'home',
    relativePath: `img/optimized/home-${width}.webp`,
    width,
    quality: 78,
  })),
  { source: 'avatar', relativePath: 'favicon-32.png', width: 32, format: 'png' },
  { source: 'avatar', relativePath: 'apple-touch-icon.png', width: 180, format: 'png' },
];

const reports = [];
const digest = async (filePath) => createHash('sha256').update(await readFile(filePath)).digest('hex');

// Pango needs TTF for native text; WOFF2 remains the browser delivery format.
async function prepareRenderFonts() {
  const externalDirectory = options['render-font-dir'];
  const directory = externalDirectory
    ? path.resolve(externalDirectory)
    : await mkdtemp(path.join(tmpdir(), 'akiromusic-render-fonts-'));
  const result = {};
  try {
    for (const [family, source] of Object.entries(renderFontSources)) {
      const filePath = path.join(directory, source.name);
      if (!externalDirectory) {
        const arguments_ = ['--fail', '--location', '--silent', '--show-error', '--max-time', '60'];
        if (options.proxy) arguments_.push('--proxy', options.proxy);
        arguments_.push(source.url, '--output', filePath);
        await execute('curl', arguments_, { cwd: fileURLToPath(new URL('../', import.meta.url)) });
      }
      if (await digest(filePath) !== source.sha256) {
        throw new Error(`Rendering font does not match the pinned official source: ${filePath}`);
      }
      result[family] = filePath;
    }
    return { fonts: result, cleanup: externalDirectory ? undefined : directory };
  } catch (error) {
    if (!externalDirectory) await rm(directory, { recursive: true, force: true });
    throw error;
  }
}

async function report(relativePath, expectedWidth, expectedHeight) {
  const filePath = input(relativePath);
  const metadata = await sharp(filePath).metadata();
  if (metadata.width !== expectedWidth || metadata.height !== expectedHeight) {
    throw new Error(`Unexpected dimensions for ${relativePath}: ${metadata.width}x${metadata.height}`);
  }
  if (metadata.exif || metadata.xmp || metadata.iptc) {
    throw new Error(`Unexpected embedded metadata in ${relativePath}`);
  }
  reports.push({
    path: filePath,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: (await stat(filePath)).size,
  });
}

async function generateImage(job) {
  const sourcePath = original(originals[job.source]);
  const metadata = await sharp(sourcePath).metadata();
  const oriented = metadata.autoOrient ?? metadata;
  const width = Math.min(job.width, oriented.width);
  const height = Math.round(oriented.height * width / oriented.width);
  if (width !== job.width) {
    console.warn(`${job.relativePath}: original is ${oriented.width}px wide; retaining ${width}px without enlargement.`);
  }
  const pipeline = sharp(sourcePath)
    .rotate()
    .resize({ width: job.width, withoutEnlargement: true, kernel: 'lanczos3' })
    .toColourspace('srgb');
  if (job.format === 'png') {
    await pipeline.png({ palette: true, colours: 256, quality: 100, compressionLevel: 9 }).toFile(input(job.relativePath));
  } else {
    await pipeline.webp({ quality: job.quality, effort: 6, smartSubsample: true }).toFile(input(job.relativePath));
  }
  await report(job.relativePath, width, height);
}

async function renderText(text, font, fontfile, maxWidth) {
  const rendered = await sharp({
    text: { text, font, fontfile, rgba: true, dpi: 72 },
  }).png().toBuffer({ resolveWithObject: true });
  if (rendered.info.width > maxWidth) {
    throw new Error(`OG text exceeds its allotted width: ${rendered.info.width} > ${maxWidth}`);
  }
  return rendered.data;
}

async function generateOpenGraph(renderFonts) {
  const width = 1200;
  const height = 630;
  const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <radialGradient id="warm" cx="86%" cy="44%" r="79%">
        <stop offset="0" stop-color="#302719"/>
        <stop offset="0.55" stop-color="#17130f"/>
        <stop offset="1" stop-color="#100e0c"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#warm)"/>
    <rect x="32" y="32" width="1136" height="566" rx="4" fill="none" stroke="#cfb37c" stroke-opacity="0.21"/>
    <path d="M80 180H134 M80 520H1120" stroke="#cfb37c" stroke-width="2" stroke-opacity="0.6"/>
    <rect x="808" y="157" width="316" height="316" rx="8" fill="#cfb37c" fill-opacity="0.14" stroke="#cfb37c" stroke-opacity="0.45"/>
  </svg>`);
  const title = await renderText(
    '<span foreground="#e4c98f" weight="600">AkiroMusic</span>',
    'Playfair Display 88', renderFonts.playfair, 690,
  );
  const subtitle = await renderText(
    '<span foreground="#d9d1c3" weight="400">Software Engineer &amp;\nElectronic Music Producer</span>',
    'Inter 27', renderFonts.inter, 690,
  );
  const avatar = await sharp(original(originals.avatar))
    .rotate()
    .resize({ width: 300, height: 300, fit: 'cover', withoutEnlargement: true })
    .toColourspace('srgb')
    .png()
    .toBuffer();
  await sharp(background)
    .composite([
      { input: title, left: 80, top: 227 },
      { input: subtitle, left: 83, top: 338 },
      { input: avatar, left: 816, top: 165 },
    ])
    .toColourspace('srgb')
    // JPEG, not WebP: every link-preview crawler can read it.
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(input('og-image.jpg'));
  await report('og-image.jpg', width, height);
}

// Browsers and crawlers still ask for /favicon.ico by default. An ICO may carry a PNG.
async function generateFaviconIco() {
  const png = await sharp(original(originals.avatar))
    .rotate()
    .resize({ width: 32, height: 32, fit: 'cover' })
    .toColourspace('srgb')
    .png({ compressionLevel: 9 })
    .toBuffer();
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = 32;
  entry[1] = 32;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(6 + 16, 12);
  const filePath = input('favicon.ico');
  await writeFile(filePath, Buffer.concat([header, entry, png]));
  reports.push({ path: filePath, width: 32, height: 32, format: 'ico', bytes: (await stat(filePath)).size });
}

async function main() {
  if (options.help) {
    console.log('npm run assets -- [--backgrounds-only | --brand-only] [--proxy URL] [--render-font-dir DIRECTORY]');
    console.log('Originals are read from assets/ (never published); derivatives are written to public/.');
    console.log('--brand-only generates the subdued Trackform emblem from the local private source without network access.');
    console.log('--backgrounds-only generates eight non-Home background files and favicon.ico locally without downloading fonts or rendering the OG image.');
    console.log('Downloads pinned official TTF files into a new temporary directory for OG rendering, then removes that directory.');
    console.log('--render-font-dir uses existing verified Inter.ttf and PlayfairDisplay.ttf files without downloading.');
    return;
  }
  if (options['backgrounds-only'] && options['brand-only']) throw new Error('Choose either --backgrounds-only or --brand-only');
  if (options['brand-only']) {
    console.log(JSON.stringify({ brand: await generateTrackformMark() }, null, 2));
    return;
  }
  const preservedPaths = [
    ...Object.values(originals).map(original),
    original('fonts/cursors/pointer.cur'),
    original('fonts/cursors/dorcandy.cur'),
  ];
  const hashes = await Promise.all(preservedPaths.map(digest));
  let renderResources;
  try {
    await mkdir(optimizedDirectory, { recursive: true });
    if (options['backgrounds-only']) {
      for (const job of backgroundImageJobs) await generateImage(job);
      await generateFaviconIco();
    } else {
      await generateTrackformMark();
      for (const fontPath of Object.values(fonts)) {
        const bytes = await readFile(fontPath);
        if (bytes.toString('ascii', 0, 4) !== 'wOF2') {
          throw new Error(`Invalid WOFF2 font: ${fontPath}`);
        }
      }
      renderResources = await prepareRenderFonts();
      for (const job of [...imageJobs, ...backgroundImageJobs]) await generateImage(job);
      await generateFaviconIco();
      await generateOpenGraph(renderResources.fonts);
    }
  } finally {
    if (renderResources?.cleanup) await rm(renderResources.cleanup, { recursive: true, force: true });
  }
  for (const [index, filePath] of preservedPaths.entries()) {
    if (await digest(filePath) !== hashes[index]) throw new Error(`Original changed: ${filePath}`);
  }
  console.log(JSON.stringify({
    images: reports,
    totalImageBytes: reports.reduce((sum, image) => sum + image.bytes, 0),
    originalsUnchanged: true,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
