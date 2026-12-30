#!/usr/bin/env node
// Prepares footage for the web with ffmpeg. Sources are never changed. Exit codes: 0 done, 1 done but look at it, 2 could not.
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, writeSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import * as m from './media.mjs'

const HELP = `Usage: node prepare.mjs <video or folder of images> [next shot …] <output folder> [options]
  --use scroll|drag|play|frames|atlas   scroll by default
       scroll, drag: film.mp4 with every image complete   play: normal light film.mp4
       frames: numbered WebP images                       atlas: all images in one WebP
  --plan choice.json   the answer of choose.mjs: stops if this preparation contradicts it

Picture
  --width 1280         largest width in pixels, never enlarged (360 for an atlas cell)
  --phone 720          also writes film-phone.mp4 at this width
  --quality 1-10       7 by default
  --max-mb 4           lowers the quality, not under 3, until each file fits
  --key auto|#00FF00   the background is one green or magenta colour, to be removed
  --page #F4F0E8       the colour of your page, added to the backgrounds tried
  --still 0            image shown while waiting and when the film fails

Time
  --start 0.5 --end 4  part to keep, in seconds (one shot only)
  --fps 24             images per second; the source's own by default (12 for frames, 24 for a folder)
  --smooth 48          creates images in between, up to this rate
  --loop               ends where it begins: cuts the tail after the image closest to the first
  --until end.png      cuts the tail after the image closest to this one
  --window 24          how many last images --loop and --until look at
  --same 0.003         with --loop and --until, images closer than this to the one before are dropped; 0 keeps all
  --sound              keeps the sound (play, one shot)

Stops and marks, counted in images of the source part, from 0
  --stops closed=0,open=48     where a film played in steps rests
  --states closed,open,inside  several shots: names of the beginning, then of the end of each shot
  --pace 1.6,1                 speed at the ends and in the middle of each step
  --mark lid=20                a moment to find again in the page; may be repeated

Atlas and frames
  --columns 8   --grid 5x3 (columns = across, rows = up and down)
  --steady bottom|center       corrects a slight drift of a transparent subject (8 % at most)

A second folder, "<output>-check", receives the images and figures to look at. Do not publish it.`

const ALPHA = ['frames', 'atlas']
function options() {
  const text = (d) => ({ type: 'string', ...(d && { default: d }) }), yes = { type: 'boolean' }
  let r
  try {
    r = parseArgs({ allowPositionals: true, options: { use: text('scroll'), plan: text(), width: text(), phone: text(), quality: text('7'), 'max-mb': text(), key: text(), page: text(), still: text('0'), start: text(), end: text(), fps: text(), smooth: text(), loop: yes, until: text(), window: text('24'), same: text('0.003'), sound: yes, stops: text(), states: text(), pace: text('1,1'), mark: { type: 'string', multiple: true, default: [] }, columns: text(), grid: text(), steady: text(), help: { ...yes, short: 'h' } } })
  } catch (e) { m.refuse(`${e.message}\n\n${HELP}`) }
  const o = r.values, out = r.positionals.at(-1), inputs = r.positionals.slice(0, -1)
  if (o.help) return { help: true }
  if (!inputs.length) m.refuse(HELP)
  if (!['scroll', 'drag', 'play', ...ALPHA].includes(o.use)) m.refuse(`Unknown use: ${o.use}`)
  for (const [k, min, max] of [['width', 2], ['phone', 2], ['quality', 1, 10], ['max-mb', 0.01], ['still', 0], ['start', 0], ['end', 0], ['fps', 1, 60], ['smooth', 2, 120], ['window', 1], ['same', 0, 1], ['columns', 1]]) if (o[k] !== undefined) o[k] = m.number(k, o[k], min, max)
  if (inputs.length > 1 && (o.start !== undefined || o.end !== undefined || o.loop || o.until || o.stops)) m.refuse('--start, --end, --loop, --until and --stops work on one shot. Prepare the shots first, or use --states.')
  if (o.states && inputs.length < 2) m.refuse('--states names the ends of several shots. For one shot, use --stops.')
  if (o.loop && o.until) m.refuse('Choose --loop or --until.')
  if (o.smooth && o.fps) m.refuse('Choose --fps or --smooth.')
  if (o.steady && (!ALPHA.includes(o.use) || !/^(bottom|center)$/.test(o.steady))) m.refuse('--steady expects bottom or center, with --use frames or atlas.')
  if (o.grid && o.use !== 'atlas') m.refuse('--grid is for --use atlas.')
  if (o.phone && ALPHA.includes(o.use)) m.refuse('--phone is for films. Prepare a second, smaller folder.')
  if (o.sound && (o.use !== 'play' || inputs.length > 1 || o.loop || o.until)) m.refuse('--sound works with --use play and one shot, without --loop or --until.')
  if (o.page) m.colour(o.page)
  o.pace = o.pace.split(',').map((v) => m.number('pace', v, 0.1, 10))
  for (const f of [out, `${out}-check`]) if (existsSync(f) && readdirSync(f).length) m.refuse(`${f} is not empty. Choose another folder.`)
  return { o, inputs, out, check: `${out}-check` }
}
const named = (list, what) => {
  const all = list.map((t) => { const [, name, image] = t.match(/^([^=\s]+)=(\d+)$/) ?? m.refuse(`--${what} expects name=image, for example open=48, not "${t}"`); return { name, image: +image } })
  if (new Set(all.map((x) => x.name)).size < all.length) m.refuse(`--${what}: two identical names`)
  return all
}

