import { createHash } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

export async function generateTrackformMark() {
  const source = fileURLToPath(new URL('../assets/brand/trackform.png', import.meta.url))
  const target = fileURLToPath(new URL('../public/img/optimized/trackform-mark.webp', import.meta.url))
  const original = await readFile(source)
  const digest = bytes => createHash('sha256').update(bytes).digest('hex')
  const metadata = await sharp(original).metadata()
  // The supplied artwork places its emblem above the two-line wordmark.
  // The emblem is filled orange-red per the user's calibration.
  const cropped = await sharp(original)
    .extract({ left: 0, top: 0, width: metadata.width, height: Math.round(metadata.height * 0.59) })
    .png()
    .toBuffer()
  const { data, info } = await sharp(cropped)
    .trim()
    .resize({ width: 160, withoutEnlargement: true })
    .ensureAlpha()
    .extractChannel('alpha')
    .raw()
    .toBuffer({ resolveWithObject: true })
  await sharp({ create: { width: info.width, height: info.height, channels: 3, background: { r: 255, g: 82, b: 38 } } })
    .joinChannel(data, { raw: { width: info.width, height: info.height, channels: 1 } })
    .webp({ quality: 85, alphaQuality: 100, effort: 6 })
    .toFile(target)
  if (digest(original) !== digest(await readFile(source))) throw new Error('Trackform source changed during generation')
  const output = await sharp(target).metadata()
  if (!output.hasAlpha || output.exif || output.xmp || output.iptc) throw new Error('Invalid Trackform derivative')
  return { width: output.width, height: output.height, bytes: (await stat(target)).size, originalsUnchanged: true }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateTrackformMark().then(report => console.log(JSON.stringify(report, null, 2))).catch(error => {
    console.error(error)
    process.exitCode = 1
  })
}
