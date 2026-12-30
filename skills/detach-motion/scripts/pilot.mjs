#!/usr/bin/env node
// Remembers exactly what was approved after the first shot, so that the next ones are made from it. Exit codes: 0 valid, 1 something changed, 2 could not.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { main, refuse } from './media.mjs'

const HELP = `Usage:
  node pilot.mjs approve pilot.json --by "Name" --contract contract.json --first K0.png --last K1.png --video shot-1.mp4 --page page.png [--identity identity.md] [--note "…"]
      to run only after the person has seen the shot on the page and said yes
  node pilot.mjs check pilot.json
      before each further shot: are the approved files still the same?
  node pilot.mjs relay <last image of a shot> <first image given for the next>
      are they the same file?`
const print = (file) => { if (!existsSync(file)) refuse(`Not found: ${file}`); const data = readFileSync(file); if (!data.length) refuse(`Empty file: ${file}`); return createHash('sha256').update(data).digest('hex') }
const joined = (file) => { let c; try { c = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { refuse(`${file} is not valid JSON: ${e.message}`) } return typeof c.joined === 'boolean' ? c.joined : refuse(`${file} must say "joined": true or false.`) }

main(() => {
  const text = { type: 'string' }, needed = ['contract', 'first', 'last', 'video', 'page']
  let r
  try { r = parseArgs({ allowPositionals: true, options: { ...Object.fromEntries([...needed, 'identity', 'by', 'note'].map((k) => [k, text])), help: { type: 'boolean', short: 'h' } } }) } catch (e) { refuse(`${e.message}\n\n${HELP}`) }
  const o = r.values, [what, a, b] = r.positionals
  if (o.help) return console.log(HELP)
  if (what === 'relay' && a && b) {
    const same = print(a) === print(b)
    console.log(same ? 'Same file: the next shot starts where the last one ended.' : '· Not the same file. Give the next shot the last image extracted from the previous film.')
    process.exitCode = same ? 0 : 1
  } else if (what === 'approve' && a) {
    const absent = [...needed, 'by'].filter((k) => !o[k])
    if (absent.length) refuse(`Missing: ${absent.map((k) => `--${k}`).join(', ')}`)
    if (existsSync(a)) refuse(`${a} exists already. An approval is not replaced: write a new one.`)
    const files = Object.fromEntries([...needed, 'identity'].filter((k) => o[k]).map((k) => [k, { file: relative(dirname(resolve(a)), resolve(o[k])), sha256: print(o[k]) }]))
    writeFileSync(a, JSON.stringify({ version: 1, approvedBy: o.by, date: new Date().toISOString(), joined: joined(o.contract), ...(o.note && { note: o.note }), files }, null, 2) + '\n')
    console.log(`Approved by ${o.by}: ${a}`)
  } else if (what === 'check' && a) {
    if (!existsSync(a)) refuse(`No approval: ${a}. The first shot must be seen and accepted before the others are made.`)
    const pilot = JSON.parse(readFileSync(a, 'utf8')), at = (f) => resolve(dirname(resolve(a)), f), changed = []
    if (!pilot.approvedBy || !pilot.files?.contract) refuse(`${a} is not an approval.`)
    for (const [k, f] of Object.entries(pilot.files)) if (!existsSync(at(f.file))) changed.push(`${k} is missing: ${f.file}`); else if (print(at(f.file)) !== f.sha256) changed.push(`${k} has changed: ${f.file}`)
    for (const c of changed) console.log(`· ${c}`)
    console.log(changed.length ? 'The approval no longer applies: show the shot again.' : `Still valid, approved by ${pilot.approvedBy}. Shots ${pilot.joined ? 'follow without a cut' : 'are independent'}.`)
    process.exitCode = changed.length ? 1 : 0
  } else refuse(HELP)
})
