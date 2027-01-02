// Runs inside a blank page, on finished screenshots. Each function receives data addresses and returns plain values.

// Named parts of a drawing, looked for in the page. Areas are in pixels of the drawing.
export async function parts([ref, now, zones]) {
  const open = async (s) => { const i = new Image(); i.src = s; await i.decode(); return i }
  const [a, b] = [await open(ref), await open(now)], k = b.width / a.width
  const read = (image, x, y, w, h, tw, th) => { const c = Object.assign(document.createElement('canvas'), { width: tw, height: th }), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#7f7f7f'; g.fillRect(0, 0, tw, th); g.imageSmoothingQuality = 'high'; g.drawImage(image, x, y, w, h, 0, 0, tw, th); return g.getImageData(0, 0, tw, th).data }
  const grey = (d) => Float32Array.from({ length: d.length / 4 }, (_, i) => 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2])
  const spread = (g) => { const m = g.reduce((s, v) => s + v, 0) / g.length; return Math.sqrt(g.reduce((s, v) => s + (v - m) ** 2, 0) / g.length) }
  return zones.map(({ name, area: [x, y, w, h] }) => {
    if (x + w > a.width || y + h > a.height) return { name, verdict: 'outside the drawing' }
    // A long thin part, such as a footer, needs more detail than a square one, within what can be searched in a second.
    const s = Math.min(1, Math.max(64 / Math.max(w, h), Math.min(16 / Math.min(w, h), (1e9 / (w * h * (a.width / 1.5) ** 2)) ** 0.25))), tw = Math.max(4, Math.round(w * s)), th = Math.max(4, Math.round(h * s))
    const model = read(a, x, y, w, h, tw, th), g1 = grey(model), s1 = spread(g1), m1 = g1.reduce((p, v) => p + v, 0) / g1.length
    // Look around the expected place, up to a third of the page width away.
    const reach = Math.round(a.width / 3 * s), sw = tw + reach * 2, sh = th + reach * 2, field = read(b, (x - reach / s) * k, (y - reach / s) * k, sw / s * k, sh / s * k, sw, sh), g2 = grey(field)
    const like = (dx, dy) => {
      let m = 0, c = 0, v = 0
      for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) m += g2[(j + dy) * sw + i + dx]
      m /= tw * th
      for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const q = g2[(j + dy) * sw + i + dx] - m; c += (g1[j * tw + i] - m1) * q; v += q * q }
      const s2 = Math.sqrt(v / (tw * th)); return s1 < 2 ? (s2 < 2 ? 1 : 0) : s2 < 1 ? 0 : c / (tw * th) / (s1 * s2)
    }
    let here = -1, best = { v: -1 }
    for (let dy = 0; dy <= reach * 2; dy++) for (let dx = 0; dx <= reach * 2; dx++) { const v = like(dx, dy); if (Math.max(Math.abs(dx - reach), Math.abs(dy - reach)) <= 1) here = Math.max(here, v); if (v > best.v) best = { v, dx, dy } }
    const at = here > 0.75 ? { dx: reach, dy: reach } : best
    const colour = (d, ox, oy, width) => { const t = [0, 0, 0]; for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) for (let c = 0; c < 3; c++) t[c] += d[((j + oy) * width + i + ox) * 4 + c]; return t.map((v) => v / (tw * th)) }
    const c1 = colour(model, 0, 0, tw), c2 = colour(field, at.dx, at.dy, sw), off = Math.round(Math.hypot(...c1.map((v, i) => v - c2[i]))), likeness = Math.round(Math.max(0, here) * 100)
    if (s1 < 2) return { name, likeness, verdict: here > 0.75 && off <= 24 ? 'same' : 'different' } // a flat area looks like any other: it cannot be said to have moved
    if (here > 0.75) return off > 24 ? { name, likeness, verdict: 'other colours' } : { name, likeness, verdict: 'same' }
    if (best.v > 0.8) return { name, likeness, verdict: 'moved', by: [Math.round((best.dx - reach) / s), Math.round((best.dy - reach) / s)] }
    // The colours that make up the part: if they are gone from its place, it is not there any more, even when something else shows through.
    const bins = (d, ox, oy, width) => { const m = new Map(); for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const p = ((j + oy) * width + i + ox) * 4, key = [0, 1, 2].map((c) => d[p + c] >> 5).join(); m.set(key, (m.get(key) ?? 0) + 1 / (tw * th)) } return m }
    const then = bins(model, 0, 0, tw), left = bins(field, reach, reach, sw), main = [...then].sort((p, q) => q[1] - p[1])[0]
    const flat = spread(Float32Array.from({ length: tw * th }, (_, i) => g2[(Math.floor(i / tw) + reach) * sw + i % tw + reach]))
    return { name, likeness, verdict: flat < s1 * 0.25 ? 'missing' : main[1] > 0.25 && (left.get(main[0]) ?? 0) < main[1] * 0.1 ? 'missing or replaced' : 'different' }
  })
}
