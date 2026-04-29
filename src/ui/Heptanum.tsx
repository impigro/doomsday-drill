type Props = {
  value: number
  className?: string
}

const R = 42
const CX = 50
const CY = 50
const SECTOR_DEG = 360 / 7

// V[0] = bottom-right vertex (90° - half-sector), V[1] = bottom-left, then
// clockwise up the left side. Sector k = triangle [center, V[k], V[k+1]]:
// sector 0 is the bottom slice, sector 1 the bottom-left, etc.
const VERTICES: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: 7 },
  (_, i) => {
    const rad = ((90 - SECTOR_DEG / 2 + i * SECTOR_DEG) * Math.PI) / 180
    return [CX + R * Math.cos(rad), CY + R * Math.sin(rad)] as const
  },
)

const fmt = (n: number) => n.toFixed(2)

export function Heptanum({ value, className }: Props) {
  const n = ((value % 7) + 7) % 7
  const outline = VERTICES.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')
  const [ax, ay] = VERTICES[n]
  const [bx, by] = VERTICES[(n + 1) % 7]
  const slice = `${CX},${CY} ${fmt(ax)},${fmt(ay)} ${fmt(bx)},${fmt(by)}`
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon
        points={outline}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {n > 0 && <polygon points={slice} fill="currentColor" />}
    </svg>
  )
}
