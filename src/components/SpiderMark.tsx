/** Original eight-legged mark used as the product logo. */
const LEG_PATHS = [
  'M 274 214 C 312 188 346 176 374 198',
  'M 277 238 C 320 226 358 226 388 250',
  'M 277 262 C 320 262 358 272 384 300',
  'M 272 284 C 310 296 342 316 361 348',
]

export function SpiderMark({ className }: { className?: string }) {
  const legs = LEG_PATHS.map((d) => <path key={d} d={d} />)

  return (
    <svg
      className={className}
      viewBox="118 168 276 192"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <g stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
        <g>{legs}</g>
        <g transform="translate(512 0) scale(-1 1)">{legs}</g>
      </g>
      <g fill="currentColor">
        <ellipse cx="256" cy="288" rx="36" ry="50" />
        <ellipse cx="256" cy="226" rx="25" ry="29" />
      </g>
    </svg>
  )
}
