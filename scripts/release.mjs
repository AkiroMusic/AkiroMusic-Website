import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const output = join(root, 'release', 'site')
const marker = join(output, '.build-output')

if (existsSync(output) && (!existsSync(marker) || readFileSync(marker, 'utf8').trim() !== 'akiromusic-website')) {
  throw new Error('Refusing to replace an unmarked release/site directory. Move its contents before preparing a release.')
}

execFileSync(process.execPath, [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], { cwd: root, stdio: 'inherit' })

if (existsSync(output)) rmSync(output, { recursive: true })
mkdirSync(dirname(output), { recursive: true })
cpSync(join(root, 'dist'), output, { recursive: true })
writeFileSync(marker, 'akiromusic-website\n')
console.log('Production website prepared in release/site/.')
console.log('Run npm run preview:release to test it locally. No deployment was performed.')
