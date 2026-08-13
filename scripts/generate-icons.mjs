/**
 * Generates the PWA icon set from an original, hand-authored spider mark.
 *
 * Nothing here is derived from any existing franchise artwork: the mark is a
 * plain eight-legged arachnid silhouette on an original web pattern.
 *
 * Run with: npm run icons
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'icons')

// Theme colours: a light field, a blue web and the red spider on top.
const SURFACE = '#ffffff'
const SURFACE_EDGE = '#e4edfa'
const STRAND = '#9ec4ec'
const RED = '#d32f2f'

/** Radial + sagging-ring web pattern centred on the canvas. */
function web({ cx, cy, radius, rings = 3, spokes = 8, width = 3 }) {
  const parts = []
  const step = (Math.PI * 2) / spokes
  const point = (angle, r) => `${(cx + Math.cos(angle) * r).toFixed(2)} ${(cy + Math.sin(angle) * r).toFixed(2)}`

  for (let i = 0; i < spokes; i++) {
    parts.push(`M ${cx} ${cy} L ${point(i * step, radius)}`)
  }

  for (let ring = 1; ring <= rings; ring++) {
    const r = (radius * ring) / (rings + 0.25)
    const segments = []
    for (let i = 0; i < spokes; i++) {
      const a0 = i * step
      const a1 = a0 + step
      // Control point pulled towards the centre so each strand sags like silk.
      const control = point(a0 + step / 2, r * 0.82)
      segments.push(`${i === 0 ? `M ${point(a0, r)} ` : ''}Q ${control} ${point(a1, r)}`)
    }
    parts.push(segments.join(' ') + ' Z')
  }

  return `<path d="${parts.join(' ')}" fill="none" stroke="${STRAND}" stroke-width="${width}" stroke-linecap="round" />`
}

/** The spider itself: body plus four mirrored leg pairs. */
function spider(color = RED) {
  const legs = [
    'M 274 214 C 312 188 346 176 374 198',
    'M 277 238 C 320 226 358 226 388 250',
    'M 277 262 C 320 262 358 272 384 300',
    'M 272 284 C 310 296 342 316 361 348',
  ]
  const legPaths = legs.map((d) => `<path d="${d}" />`).join('')

  return `
  <g fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">
    <g>${legPaths}</g>
    <g transform="translate(512 0) scale(-1 1)">${legPaths}</g>
  </g>
  <g fill="${color}">
    <ellipse cx="256" cy="288" rx="36" ry="50" />
    <ellipse cx="256" cy="226" rx="25" ry="29" />
  </g>`
}

function icon({ scale = 1, background = true } = {}) {
  const offset = (512 - 512 * scale) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="72%">
      <stop offset="0%" stop-color="${SURFACE}" />
      <stop offset="100%" stop-color="${SURFACE_EDGE}" />
    </radialGradient>
  </defs>
  ${background ? `<rect width="512" height="512" fill="url(#bg)" />` : ''}
  <g transform="translate(${offset} ${offset}) scale(${scale})">
    ${web({ cx: 256, cy: 256, radius: 300 })}
    ${spider()}
  </g>
</svg>`
}

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="${SURFACE}" />
  <g transform="translate(256 256) scale(1.06) translate(-256 -256)">
    ${spider()}
  </g>
</svg>`

await mkdir(outDir, { recursive: true })

const png = (svg, size) =>
  sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer()

const standard = icon({ scale: 0.86 })
// Maskable icons are cropped to a circle of 80% width, so the mark stays small.
const maskable = icon({ scale: 0.58 })

await writeFile(join(outDir, 'icon-192.png'), await png(standard, 192))
await writeFile(join(outDir, 'icon-512.png'), await png(standard, 512))
await writeFile(join(outDir, 'maskable-512.png'), await png(maskable, 512))
await writeFile(join(outDir, 'apple-touch-icon.png'), await png(icon({ scale: 0.7 }), 180))
await writeFile(join(root, 'public', 'favicon.svg'), favicon)

console.log('Icons written to public/icons')
