import { useEffect, useRef } from 'react'
import type { FlowMode } from '../components/FlowControl'
import { useAnimationFrame } from '../lib/useAnimationFrame'

/** Straight sections of wire, ordered from the positive terminal towards the negative. */
export type Wire = readonly [x1: number, y1: number, x2: number, y2: number]

type Props = {
  wires: readonly Wire[]
  current: number
  flow: FlowMode
  running?: boolean
}

const spacing = 36

/** Both views share one phase. The markers stay on the wires, outside the components. */
export function CurrentDots({ wires, current, flow, running = true }: Props) {
  const positive = useRef<SVGGElement>(null)
  const negative = useRef<SVGGElement>(null)
  const offset = useRef(0)
  const visible = current !== 0

  const place = (group: SVGGElement | null, direction: number) => {
    if (!group) return
    const lane = flow === 'both' ? direction * 6 : 0
    let index = 0
    let start = 0
    for (const [x1, y1, x2, y2] of wires) {
      const length = Math.hypot(x2 - x1, y2 - y1)
      const dx = (x2 - x1) / length
      const dy = (y2 - y1) / length
      const phase = (spacing / 2 + direction * offset.current - start) % spacing
      for (let s = phase < 0 ? phase + spacing : phase; s < length; s += spacing) {
        // Keep the two tracks on opposite sides of the wire, clear of junctions.
        const edge = Math.min(s, length - s)
        if (edge < Math.abs(lane)) continue
        const scale = Math.min(1, (edge - Math.abs(lane)) / 6)
        const x = x1 + dx * s - dy * lane
        const y = y1 + dy * s + dx * lane
        group.children[index++].setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)
      }
      start += length
    }
    while (index < group.children.length) group.children[index++].setAttribute('transform', 'scale(0)')
  }

  const draw = () => {
    place(positive.current, 1)
    place(negative.current, -1)
  }

  useEffect(() => {
    // A paused diagram can still change views.
    if (!running) draw()
  }, [running, flow, wires, visible])

  useAnimationFrame((dt) => {
    // Advancing by half a spacing or more can make the dots appear to reverse.
    offset.current = (offset.current + Math.min(70 * current * dt, spacing * 0.4)) % spacing
    draw()
  }, running && visible)

  const length = wires.reduce((sum, [x1, y1, x2, y2]) => sum + Math.hypot(x2 - x1, y2 - y1), 0)
  const markers = (electron: boolean) => (
    <g ref={electron ? negative : positive} fill={electron ? 'var(--blue)' : 'var(--accent)'} aria-hidden="true">
      {Array.from({ length: Math.ceil(length / spacing) }, (_, i) => (
        <g key={i} transform="scale(0)">
          <circle r={5} stroke="var(--bg-elev)" strokeWidth={0.8} />
          <path d={electron ? 'M-3 0 H3' : 'M-3 0 H3 M0 -3 V3'} stroke="var(--bg-elev)" strokeWidth={1.6} />
        </g>
      ))}
    </g>
  )

  return (
    <>
      <path
        d={wires.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`).join(' ')}
        fill="none" stroke="var(--text)" strokeWidth={2.5} strokeLinecap="round"
      />
      {visible && flow !== 'electrons' && markers(false)}
      {visible && flow !== 'conventional' && markers(true)}
    </>
  )
}
