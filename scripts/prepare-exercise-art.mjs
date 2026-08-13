/**
 * Cuts the source exercise drawing (art/spider-exercises.png) into one image
 * per exercise, redraws the white line art in the app's ink colour and turns
 * the black background into transparency, so each drawing sits directly on a
 * card with no box around it.
 *
 * Run with: npm run art
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'art', 'spider-exercises.png')
const outDir = join(root, 'src', 'assets', 'exercises')

/** Ink below this level is background, not drawing. */
const INK_THRESHOLD = 40
/** The drawing colour: --text from the theme, so it reads on light surfaces. */
const INK = { red: 0x17, green: 0x20, blue: 0x2a }
/** A vertical band this wide with no ink separates two panels. */
const GAP_COLUMNS = 60
const PADDING = 12
/**
 * Every panel is scaled by the same factor, so the drawings keep the relative
 * size they have in the source and can be laid out in one row.
 */
const OUTPUT_SCALE = 0.75

const image = sharp(source).greyscale()
const { data, info } = await image.raw().toBuffer({ resolveWithObject: true })

/** Columns that contain any drawing at all. */
function inkColumns() {
  const columns = new Array(info.width).fill(false)
  for (let y = 0; y < info.height; y++) {
    const row = y * info.width
    for (let x = 0; x < info.width; x++) {
      if (data[row + x] > INK_THRESHOLD) columns[x] = true
    }
  }
  return columns
}

/** Groups those columns into panels, splitting on wide empty bands. */
function findPanels(columns) {
  const panels = []
  let start = null
  let emptyRun = 0

  for (let x = 0; x < columns.length; x++) {
    if (columns[x]) {
      if (start === null) start = x
      emptyRun = 0
    } else if (start !== null) {
      emptyRun++
      if (emptyRun >= GAP_COLUMNS) {
        panels.push([start, x - emptyRun])
        start = null
        emptyRun = 0
      }
    }
  }
  if (start !== null) panels.push([start, columns.length - 1])

  return panels
}

/** Vertical extent of the drawing inside a horizontal slice. */
function verticalBounds(left, right) {
  let top = null
  let bottom = null

  for (let y = 0; y < info.height; y++) {
    const row = y * info.width
    for (let x = left; x <= right; x++) {
      if (data[row + x] > INK_THRESHOLD) {
        if (top === null) top = y
        bottom = y
        break
      }
    }
  }

  return [top ?? 0, bottom ?? info.height - 1]
}

/**
 * Rebuilds the crop as ink-coloured artwork whose alpha is the original
 * brightness. Anti-aliased edges stay soft instead of fringing.
 */
async function toWhiteOnTransparent(region) {
  const { data: grey, info: cropInfo } = await sharp(source)
    .greyscale()
    .extract(region)
    .raw()
    .toBuffer({ resolveWithObject: true })

  const rgba = Buffer.alloc(cropInfo.width * cropInfo.height * 4)
  for (let i = 0; i < grey.length; i++) {
    const target = i * 4
    rgba[target] = INK.red
    rgba[target + 1] = INK.green
    rgba[target + 2] = INK.blue
    rgba[target + 3] = grey[i]
  }

  return sharp(rgba, {
    raw: { width: cropInfo.width, height: cropInfo.height, channels: 4 },
  })
    .resize({
      width: Math.round(cropInfo.width * OUTPUT_SCALE),
      height: Math.round(cropInfo.height * OUTPUT_SCALE),
    })
    .png({ compressionLevel: 9, palette: false })
    .toBuffer()
}

const panels = findPanels(inkColumns())
const names = ['pull-up', 'push-up', 'air-squat']

if (panels.length !== names.length) {
  throw new Error(`Expected ${names.length} panels in the source art, found ${panels.length}`)
}

await mkdir(outDir, { recursive: true })

const sizes = {}

for (const [index, [left, right]] of panels.entries()) {
  const [top, bottom] = verticalBounds(left, right)

  const region = {
    left: Math.max(0, left - PADDING),
    top: Math.max(0, top - PADDING),
    width: Math.min(info.width, right + PADDING) - Math.max(0, left - PADDING) + 1,
    height: Math.min(info.height, bottom + PADDING) - Math.max(0, top - PADDING) + 1,
  }

  const name = names[index]
  const png = await toWhiteOnTransparent(region)
  const { width, height } = await sharp(png).metadata()

  await writeFile(join(outDir, `${name}.png`), png)
  sizes[name] = { width, height }
  console.log(`${name}: ${width}x${height}`)
}

// The layout needs the intrinsic sizes to lay the panels out at their true
// relative scale, so they are written out next to the images.
await writeFile(join(outDir, 'panels.json'), `${JSON.stringify(sizes, null, 2)}\n`)