m.main(() => {
  const { help, o, inputs, out, check } = options()
  if (help) return console.log(HELP)
  const alpha = ALPHA.includes(o.use), look = [], facts = {}, plan = o.plan && JSON.parse(readFileSync(o.plan, 'utf8'))
  if (plan) {
    if (!plan.passes) m.refuse(`${o.plan} does not pass: ${plan.problems?.join(' ')}`)
    const mine = o.use === 'atlas' ? 'atlas' : o.key ? 'green film' : 'plain film'
    if (o.use !== 'frames' && plan.delivery !== mine) m.refuse(`${o.plan} chose "${plan.delivery}", these options make "${mine}". Change the options, or choose again.`)
    o.width ??= plan.need.width
  }
  const work = mkdtempSync(join(tmpdir(), 'detach-prepare-')), temp = (f) => join(work, f)
  try {
    const shots = inputs.map((p, i) => { mkdirSync(temp(`in${i}`)); return m.source(p, { work: temp(`in${i}`), fps: o.fps }) })
    const first = shots[0], start = o.start ?? 0, end = Math.min(o.end ?? first.length, first.length), rate = Math.min(...shots.map((s) => s.fps))
    if (shots.some((s) => s.hdr)) look.push('The source is HDR. Its colours will look pale: convert it to a normal video first.')
    if (first.alpha && !alpha) look.push('The source is transparent, and this format is not. Use --use atlas or frames, or place it on green first.')
    if (shots.length === 1 && !(end > start)) m.refuse('The part to keep is empty: check --start and --end.')
    if (shots.some((s) => Math.abs(s.width / s.height / (first.width / first.height) - 1) > 0.01)) m.refuse('The shots do not have the same shape. Crop them first.')
    if (o.smooth && o.smooth <= rate) m.refuse(`--smooth ${o.smooth}: the source already has ${+rate.toFixed(2)} images per second.`)
    const fps = o.smooth ?? o.fps ?? (o.use === 'frames' && !first.count ? 12 : first.count ? rate : Math.min(o.use === 'atlas' ? 60 : 30, rate))
    const most = Math.min(...shots.map((s) => s.width)), wish = o.width ?? (o.use === 'atlas' ? 360 : 1280), even = (n) => alpha ? Math.max(1, Math.round(n)) : Math.max(2, Math.round(n / 2) * 2)
    const w = alpha ? Math.round(Math.min(wish, most)) : Math.max(2, Math.floor(Math.min(wish, most) / 2) * 2), h = even(w * first.height / first.width)
    if (wish > most) console.log(`Note: ${wish} pixels wanted, the source has ${most}. It is not enlarged.`)
    const total = Math.round((shots.length > 1 ? shots.reduce((n, s) => n + s.length, 0) : end - start) * fps)
    if (o.use === 'frames' && total > 240) m.refuse(`${total} images: too many for a page. Shorten the shot or lower --fps.`)

    // One lossless working film: trimmed, resized, shots end to end. Everything else is made from it.
    // The part is chosen after decoding: exact to the image.
    const pace = (speed, between) => between ? `minterpolate=fps=${speed}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` : `fps=${speed}`
    const master = (file, speed, between) => m.run('ffmpeg', ['-v', 'error', '-y', ...shots.flatMap((s) => s.input), '-an', '-sn', '-map_metadata', '-1', '-filter_complex',
      shots.map((s, i) => `[${i}:v]${shots.length > 1 ? '' : `trim=${start}:${end},`}setpts=PTS-STARTPTS,${pace(speed, between)},${m.scale(s, w, h)},setsar=1,format=bgra[s${i}]`).join(';') + `;${shots.map((_, i) => `[s${i}]`).join('')}concat=n=${shots.length}[v]`, '-map', '[v]', '-c:v', 'ffv1', file])
    master(temp('all.mkv'), fps, !!o.smooth)
    const small = { w: Math.min(160, w) }; small.h = Math.max(1, Math.round(small.w * h / w))
    const all = { input: ['-i', temp('all.mkv')], alpha: first.alpha }, thumbs = m.decode(all, small.w, small.h)
    if (thumbs.length < 2 && !alpha) m.refuse('Fewer than two images: nothing to play.')

    // Which images stay?
    let keep = thumbs.map((_, i) => i)
    if (o.loop || o.until) {
      const target = o.until ? m.decode(m.source(o.until), small.w, small.h)[0] : thumbs[0], from = Math.max(1, thumbs.length >> 1, thumbs.length - o.window)
      const tail = thumbs.slice(from).map((t, i) => ({ image: from + i, gap: m.gap(t, target) })).reduce((a, b) => b.gap < a.gap ? b : a)
      const kept = [0]
      for (let i = 1; i <= tail.image; i++) if (!m.alike(thumbs[i], thumbs[kept.at(-1)], small.w, small.h, o.same) || (i === tail.image && !o.loop && kept.length > 1 && (kept.pop(), true))) kept.push(i)
      // A loop shows its first image again anyway: an identical last one would be a pause.
      if (o.loop && kept.length > 2 && m.alike(thumbs[kept.at(-1)], thumbs[0], small.w, small.h, Math.max(o.same, 0.004))) kept.pop()
      // A jump is a difference well above the usual one between neighbours.
      const steps = thumbs.slice(1).map((t, i) => m.gap(t, thumbs[i])).sort((a, b) => a - b), usual = steps[steps.length >> 1] * 2.5 + 0.004
      if (tail.gap > usual) look.push(o.loop ? `The end does not come back to the beginning (difference ${tail.gap.toFixed(3)}, about ${usual.toFixed(3)} would pass). The loop will jump.` : `No image is close to ${o.until} (difference ${tail.gap.toFixed(3)}).`)
      facts.tail = { image: tail.image, difference: +tail.gap.toFixed(4), dropped: thumbs.length - kept.length }
      keep = kept
    }
    const ends = [] // last image of each shot, in the working film
    if (shots.length > 1) {
      const sizes = shots.map((s) => m.decode(s, 16, 16, { filter: `setpts=PTS-STARTPTS,${pace(fps, !!o.smooth)}` }).length)
      if (sizes.reduce((a, b) => a + b) !== thumbs.length) m.refuse('The shots could not be counted. Give them the same --fps.')
      facts.joins = []
      let n = 0
      for (const [i, size] of sizes.entries()) {
        n += size; ends.push(n - 1)
        if (i === sizes.length - 1) break
        const [a, b] = m.decode(all, Math.min(w, 640), Math.round(Math.min(w, 640) * h / w), { filter: m.only([n - 1, n]) }), r = m.likeness(a, b, Math.min(w, 640), Math.round(Math.min(w, 640) * h / w)), ok = m.joined(r)
        facts.joins.push({ between: [i + 1, i + 2], ssim: +r.ssim.toFixed(4), difference: +r.gap.toFixed(4), passes: ok })
        if (!ok) look.push(`Shots ${i + 1} and ${i + 2} do not touch: likeness ${r.ssim.toFixed(3)} (at least ${m.JOIN.ssim}), difference ${r.gap.toFixed(3)} (at most ${m.JOIN.gap}).`)
        else keep = keep.filter((x) => x !== n) // the same image twice would be a pause
      }
    }
    const n = keep.length, place = (image) => { if (image >= thumbs.length) m.refuse(`Image ${image} does not exist: the last one is ${thumbs.length - 1}.`); return keep.reduce((best, k, i) => Math.abs(k - image) < Math.abs(keep[best] - image) ? i : best, 0) }
    const spot = (i) => ({ frame: i, p: n > 1 ? +(i / (n - 1)).toFixed(5) : 0 }), still = place(o.still)
    const stops = o.stops ? named(o.stops.split(','), 'stops').map((s) => ({ name: s.name, ...spot(place(s.image)) }))
      : shots.length > 1 ? (o.states?.split(',') ?? [0, ...ends].map((_, i) => `state-${i}`)).map((name, i, l) => { if (l.length !== shots.length + 1) m.refuse(`--states expects ${shots.length + 1} names for ${shots.length} shots.`); return { name, ...spot(i ? place(ends[i - 1]) : 0) } }) : []
    if (stops.some((s, i) => i && s.frame <= stops[i - 1].frame)) m.refuse('Stops must follow each other in the film.')
    if (new Set(stops.map((s) => s.name)).size < stops.length) m.refuse('Two stops have the same name.')
    const marks = Object.fromEntries(named(o.mark, 'mark').map((x) => [x.name, spot(place(x.image))]))

    // The background
    let key
    if (o.key) {
      if (first.alpha) m.refuse('The source is already transparent: leave out --key.')
      key = m.findKey(m.spread(thumbs, 48), small.w, small.h)
      if (o.key !== 'auto') { const c = m.colour(o.key); if (c.some((v, i) => Math.abs(v - key.colour[i]) > 60)) m.refuse(`The edge of the picture is rgb(${key.colour}), far from ${o.key}. Use --key auto.`) }
      facts.key = { colour: key.colour, uneven: key.uneven }
      if (key.uneven > 32) look.push(`The background is uneven: ${key.uneven} levels of difference, 32 at most. Film or generate it again; removing it would leave stains.`)
    }
    const seen = keep.map((i) => key ? m.cutOut(Buffer.from(thumbs[i]), key) : thumbs[i]), faults = m.examine(seen, small.w, small.h)
    if (faults.some((f) => f.fault === 'flash')) look.push(`Light changes suddenly at image ${faults.filter((f) => f.fault === 'flash').map((f) => f.image).slice(0, 8).join(', ')}.`)
    if (faults.some((f) => f.fault === 'empty')) look.push('Some images are empty.')

    if (o.smooth) {
      master(temp('plain.mkv'), rate, false)
      const plain = m.decode({ input: ['-i', temp('plain.mkv')], alpha: first.alpha }, small.w, small.h), bad = (list, count) => list.filter((f) => f.fault !== 'same as the one before').length / count
      const before = bad(m.examine(key ? plain.map((t) => m.cutOut(t, key)) : plain, small.w, small.h), plain.length), after = bad(faults, n)
      facts.smooth = { from: +rate.toFixed(2), to: fps, faultsBefore: +before.toFixed(3), faultsAfter: +after.toFixed(3) }
      if (after > before + 0.02) look.push('The images created in between add jumps. Keep the original rate.')
    }

    mkdirSync(out, { recursive: true }); mkdirSync(check, { recursive: true })
    const pick = `${m.only(keep)},setpts=N/${fps}/TB`, mb = (f) => statSync(f).size / 1048576
    // Tries the wanted quality, then the best one that fits.
    const fit = (file, encode) => {
      encode(o.quality)
      if (!o['max-mb'] || mb(file) <= o['max-mb']) return o.quality
      let low = 6, high = Math.ceil(o.quality * 2) - 1, best = 3
      while (low <= high) { const q = low + high >> 1; encode(q / 2); if (mb(file) <= o['max-mb']) { best = q / 2; low = q + 1 } else high = q - 1 }
      encode(best)
      if (mb(file) > o['max-mb']) look.push(`${file} still weighs ${mb(file).toFixed(2)} MB at the lowest acceptable quality. Shorten the shot or show it smaller.`)
      return best
    }
    // Colours: WebP requires bt601. The film is labelled sRGB, like the page and the poster: measured in Chrome, it is the label that keeps them closest.
    const working = ['-v', 'error', '-y', '-i', temp('all.mkv')], label = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-color_range', 'tv']
    const one = (image, file) => {
      const [picture] = m.stored(grab(image), w, h)
      m.save(key ? m.cutOut(picture, key) : picture, w, h, file, m.webp(o.quality))
    }
    const grab = (image) => { m.run('ffmpeg', [...working, '-vf', `${m.only([keep[image]])},format=rgba`, '-frames:v', '1', '-f', 'rawvideo', temp('one.raw')]); return temp('one.raw') }
    const film = { version: 1, kind: 'film', file: 'film.mp4', poster: 'poster.webp', last: 'last.webp', width: w, height: h, frames: n, fps: +fps.toFixed(4), loop: !!o.loop }

    if (alpha && (o.use === 'atlas' || key || o.steady || first.alpha)) {
      m.run('ffmpeg', [...working, '-vf', `${pick},format=rgba`, '-fps_mode', 'passthrough', '-f', 'rawvideo', temp('kept.raw')])
      let fix = (x) => x
      const images = function* () { let i = 0; for (const x of m.stored(temp('kept.raw'), w, h)) yield fix(key ? m.cutOut(x, key) : x, i++) }
      if (o.steady) {
        const boxes = []
        for (const x of images()) boxes.push(m.box(x, w, h))
        const mid = (f) => boxes.map(f).sort((a, b) => a - b)[boxes.length >> 1]
        if (boxes.some((b) => !b)) m.refuse('An image is empty: the subject cannot be steadied.')
        if (boxes.some((b) => b.width === w && b.height === h)) m.refuse('--steady needs a transparent subject with room around it.')
        const tall = mid((b) => b.height), x = mid((b) => b.x), y = o.steady === 'bottom' ? mid((b) => b.bottom) : mid((b) => b.y)
        const zooms = boxes.map((b) => m.clamp(tall / b.height, 0.92, 1.08))
        facts.steady = { smallest: +Math.min(...zooms).toFixed(3), largest: +Math.max(...zooms).toFixed(3) }
        fix = (image, i) => shift(image, w, h, zooms[i], boxes[i].x, o.steady === 'bottom' ? boxes[i].bottom : boxes[i].y, x, y)
      }
      const chosen = [], wanted = new Set(m.spread([...keep.keys()], 48))
      let bad = 0
      const inspect = (image, i) => {
        if (!wanted.has(i)) return
        if (key) { const f = m.cutFaults(image, w, h); if (f.left > 0.01 || f.holes > 0.005) bad++ }
        chosen.push({ i, image: Buffer.from(image) })
      }
      if (o.use === 'frames') {
        let i = 0
        for (const image of images()) { inspect(image, i); m.save(image, w, h, join(out, `${String(++i).padStart(4, '0')}.webp`), m.webp(o.quality)) }
      } else {
        const [gx, gy] = o.grid ? m.pair('grid', o.grid) : [], columns = gx ?? o.columns ?? Math.min(n, Math.max(1, Math.ceil(Math.sqrt(n * h / w)))), rows = gy ?? Math.ceil(n / columns), W = columns * w, H = rows * h
        if (o.grid && gx * gy !== n) m.refuse(`--grid ${o.grid} needs ${gx * gy} images, there are ${n}.`)
        if (W > 4096 || H > 4096) m.refuse(`The atlas would be ${W} × ${H} pixels, 4096 at most. Reduce --width if the display allows it, or use a film.`)
        const page = Buffer.alloc(W * H * 4), raw = openSync(temp('cells.raw'), 'w')
        let i = 0
        for (const image of images()) {
          inspect(image, i); writeSync(raw, image)
          for (let y = 0; y < h; y++) image.copy(page, ((Math.floor(i / columns) * h + y) * W + i % columns * w) * 4, y * w * 4, (y + 1) * w * 4)
          i++
        }
        closeSync(raw)
        film.quality = fit(join(out, 'atlas.webp'), (q) => m.save(page, W, H, join(out, 'atlas.webp'), m.webp(q)))
        const cell = (k) => page.length && Buffer.concat(Array.from({ length: h }, (_, y) => { const at = ((Math.floor(k / columns) * h + y) * W + k % columns * w) * 4; return page.subarray(at, at + w * 4) }))
        m.save(cell(still), w, h, join(out, 'poster.webp'), m.webp(o.quality)); m.save(cell(n - 1), w, h, join(out, 'last.webp'), m.webp(o.quality))
        Object.assign(film, { kind: 'atlas', file: 'atlas.webp', columns, rows, ...(o.grid && { grid: true }) })
      }
      if (bad) look.push(`${bad} of ${wanted.size} images checked have a stain at the edge or a hole in the subject. Look at check/backgrounds.jpg.`)
      seen.length = 0
      const tw = Math.min(160, w), th = Math.max(1, Math.round(tw * h / w))
      const little = chosen.map((c) => ({ i: c.i, image: shift(c.image, w, h, tw / w, 0, 0, 0, 0, tw, th) }))
      m.sheet(little.map((c) => c.image), tw, th, join(check, 'images.jpg'), { labels: little.map((c) => c.i) })
      backgrounds(m.spread(little, 6), tw, th)
    } else if (alpha) {
      m.run('ffmpeg', [...working, '-vf', `${pick},scale=out_color_matrix=bt601:out_range=tv`, '-fps_mode', 'passthrough', '-c:v', 'libwebp', '-quality', String(50 + o.quality * 4), '-pix_fmt', 'yuv420p', join(out, '%04d.webp')])
    } else {
      const free = o.use !== 'play' // every image complete, so the browser can go to any of them at once
      const encode = (file, width) => fit(join(out, file), (q) => m.run('ffmpeg', [...working, ...(o.sound && first.sound ? ['-ss', String(start), '-to', String(end), '-i', first.path, '-map', '0:v', '-map', '1:a:0', '-c:a', 'aac', '-b:a', '96k', '-shortest'] : []), '-vf', `${pick},scale=${width}:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv`, ...label, '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', String(34 - q * 1.6 + (free ? 2 : 0)), ...(free ? ['-g', '1', '-bf', '0'] : []), '-movflags', '+faststart', join(out, file)]))
      film.quality = encode('film.mp4', w)
      if (o.phone && o.phone < w) { film.phone = 'film-phone.mp4'; film.phoneQuality = encode(film.phone, Math.max(2, Math.floor(o.phone / 2) * 2)) } else if (o.phone) console.log(`Note: no phone version, the film is only ${w} pixels wide.`)
      one(still, join(out, 'poster.webp')); one(n - 1, join(out, 'last.webp'))
      for (const f of ['film.mp4', film.phone].filter(Boolean)) {
        const types = m.run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=pict_type', '-of', 'csv=p=0', join(out, f)]).trim().split(/\s+/)
        if (types.length !== n) m.refuse(`${f} has ${types.length} images instead of ${n}.`)
        if (free && types.some((t) => !t.startsWith('I'))) m.refuse(`${f}: some images are not complete.`)
      }
      if (key) {
        // The background is measured again in what the browser will read, after compression.
        const wanted = m.spread([...keep.keys()], 48)
        facts.cut = []
        for (const f of ['film.mp4', film.phone].filter(Boolean)) {
          const s = m.source(join(out, f)), pictures = m.decode(s, s.width, s.height, { filter: m.only(wanted) })
          if (f === 'film.mp4') { const { uneven, ...k } = m.findKey(pictures, s.width, s.height); film.key = k }
          const faults = pictures.map((x) => m.cutFaults(m.cutOut(x, film.key), s.width, s.height)), left = Math.max(...faults.map((x) => x.left)), holes = Math.max(...faults.map((x) => x.holes))
          facts.cut.push({ file: f, images: wanted.length, edgeLeft: +left.toFixed(4), holes: +holes.toFixed(4), passes: left <= 0.01 && holes <= 0.005 })
          if (left > 0.01) look.push(`${f}: up to ${(left * 100).toFixed(1)} % of the edge keeps some background.`)
          if (holes > 0.005) look.push(`${f}: up to ${(holes * 100).toFixed(1)} % of the subject becomes see-through. It contains the background's colour, or its blur is too wide.`)
          if (faults.some((x) => x.empty)) look.push(`${f}: some images have no subject.`)
          if (f === 'film.mp4') { const tw = Math.min(160, s.width), th = Math.max(1, Math.round(tw * s.height / s.width)); backgrounds(m.spread(pictures, 6).map((x) => ({ image: shift(x, s.width, s.height, tw / s.width, 0, 0, 0, 0, tw, th) })), tw, th) }
        }
      }
    }
    function backgrounds(list, tw, th) { m.sheet(list.map((x) => x.image), tw, th, join(check, 'backgrounds.jpg'), { columns: 6, labels: list.map((x, i) => x.i ?? i), backs: [[255, 255, 255], [10, 10, 12], [230, 40, 110], [20, 110, 240], ...(o.page ? [m.colour(o.page)] : [])] }) }

    if (seen.length) { const some = m.spread([...seen.keys()], 96); m.sheet(some.map((i) => seen[i]), small.w, small.h, join(check, 'images.jpg'), { labels: some }) }
    if (stops.length) Object.assign(film, { stops, pace: { ends: o.pace[0], middle: o.pace[1] } })
    if (Object.keys(marks).length) film.marks = marks
    if (o.use !== 'frames') writeFileSync(join(out, 'film.json'), JSON.stringify(film, null, 2) + '\n')
    const files = readdirSync(out), size = files.reduce((a, f) => a + mb(join(out, f)), 0)
    if (size > 4 && !o['max-mb']) look.push('Heavy for a page: shorten the shot, reduce --width, then --quality.')
    writeFileSync(join(check, 'report.json'), JSON.stringify({ command: process.argv.slice(2), sources: shots.map((s) => ({ file: s.path, width: s.width, height: s.height, fps: +s.fps.toFixed(3), seconds: +s.length.toFixed(3) })), images: { working: thumbs.length, kept: n }, ...facts, faults, look, megabytes: +size.toFixed(3) }, null, 2) + '\n')
    console.log(`${o.use === 'frames' ? `${n} images` : files.filter((f) => f !== 'film.json').join(', ')}: ${(n / fps).toFixed(2)} s at ${+fps.toFixed(2)} images per second, ${w} × ${h}, ${size.toFixed(2)} MB, in ${out}`)
    console.log(`Look at ${join(check, 'images.jpg')}${key ? ' and backgrounds.jpg' : ''} before going further.`)
    for (const l of look) console.log(`· ${l}`)
    process.exitCode = look.length ? 1 : 0
  } finally { rmSync(work, { recursive: true, force: true }) }
})

// Resizes and moves an image: the point (fx, fy) goes to (tx, ty). Averages when reducing, colours weighted by transparency.
function shift(image, w, h, zoom, fx, fy, tx, ty, W = w, H = h) {
  const out = Buffer.alloc(W * H * 4), n = Math.max(1, Math.round(1 / zoom))
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0, a = 0
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (x + (i + 0.5) / n - tx) / zoom + fx - 0.5, v = (y + (j + 0.5) / n - ty) / zoom + fy - 0.5, x0 = Math.floor(u), y0 = Math.floor(v)
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const X = x0 + dx, Y = y0 + dy
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue
        const k = (Y * w + X) * 4, share = (dx ? u - x0 : 1 - u + x0) * (dy ? v - y0 : 1 - v + y0) * image[k + 3]
        r += image[k] * share; g += image[k + 1] * share; b += image[k + 2] * share; a += share
      }
    }
    if (a > 0) { const o = (y * W + x) * 4; out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = Math.min(255, a / (n * n)) }
  }
  return out
}
