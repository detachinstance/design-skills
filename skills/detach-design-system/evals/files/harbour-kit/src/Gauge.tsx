type Props = { value: number }

/** Share of berths taken. Draws on a canvas, so it reads the colour by name. */
export function Gauge({ value }: Props) {
  const draw = (c: HTMLCanvasElement | null) => {
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    ctx.fillStyle = getComputedStyle(c).getPropertyValue('--chart-line')
    ctx.fillRect(0, 0, c.width * value, c.height)
  }
  return <canvas ref={draw} role="img" aria-label={`${Math.round(value * 100)} % of berths taken`} />
}
