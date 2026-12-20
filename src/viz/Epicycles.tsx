import { useEffect, useMemo, useRef, useState } from 'react'
import { sumTerms, targetWave, type Term, type WaveKind } from '../lib/fourier'
import { useAnimationFrame } from '../lib/useAnimationFrame'
import { useT } from '../i18n'

type Props = {
  terms: Term[]
  kind: WaveKind
  omega: number
  running: boolean
  showTarget?: boolean
  resetKey?: number
}

const TURN = Math.PI * 2
const SAMPLES = 2048

export function usePlayback() {
  const [running, setRunning] = useState(false)
  useEffect(() => {
    setRunning(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])
  return [running, () => setRunning((v) => !v)] as const
}

/** One cycle of the current sum. Changing a slider updates the entire trace, even on pause. */
function trace(terms: Term[]) {
  return Float32Array.from({ length: SAMPLES }, (_, i) => sumTerms(terms, i * TURN / SAMPLES))
}

export function Epicycles({ terms, kind, omega, running, showTarget, resetKey }: Props) {
  const { t } = useT()
  const ref = useRef<HTMLCanvasElement>(null)
  const theta = useRef(0.7)
  const samples = useMemo(() => trace(terms), [terms])
  const redraw = useRef(draw)

  useEffect(() => {
    theta.current = resetKey ? 0 : 0.7
  }, [resetKey, kind])

  useEffect(() => {
    redraw.current = draw
    draw()
  }, [terms, kind, showTarget, resetKey])

  useEffect(() => {
    const canvas = ref.current!
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      redraw.current()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const theme = new MutationObserver(() => redraw.current())
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      observer.disconnect()
      theme.disconnect()
    }
  }, [])

  useAnimationFrame((dt) => {
    theta.current = (theta.current + dt * omega) % TURN
    draw()
  }, running)

  return <canvas ref={ref} className="epicycles" role="img" aria-label={t('fourier.diagram')} />

  function draw() {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !canvas.width || !canvas.height) return
    // Keep the complete chain inside the left half even when every arm lines up.
    const w = 660
    const h = w * canvas.height / canvas.width
    const cx = 159
    const cy = h / 2
    const start = 322
    const span = w - start - 12
    const amp = Math.min(cy * 0.62, (cx - 12) / terms.reduce((s, term) => s + Math.abs(term.a), 0))
    const angle = theta.current
    const css = getComputedStyle(canvas)
    const color = (name: string) => css.getPropertyValue('--' + name).trim()
    const colors = ['accent', 'blue', 'green', 'pink', 'purple'].map(color)
    const blue = colors[1]
    ctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.lineJoin = ctx.lineCap = 'round'

    ctx.strokeStyle = color('text-muted')
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.45
    ctx.beginPath()
    ctx.moveTo(8, cy)
    ctx.lineTo(w - 8, cy)
    ctx.moveTo(cx, 12)
    ctx.lineTo(cx, h - 12)
    ctx.moveTo(start, 12)
    ctx.lineTo(start, h - 12)
    for (let i = 0; i <= 16; i++) {
      const x = start + i * span / 16
      ctx.moveTo(x, cy - 3)
      ctx.lineTo(x, cy + 3)
    }
    ctx.stroke()

    const radiansPerPixel = TURN * 1.72 / span
    if (showTarget) {
      ctx.beginPath()
      ctx.setLineDash([4, 5])
      ctx.lineWidth = 1.5
      ctx.globalAlpha = 0.75
      for (let i = 0; i <= span; i++) {
        ctx.lineTo(start + i, cy - amp * targetWave(kind, angle - i * radiansPerPixel))
      }
      ctx.stroke()
      ctx.setLineDash([])
    }

    let x = cx
    let y = cy
    for (const [i, { n, a }] of terms.entries()) {
      const ink = colors[i % colors.length]
      const r = Math.abs(a) * amp
      ctx.strokeStyle = ink
      ctx.globalAlpha = i === 0 ? 0.83 : 0.6
      ctx.lineWidth = i === 0 ? 1.9 : 1.6
      ctx.beginPath()
      ctx.arc(x, y, r, 0, TURN)
      ctx.stroke()
      if (i === 0) {
        ctx.globalAlpha = 0.48
        ctx.beginPath()
        for (let tick = 0; tick < 60; tick++) {
          const dx = Math.cos(TURN * tick / 60)
          const dy = Math.sin(TURN * tick / 60)
          const end = r + (tick % 5 === 0 ? 10 : 6)
          ctx.moveTo(x + dx * (r + 3), y + dy * (r + 3))
          ctx.lineTo(x + dx * end, y + dy * end)
        }
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.lineWidth = i === 0 ? 4 : 2.8
      circle(ctx, x, y, i === 0 ? 4.5 : 3, ink)
      ctx.beginPath()
      ctx.moveTo(x, y)
      x += amp * a * Math.cos(n * angle)
      y -= amp * a * Math.sin(n * angle)
      ctx.lineTo(x, y)
      ctx.stroke()
    }

    ctx.strokeStyle = blue
    ctx.globalAlpha = 0.75
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.setLineDash([4, 5])
    ctx.moveTo(x, y)
    ctx.lineTo(start, y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
    ctx.lineWidth = 3
    ctx.shadowBlur = 10
    ctx.shadowColor = blue
    ctx.beginPath()
    ctx.moveTo(start, y)
    for (let i = 0.5; i <= span; i += 0.5) {
      const sample = Math.round((angle - i * radiansPerPixel) * SAMPLES / TURN)
      ctx.lineTo(start + i, cy - amp * samples[(sample + 2 * SAMPLES) % SAMPLES])
    }
    ctx.stroke()
    circle(ctx, start, y, 5, blue)
    circle(ctx, x, y, 6, blue)
    ctx.shadowBlur = 0
    circle(ctx, x, y, 3.5, '#fff')
  }
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TURN)
  ctx.fill()
}
