/**
 * Original comic-style exercise illustrations.
 *
 * The same masked athlete appears in all three: a red masked head with angular
 * white eye shapes, bold white limbs, drawn from scratch as plain geometry. No
 * existing costume, emblem or artwork is referenced.
 */
export type ExerciseName = 'pull-up' | 'push-up' | 'air-squat'

type FigureProps = {
  exercise: ExerciseName
  className?: string
}

/** Mask with angular eyes, rotated to follow the athlete's posture. */
function Head({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <circle r="10" fill="var(--red)" />
      <path d="M -7.5 -2.5 L -1.5 -4.5 L -2.5 1.5 Z" fill="var(--white)" />
      <path d="M 7.5 -2.5 L 1.5 -4.5 L 2.5 1.5 Z" fill="var(--white)" />
    </g>
  )
}

function PullUp() {
  return (
    <>
      {/* Bar */}
      <path d="M 14 20 H 106" stroke="var(--red)" strokeWidth="6" strokeLinecap="round" />
      <path d="M 18 12 V 20 M 102 12 V 20" stroke="var(--red)" strokeWidth="5" strokeLinecap="round" />
      {/* Arms pulling */}
      <path d="M 46 23 L 51 50" />
      <path d="M 74 23 L 69 50" />
      {/* Hands */}
      <path d="M 44 22 H 50 M 70 22 H 76" strokeWidth="7" />
      {/* Torso */}
      <path d="M 60 50 L 60 79" strokeWidth="9" />
      {/* Legs hanging, knees bent back */}
      <path d="M 60 79 C 67 90 71 97 68 107" />
      <path d="M 60 79 C 53 90 49 97 52 107" />
      <Head x={60} y={41} />
    </>
  )
}

function PushUp() {
  return (
    <>
      {/* Ground */}
      <path d="M 10 106 H 110" stroke="var(--red)" strokeWidth="6" strokeLinecap="round" />
      {/* Torso, hips, legs in one plank line */}
      <path d="M 43 63 L 73 77" strokeWidth="9" />
      <path d="M 73 77 L 101 96" />
      {/* Foot */}
      <path d="M 97 100 L 104 94" strokeWidth="7" />
      {/* Arm, elbow bent */}
      <path d="M 43 63 Q 33 84 45 100" />
      <path d="M 40 100 H 50" strokeWidth="7" />
      <Head x={31} y={57} rotate={-18} />
    </>
  )
}

function AirSquat() {
  return (
    <>
      {/* Ground */}
      <path d="M 10 108 H 110" stroke="var(--red)" strokeWidth="6" strokeLinecap="round" />
      {/* Torso, leaning forward over the hips */}
      <path d="M 59 45 L 48 73" strokeWidth="9" />
      {/* Arms reaching forward */}
      <path d="M 59 48 L 87 45" />
      <path d="M 87 45 H 92" strokeWidth="7" />
      {/* Thigh and shin: hips below knee level */}
      <path d="M 48 73 L 77 80" />
      <path d="M 77 80 L 70 103" />
      {/* Foot */}
      <path d="M 62 103 H 82" strokeWidth="7" />
      <Head x={62} y={35} rotate={8} />
    </>
  )
}

const FIGURES = {
  'pull-up': PullUp,
  'push-up': PushUp,
  'air-squat': AirSquat,
}

export function ExerciseFigure({ exercise, className }: FigureProps) {
  const Figure = FIGURES[exercise]

  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="var(--white)"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Figure />
    </svg>
  )
}
