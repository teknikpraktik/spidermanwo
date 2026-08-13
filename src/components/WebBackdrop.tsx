/**
 * The original web pattern used behind every screen. Drawn as vector strands
 * anchored to the top-left corner so it reads as a web spun into the corner of
 * a panel rather than a decorative circle.
 */
const SPOKES = 7
const RINGS = 5
const RADIUS = 150

function point(angle: number, radius: number): string {
  return `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`
}

function buildStrands(): { spokes: string; rings: string } {
  const step = Math.PI / 2 / (SPOKES - 1)

  const spokes = Array.from({ length: SPOKES }, (_, index) => `M 0 0 L ${point(index * step, RADIUS)}`)

  const rings: string[] = []
  for (let ring = 1; ring <= RINGS; ring++) {
    const radius = (RADIUS * ring) / (RINGS + 0.6)
    const segments: string[] = []
    for (let index = 0; index < SPOKES - 1; index++) {
      const from = index * step
      const to = from + step
      // Control point pulled inwards: each strand sags between its spokes.
      const control = point(from + step / 2, radius * 0.86)
      segments.push(`${index === 0 ? `M ${point(from, radius)} ` : ''}Q ${control} ${point(to, radius)}`)
    }
    rings.push(segments.join(' '))
  }

  return { spokes: spokes.join(' '), rings: rings.join(' ') }
}

const { spokes, rings } = buildStrands()

export function WebBackdrop({ corner = 'top-left' }: { corner?: 'top-left' | 'top-right' }) {
  return (
    <svg
      className={`web-backdrop web-backdrop--${corner}`}
      viewBox="0 0 150 150"
      preserveAspectRatio="xMinYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round">
        <path d={spokes} />
        <path d={rings} opacity="0.75" />
      </g>
    </svg>
  )
}
