// Tries the audit on small projects with a known answer: faults that must be found, and correct code that must stay quiet. Usage: node test.mjs
import { spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SCALE, added, audit, repairs } from './audit.mjs'
import { comparePairs, contrast, distance, parseColour, readable, simulate } from './colour.mjs'
import { checkJudged } from './check-system.mjs'
import { page, problems } from './board.mjs'
import { LAWS, accessProblems, countries } from './laws.mjs'
import { compareFigma, joinFigma, studyFigma } from './figma.mjs'
import { CRITERIA, RULES, accessReport } from './wcag.mjs'

let failed = 0
const verdict = (ok, name, detail) => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + JSON.stringify(detail)}`) }
const project = (files) => new Map(Object.entries(files)), run = (files, options) => audit(project(files), options)
const found = (r, level = 'fault') => r.findings.filter((f) => f.level === level && !['guide', 'pull'].includes(f.check)).map((f) => f.subject)
// Every fault expected, and none besides.
const faults = (name, files, expected, options) => { const got = found(run(files, options)).sort(); verdict(got.join('\n') === [...expected].sort().join('\n'), name, got) }

/* Colours */
verdict(readable(parseColour('hsl(217 91% 60%)')) === '#3c83f6', 'hsl', readable(parseColour('hsl(217 91% 60%)')))
verdict(distance(parseColour('oklch(62.8% 0.2577 29.23)'), parseColour('#ff0000')) < 0.002, 'oklch', readable(parseColour('oklch(62.8% 0.2577 29.23)')))
verdict(contrast(parseColour('#000'), parseColour('white')) === 21 && parseColour('#12345') === null && parseColour('rgb(1 2)') === null, 'contrast, and values that are not colours')

{
  // Published results: the vignette "Color Vision Deficiency Emulation" of the R package colorspace, deutan(rainbow(11, end = 2/3)).
  const from = '#FF0000 #FF6600 #FFCC00 #CCFF00 #66FF00 #00FF00 #00FF66 #00FFCC #00CCFF #0066FF #0000FF'.split(' '), to = '#A39000 #B8A400 #F2D820 #FFEC35 #F5DB39 #EFD63A #EBD773 #DDDAD0 #93B3FE #0067FC #003DFB'.toLowerCase()
  const seen = (v, l) => l.map((c) => readable(simulate(parseColour(c), v))).join(' ')
  verdict(seen('deutan', from) === to, 'colour blindness: eleven published results', seen('deutan', from))
  verdict(['protan', 'deutan', 'tritan'].map((v) => seen(v, ['#ff0000', '#808080'])).join() === '#6d5f00 #808080,#a39000 #808080,#ff000f #808080', 'colour blindness: red in the three forms, and a grey that does not move')
  const call = (...a) => spawnSync(process.execPath, [fileURLToPath(new URL('./colour.mjs', import.meta.url)), ...a], { encoding: 'utf8' })
  const close = call('success=#388e3c', 'error=#d32f2f')
  verdict(close.status === 1 && close.stdout.includes('deutan') && !close.stdout.includes('usual sight'), 'a red and a green that meet', close.stdout + close.stderr)
  verdict(call('#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7').status === 0, 'quiet: a palette made for colour-blind readers')
  verdict(call('a=#388e3c', 'b=#d32f2f', '--apart', '0.02').status === 0 && call('a=#12').status === 2 && call('a=#fff', 'b=#0008').status === 2 && call('a=#fff', 'b=#000', '--apart', 'x').status === 2, 'another distance, and colours that cannot be compared')
  verdict(comparePairs(['#111', '#eee', '#121212'].map((c) => ({ name: c, colour: parseColour(c) })))[0].pair.join() === '#111,#121212', 'the closest pair comes first')
}

/* Values */
const root = ':root{--ink:#1a2233;--card-surface:#ffffff;--space-m:16px;--radius:8px}.u{color:var(--ink);background:var(--card-surface);padding:var(--space-m);border-radius:var(--radius)}'
faults('a clean file', { 'a.css': root }, [])
faults('same value, almost the same value, other spelling', { 'a.css': root + '.a{color:#1A2233}.b{color:#1b2333}.c{padding:1rem 17px}.d{border-color:rgb(26,34,51)}' }, ['#1A2233 = --ink', '#1b2333 ~ --ink', '16px = --space-m', '17px ~ --space-m'])
faults('a value used twice is not a fault, three times it is', { 'a.css': root + '.a{color:#c02222}.b{color:#c02222}.c{gap:40px}.d{gap:40px}.e{gap:40px}' }, ['40px unnamed space'])
faults('white text is not the white of a surface', { 'a.css': root + '.a{color:#fff}' }, [])
faults('quiet: fallback, hairline, pill, percent, url, comment, print, calc', { 'a.css': root + '.a{color:var(--ink,#1a2233);border:1px solid;border-radius:999px;margin:-16px 5%;background:url(a#1a2233.png)}/* color:#1a2233 */@media print{.a{color:#1a2233}}.b{padding:calc(16px + 1vw)}' }, [])
faults('a drawing and an e-mail keep their colours', { 'a.css': root, 'a.html': '<svg><path fill="#1a2233" style="color:#1a2233"/></svg>', 'emails/hello.html': '<p style="color:#1a2233">' }, [])
faults('style attributes, style objects, tagged templates, class names', { 'a.css': root, 'a.html': '<p style="color:#1a2233">', 'B.jsx': '/** B */export const B = () => <p style={{ padding: 16, borderRadius: \'8px\' }} className="border-[#1b2333] text-[#1b2333]" />', 'c.js': 'const C = styled.div`padding: ${x}; margin: 17px;`' }, ['#1a2233 = --ink', '16px = --space-m', '8px = --radius', '#1b2333 ~ --ink', '17px ~ --space-m'])
faults('Sass: nesting, variables, line comments', { 'a.scss': '$ink: #1a2233; // #1a2233\n.a { color: $ink; .b & { color: #1a2233 } &:hover { background: url(http://x.fr/a.png) } }' }, ['#1a2233 = $ink'])

/* Names */
faults('undefined and unused names', { 'a.css': root + ':root{--old:#0a7}.a{color:var(--inc)}' }, ['--inc undefined', '--old unused'])
faults('a name whose value is copied by hand is one fault', { 'a.css': root + ':root{--space-l:24px}.a{gap:24px}' }, ['24px = --space-l'])
faults('quiet: fallback, local name, name set or read by a script, name built by a program', { 'a.css': ':root{--read:#0a7;--tone-red:#a11}.a{color:var(--x,red);--l:2px;width:var(--l);height:var(--w);color:var(--tone-blue)}', 'a.js': "el.style.setProperty('--w', w); get('--read'); s = `var(--tone-${t})`" }, [])
faults('token files: broken alias, value that differs from the CSS', { 'a.tokens.json': JSON.stringify({ color: { $type: 'color', ink: { $value: '#1a2234' }, link: { $value: '{color.ink}' }, bad: { $value: '{color.none}' } } }), 'a.css': ':root{--color-ink:#1a2233}.a{color:var(--color-ink)}' }, ['color.bad broken', 'color.ink differs'])
const library = run({ 'package.json': '{"name":"kit","main":"i.js"}', 'a.css': ':root{--old:#0a7}' })
verdict(!found(library).length && found(library, 'look').includes('--old unused'), 'an unused name of a published library is only worth a look', found(library))

/* Contrast, focus, appearances */
faults('pale text, in the default and the dark appearance', { 'a.css': ':root{--t-text:#767676;--t-bg:#fff}[data-theme="dark"]{--t-bg:#777}.a{color:var(--t-text);background:var(--t-bg)}.b{color:#999;background:#eee}' }, ['.a in the dark appearance', '.b', '--t-text missing in dark'])
faults('quiet: disabled, large text, image behind, transparent background', { 'a.css': '.a:disabled{color:#999;background:#fff}.b{color:#888;background:#fff;font-size:32px}.c{color:#9a9a9a;background:#fff url(a.png)}.d{color:#aaa;background:transparent}' }, [])
verdict(found(run({ 'a.css': ':root{--p-bg:#fff}.dark{--p-bg:#111}body{background:var(--p-bg)}.a{color:#1d4ed8}.b{color:#fff}' }), 'look').some((x) => x === '.a on the page in dark'), 'a hand-written text that dark makes unreadable')
faults('names made to go together', { 'a.css': ':root{--card:#fff;--card-foreground:#aaa}.a{background:var(--card)}.b{color:var(--card-foreground)}' }, ['--card-foreground on --card'])
faults('focus removed', { 'a.css': 'a{outline:none}.b:focus{outline:0}.c:focus{outline:none}.c:focus-visible{box-shadow:0 0 0 3px red}.d:focus:not(:focus-visible){outline:0}' }, ['a outline', '.b:focus outline'])
faults('quiet: ring drawn by the card, the pill or a handler, title that only a script reaches', { 'a.jsx': 'const A=()=><div className="has-[a:focus-visible]:outline"><a className="outline-none" href="/a">A</a></div>', 'b.jsx': 'const B=()=><h3 tabIndex={-1} className="outline-none">B</h3>', 'c.jsx': 'const C=()=><button className="outline-none" onFocus={() => show(true)}>C</button>' }, [])
{
  const base = { 'brands/acme/theme.css': ':root{--color-text:#111111}[data-brand=acme]{--color-text:#222222;--color-acme-red:#aa0000}', 'brands/acme/a.css': '.a{color:var(--color-acme-red)}' }, missing = (f) => run(f).findings.filter((x) => x.check === 'modes' && x.level === 'fault').map((x) => x.subject).join()
  verdict(missing(base) === '' && missing({ ...base, 'core/b.css': '.b{color:var(--color-acme-red)}' }) === '--color-acme-red only in acme', 'a colour of one brand, used by this brand or by everybody', missing(base))
}
faults('a link without any ring', { 'a.jsx': 'const A=()=><a className="outline-none" href="/a">A</a>' }, ['outline-none without a focus style'])
{
  const css = ':root{--color-text:#111111;--color-bg:#ffffff}[data-brand=acme]{--color-text:#eeeeee}[data-brand=nova]{--color-text:#dddddd}', part = `const H=()=><p style={{ color: 'var(--color-text)', background: 'var(--color-bg)' }}>H</p>`
  const at = run({ 'a.css': css, 'brands/acme/a.jsx': part, 'brands/nova/b.jsx': part, 'brands/base/c.jsx': part, 'core/d.jsx': part }).findings.filter((f) => f.check === 'contrast' && f.subject.startsWith('(style)')).flatMap((f) => f.places.map((x) => `${x.file} ${f.subject.slice(8)}`)).sort()
  verdict(at.join() === 'brands/acme/a.jsx in the acme appearance,brands/nova/b.jsx in the nova appearance,core/d.jsx in the acme appearance,core/d.jsx in the nova appearance', 'a component kept in the folder of one brand is measured in that brand only', at)
}
faults('quiet: ring drawn by a pseudo-element or a parent, heading that only a script reaches', { 'a.css': '.a b:focus-visible{outline:0}.a b:focus-visible::after{outline:2px solid}.c i:focus{outline:0}.c:focus-within{outline:2px solid}.d u:focus{outline:0}.d:has(u:focus-visible){outline:2px solid}.e h2{outline:0}' }, [])
const dark = ':root{--x-text:#111;--x-border:#ccc;--brand:#0a7}@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--x-text:#eee}}.a{color:var(--x-text);border-color:var(--x-border);fill:var(--brand)}'
faults('a border forgotten in dark, a brand colour that stays', { 'a.css': dark }, ['--x-border missing in dark'])
{
  const page = ':root{--a-text:#1a2233;--a-bg:#ffffff;--tip-text:#f3f5f9;--tip-bg:#10151f}[data-theme="dark"]{--a-text:#e8ecf5;--a-bg:#10151f}body{color:var(--a-text);background:var(--a-bg)}', tip = '.tip{color:var(--tip-text);background:var(--tip-bg)}'
  const at = (css) => { const r = run({ 'a.css': css }); return [found(r).join(), r.findings.filter((f) => f.check === 'modes' && f.level === 'look').map((f) => f.subject + f.places.length).join(), r.scale.find((l) => l.key === 'modes').lost].join('|') }
  verdict(at(page + tip) === '|--tip-text stays in dark2|0', 'a tooltip that stays dark, text and background, is only worth a look', at(page + tip))
  verdict(at(page.replace('#f3f5f9', '#333333') + tip).startsWith('.tip,--tip-text missing in dark,--tip-bg missing in dark|'), 'the same, unreadable, is a fault', at(page.replace('#f3f5f9', '#333333') + tip))
  verdict(at(page + tip + '.x{color:var(--tip-text);background:var(--a-text)}').includes('--tip-text missing in dark'), 'a text also used on a background that changes is a fault', at(page + tip + '.x{color:var(--tip-text);background:var(--a-text)}'))
  const apart = at(page.replace('--tip-bg', '--hole-bg') + '.y{color:var(--tip-text)}.z{background:var(--hole-bg)}')
  verdict(apart.startsWith('--hole-bg missing in dark,--tip-text missing in dark|') || apart.startsWith('--tip-text missing in dark,--hole-bg missing in dark|'), 'two names never used together are faults', apart)
}
{
  const twins = (extra) => found(run({ 'a.css': ':root{--card:#ffffff;--panel:#ffffff}.a{background:var(--card)}.b{background:var(--panel)}' + extra }), 'look').filter((x) => x.includes(' ~ ')).join()
  verdict(twins('') === '--panel ~ --card' && twins('.d{--panel:#eee;--card:#eee}') === '--panel ~ --card', 'two names with one value everywhere', twins(''))
  verdict([ '.d{--panel:#eee}', '.d{--card:#eee}', '@media (min-width:9px){.d{--panel:#eee}}', '.d{--panel:#eee;--card:#ddd}', '.dark{--panel:#111;--card:transparent}' ].every((x) => twins(x) === ''), 'quiet: a block or an appearance gives one of them another value')
}
faults('dark declared twice', { 'a.css': dark + '[data-theme=dark]{--x-text:#ddd;--x-border:#333}' }, [])
verdict(found(run({ 'a.css': dark + '[data-theme=dark]{--x-text:#ddd;--x-border:#333}' }), 'look').includes('--x-text two dark values'), 'two different dark values')
verdict(run({ 'a.css': '@theme{--color-ink:oklch(20% 0.02 260)}.a{padding:3px}' }).names[0].kind === 'colour', 'Tailwind @theme')

/* Components, accepted cases, empty project */
faults('components without a description', { 'ui/A.tsx': 'export function A() {}', 'ui/B.tsx': '/** Shows B. */\nexport const B = () => <b/>', 'ui/C.tsx': 'const C = forwardRef(() => <i/>)\nexport { C }', 'ui/Kinds.tsx': 'export const Kinds = { a: 1 }', 'C.stories.tsx': 'title: C', 'pages/Home.tsx': 'export default function Home() {}', 'ui/V.vue': '<template><p/></template>' }, ['A undescribed', 'V undescribed'])
const accepted = run({ 'a.css': root + '\n/* design-ok: printed paper, always cream */\n.a{color:#1a2233}' })
verdict(!found(accepted).length && accepted.accepted[0]?.reason === 'printed paper, always cream', 'accepted by a comment, with its reason', accepted.accepted)
verdict(run({ 'a.css': '.a{color:#123456}' }).score === null, 'no system, no score')

/* Options, and the code that uses them */
const kitButton = "import x from 'x'\ntype Size = 's' | 'm'\ntype Props = {\n  /** How strong it is. */\n  tone?: 'main' | 'quiet';\n  size?: Size\n  wide?: boolean, onPick?: (a: { id: string }) => void\n  children: React.ReactNode\n}\n/** A button. */\nexport function Btn({ tone = 'main', size, ...rest }: Props) { return <button {...rest} /> }"
const uses = (code, file = 'app/page.tsx', kit = kitButton) => found(run({ 'ui/Btn.tsx': kit, [file]: code })).filter((x) => /unknown/.test(x)).join()
const silent = run({ 'ui/Btn.tsx': kitButton }).findings.filter((f) => f.check === 'options').map((f) => f.subject + f.line).join()
verdict(silent === 'Btn size undescribed6,Btn wide undescribed7,Btn onPick undescribed7', 'options without a word', silent)
verdict(!run({ 'ui/Btn.tsx': kitButton, 'docs/btn.md': '# Btn\n\n`size`, `wide` and `onPick`.' }).findings.some((f) => f.check === 'options'), 'options described in the documentation')
const imported = "import { Btn } from '../ui/Btn'\n"
verdict(uses(imported + '<Btn kind="a" tone="loud" size={\'xl\'} wide />') === 'Btn kind unknown,Btn tone=loud unknown,Btn size=xl unknown', 'option and values that do not exist', uses(imported + '<Btn kind="a" tone="loud" size={\'xl\'} wide />'))
verdict(uses(imported + '// <Btn old />\n<Btn tone={t} size="s" onPick={(a) => a > 1 ? { b: "}" } : 2} key="1" data-x="1" aria-label="x" {...more}>a</Btn>') === '', 'quiet: comment, expression, spread, key, data and aria')
verdict(uses("import { Btn } from 'other-kit'\n<Btn kind=\"a\" />") === '' && uses('<Btn kind="a" />') === '' && uses(imported + '{/* design-ok: trial of the new option */}\n<Btn kind="a" />') === '', 'quiet: component of another package, component not imported, accepted case')
verdict(uses(imported + '<Btn kind="a" />', 'app/page.tsx', kitButton.replace('type Props = {', 'type Props = React.ComponentProps<"button"> & {')) === '' && uses(imported + '<Btn kind="a" />', 'app/page.tsx', kitButton.replace('type Props = {', 'interface Props extends Base {')) === '', 'quiet: a component that accepts more')
verdict(uses('# Btn\n\n```tsx\n<Btn kind="a">A</Btn>\n```', 'docs/btn.md') === 'Btn kind unknown' && uses('# Btn\n\nDo not write this:\n\n```tsx\n<Btn kind="a">A</Btn>\n```\n\nOr <Btn tone="loud"> in a sentence.', 'docs/btn.md') === '', 'an example of the documentation, but not a counter-example')
verdict(uses('<Btn kind="a" />', 'CHANGELOG.md') === '' && uses("import { Btn, Bin } from '../ui/Btn'\nimport { Any } from '../ui/none'") === 'Bin unknown', 'a component that does not exist', uses("import { Btn, Bin } from '../ui/Btn'"))
verdict(['export const Btn: React.FC<Props> = ({ tone }) => null', 'export const Btn = forwardRef<HTMLButtonElement, Props>(({ tone }, ref) => null)', 'export const Btn = memo(function Btn({ tone }: Props) { return null })', 'export const Btn = ({ tone }: Props) => null'].every((form) => uses(imported + '<Btn kind="a" />', 'app/page.tsx', 'type Props = { tone?: string }\n' + form) === 'Btn kind unknown'), 'the usual ways to write a component')
verdict(run({ 'ui/Btn.tsx': 'export const Btn = ({ tone }: Imported) => null' }).notes.some((n) => /Btn/.test(n)), 'options that cannot be read are said')
const gaps = (files) => found(run(files), 'look').length + run(files).findings.filter((f) => /^gap/.test(f.subject)).map((f) => f.subject).join()
verdict(gaps({ 'package.json': '{"dependencies":{"recharts":"3"}}', 'a.css': root, 'ui/Toast.tsx': kitButton.replaceAll('Btn', 'Toast') }).endsWith('gap: charts,gap: states') && !/gap/.test(gaps({ 'package.json': '{"dependencies":{"recharts":"3"}}', 'a.css': root + ':root{--chart-1:#123;--error-text:#a11}', 'ui/Toast.tsx': kitButton })), 'charts and messages without colours of their own')

/* Other languages: each with a clean use, a copied value and a value that must stay quiet */
const swift = 'extension Color {\n  static let action = Color(hex: "#1D4ED8")\n}\nenum Spacing {\n  static let m: CGFloat = 16\n}\n'
faults('Swift', { 'DS/Tokens.swift': swift, 'ui/Pay.swift': '/// Pays.\nstruct Pay: View {\n  /// What it says.\n  let title: String\n  @State private var on = false\n  var body: some View {\n    Text(title).padding(Spacing.m).foregroundStyle(Color.action)\n    // Color(hex: "#1D4ED8")\n    Text("a").padding(.horizontal, 16).background(Color(red: 29/255, green: 78/255, blue: 216/255))\n  }\n}' }, ['16 = Spacing.m', '#1d4ed8 = Color.action'])
faults('an Xcode colour with a dark value, and one without', { 'A.xcassets/CardSurface.colorset/Contents.json': JSON.stringify({ colors: [{ idiom: 'universal', color: { components: { red: '1.000', green: '0xFF', blue: '255', alpha: '1.000' } } }] }), 'A.xcassets/Ink.colorset/Contents.json': JSON.stringify({ colors: [{ color: { components: { red: '0', green: '0', blue: '0', alpha: '1' } } }, { appearances: [{ appearance: 'luminosity', value: 'dark' }], color: { components: { red: '1', green: '1', blue: '1', alpha: '1' } } }] }), 'a.swift': 'let a = Color("CardSurface"), b = Color(.ink)' }, ['Assets.CardSurface missing in dark'])
const kotlin = 'val Blue = Color(0xFF1D4ED8)\nval Pale = Color(0xFF9DB7F5)\nobject Dimens {\n  val gapM = 16.dp\n}\nprivate val LightColors = lightColorScheme(primary = Blue, onPrimary = Color.White)\nprivate val DarkColors = darkColorScheme(primary = Pale, onPrimary = Color.White)\n'
faults('Kotlin, with a light and a dark scheme', { 'theme/Color.kt': kotlin, 'ui/Pay.kt': '/** Pays. @param label what it says */\n@Composable\nfun Pay(label: String, modifier: Modifier = Modifier) {\n  Box(modifier.padding(Dimens.gapM).background(MaterialTheme.colorScheme.primary)) { Spacer(Modifier.height(16.dp)); Text(label, Modifier.clip(RoundedCornerShape(50))) }\n}\n@Preview\n@Composable\nfun PayPreview() { Pay("a") }' }, ['16 = Dimens.gapM', 'colorScheme.onPrimary on colorScheme.primary in the dark appearance'])
faults('Android resources', { 'app/src/main/res/values/colors.xml': '<resources><color name="ink">#FF1A2233</color><color name="old">#0A7</color></resources>', 'app/src/main/res/layout/a.xml': '<TextView android:textColor="@color/ink" android:textColorHint="#1A2233"/>' }, ['#1A2233 = color.ink', 'color.old unused'])
faults('Flutter', { 'lib/theme/colors.dart': 'class AppColors {\n  static const action = Color(0xFF1D4ED8);\n}\nclass AppSpacing {\n  static const double m = 16;\n}', 'lib/ui/pay.dart': '/// Pays.\nclass Pay extends StatelessWidget {\n  /// What it says.\n  final String label;\n  Widget build(c) => Padding(padding: const EdgeInsets.all(AppSpacing.m), child: Container(color: AppColors.action, margin: EdgeInsets.symmetric(horizontal: 16), child: ColoredBox(color: Color.fromARGB(255, 29, 78, 216))));\n}' }, ['16 = AppSpacing.m', '#1d4ed8 = AppColors.action'])
faults('React Native', { 'package.json': '{"dependencies":{"react-native":"1"}}', 'src/theme/colors.ts': "export const colors = { action: '#1d4ed8', ink: '#1a2233' } as const", 'src/ui/a.ts': "const s = StyleSheet.create({ a: { color: colors.ink, padding: 10 }, b: { backgroundColor: '#1d4ed8' } })" }, ['#1d4ed8 = colors.action'])
faults('a constant of one screen is not a name', { 'theme/Color.kt': kotlin, 'ui/PayView.swift': 'struct PayView: View {\n  enum Constants { static let padding: CGFloat = 16 }\n  var body: some View { Text("a").padding(16) }\n}' }, ['PayView undescribed', 'colorScheme.onPrimary on colorScheme.primary in the dark appearance', 'Dimens.gapM unused'])
faults('Less', { 'a.less': '@ink: #1a2233; // #1a2233\n.a { color: @ink; .b { color: #1a2233 } @media (min-width: 1px) { color: @ink } }' }, ['#1a2233 = @ink'])
faults('a Tailwind configuration', { 'tailwind.config.js': "module.exports = { theme: { extend: { colors: { action: { DEFAULT: '#1d4ed8', soft: '#dbeafe' } }, spacing: { 18: '72px' } } }, plugins: [f({})] }", 'A.jsx': '/** A */export const A = () => <p className="bg-action text-[#dbeafe] p-18 m-[72px]" />' }, ['#dbeafe = action-soft', '72px = 18'])
faults('a server template', { 'a.css': root, 'a.blade.php': '<p style="background:{{ $c }};color:#1a2233" class="@if($a) x @endif"><?php echo "#1a2233"; ?></p>' }, ['#1a2233 = --ink'])
verdict(found(run({ 'a.css': ':root{--color-action:#1d4ed8}.a{color:var(--color-action)}', 'theme/Color.kt': 'val Action = Color(0xFF1D4EFF)\nval b = Action' }), 'look').includes('Action across platforms'), 'one name, two values on two platforms')
const optionsIn = (file, text) => run({ [file]: text }).components[0].options.map((o) => o.name + (o.values ? `=${o.values}` : '')).join()
for (const [file, text] of [['ui/V.vue', "<script setup lang=\"ts\">\ndefineProps<{ tone?: 'a' | 'b'; wide?: boolean }>()\n</script>"], ['ui/S.svelte', "<script lang=\"ts\">\n  export let tone: 'a' | 'b' = 'a'\n  export let wide = false\n</script>"], ['ui/R.svelte', "<script lang=\"ts\">\n  let { tone, wide }: { tone?: 'a' | 'b'; wide?: boolean } = $props()\n</script>"], ['ui/T.astro', "---\ninterface Props { tone?: 'a' | 'b'; wide?: boolean }\n---"], ['ui/n.component.ts', "@Component({ selector: 'n' })\nexport class NComponent {\n  @Input() tone: 'a' | 'b' = 'a'\n  wide = input<boolean>(false)\n}"]]) verdict(optionsIn(file, text) === 'tone=a,b,wide', `options in ${file}`, optionsIn(file, text))
verdict(uses("import V from './V.vue'\n<V tone=\"c\" :wide=\"x\" @click=\"y\" other />", 'ui/W.vue', '') === '' && found(run({ 'ui/V.vue': "<script setup lang=\"ts\">\ndefineProps<{ tone?: 'a' | 'b' }>()\n</script>", 'ui/W.vue': "<script setup>\nimport V from './V.vue'\n</script>\n<template><V tone=\"c\" @click=\"y\" other /></template>" })).includes('V tone=c unknown'), 'a value a Vue component does not know, and attributes it passes on')
verdict(uses(imported + '<Btn tone="loud" />', 'app/page.tsx', "type P = { tone: 'main' } | { tone: 'loud' }\nexport function Btn(p: { tone: 'main' } & { tone: 'loud' }) {}") === '' && uses(imported + 'function P() {\n  const Btn = pick()\n  return <Btn kind="a" />\n}') === '', 'quiet: an option with several shapes, a local variable of the same name')

/* Accessibility */
const access = (text, file = 'a.html', level = 'fault') => run({ [file]: text }).access.filter((f) => f.level === level).map((f) => f.rule).sort().join()
verdict(access('<html><head></head><meta name="viewport" content="width=device-width, user-scalable=no"><img src="a.png"><input placeholder="Name"><div onclick="go()">Go</div><p tabindex="3">a</p><button><svg></svg></button><button>×</button><iframe src="a"></iframe><a href="/" aria-hidden="true">a</a></html>') === '1.1.1,1.4.4,2.1.1,2.4.2,2.4.3,3.1.1,4.1.2,4.1.2,4.1.2,4.1.2,4.1.2', 'accessibility faults', access('<html><head></head><meta name="viewport" content="width=device-width, user-scalable=no"><img src="a.png"><input placeholder="Name"><div onclick="go()">Go</div><p tabindex="3">a</p><button><svg></svg></button><button>×</button><iframe src="a"></iframe><a href="/" aria-hidden="true">a</a></html>'))
verdict(access('<html lang="fr"><head><title>a</title></head><img src="a" alt=""><label>Name <input></label><label for="b">B</label><input id="b"><input type="hidden"><button aria-label="Close"><svg></svg></button><button><svg></svg> Close</button><!-- <img src="a"> --><a name="top"></a></html>') === '', 'quiet: correct HTML', access('<html lang="fr"><head><title>a</title></head><img src="a" alt=""><label>Name <input></label>'))
verdict(access('export const A = (p) => <div onClick={(e) => e.stopPropagation()}><img {...p} /><button><CloseIcon /></button><div className="overlay" onClick={close} /></div>', 'A.jsx') === '' && access('export const A = (p) => <span onClick={() => go()}>Go</span>', 'A.jsx') === '2.1.1', 'quiet: a wrapper that stops the click, a spread, a veil')
verdict(access('<button><%= icon("x") %></button><img <%= attrs %>><input id="<%= id %>">', 'a.html.erb') === '' && access('<button type="button"></button>', 'a.html.erb') === '4.1.2', 'what a template fills in stays unknown')
verdict(access('IconButton(onClick = go) { Icon(Icons.Default.Close, contentDescription = null) }', 'a.kt') === '4.1.2' && access('IconButton(onPressed: go, icon: Icon(Icons.close), tooltip: "Close")', 'a.dart', 'look') === '' && access('IconButton(onPressed: go, icon: Icon(Icons.close))', 'a.dart', 'look') === '4.1.2', 'buttons of a mobile application')
verdict(run({ 'a.html': '<!-- design-ok: the file name is the content -->\n<img src="a">' }).access.length === 0, 'an accessibility fault accepted by a comment')
verdict(CRITERIA.length === 55 && CRITERIA.filter((c) => c.since === '2.2').length === 6 && new Set(CRITERIA.map((c) => c.num)).size === 55, 'the 55 criteria')
const asked = (k) => accessReport(run({ 'a.html': '<img src="a"><p draggable="true">a</p>' }), k)
verdict(asked('rgaa').criteria.length === 49 && asked('rgaa').criteria[0].number.startsWith('1.1 ') && asked('rgaa').beyond[0].rule === '2.5.7' && asked('wcag').criteria.length === 55 && asked('en301549').criteria[0].number === '9.1.1.1', 'each text asks its own criteria')
verdict(Object.keys(RULES).every((k) => asked(k).criteria.every((c) => c.state !== 'passed')) && run({ 'a.css': root, 'a.html': '<img src="a">' }).score === run({ 'a.css': root, 'a.html': '' }).score, 'nothing is declared passed, and the score does not move')

const sys = run({ 'a.css': ':root{--color-text:#1a2233;--color-text-quiet:#8a94a6;--color-surface:#ffffff;--color-surface-raised:#f3f5f9;--color-focus:#c9d2e3;--color-on-action:#ffffff;--color-text-inverse:#ffffff}[data-theme=dark]{--color-text:#ffffff;--color-surface:#10151f;--color-surface-raised:#1a2233}.icon-button{width:16px;height:20px}.button{height:40px}.button-icon{width:16px}', 'ui/Card.tsx': 'export function Card() { return <div onClick={() => go()}>a</div> }', 'ui/Tag.tsx': 'export function Tag() { return <p>a</p> }' }), seen = accessReport(sys, 'wcag').system
verdict(seen.named.low.map((l) => `${l.name} ${l.mode} ${l.on.length}`).join() === '--color-text-quiet default 2,--color-focus default 2' && seen.named.tested === 12, 'text and focus names on the surfaces of the system', seen.named)
verdict(seen.components.map((c) => c.name + c.faults).join() === 'Card2.1.1,Tag' && sys.access.filter((f) => f.rule === '2.5.8').map((f) => f.subject).join() === '.icon-button is small' && !sys.access.some((f) => f.level === 'fault' && f.rule !== '2.1.1'), 'accessibility of each component, and small targets', [seen.components, sys.access])

const styled = run({ 'theme.css': ':root{--color-action:#1d4ed8}', 'ui/Btn.tsx': "import './Btn.css'\nexport function Btn() { return <a href={to} aria-disabled={off}>a</a> }", 'ui/Btn.css': '.btn:hover{color:#fff;background:var(--color-lost)}.btn{color:var(--color-action)}' })
verdict(styled.access.map((f) => `${f.rule} ${f.level}`).sort().join() === '1.4.3 look,4.1.2 look' && accessReport(styled, 'rgaa').system.components[0].doubts.join() === '1.4.3,4.1.2', 'a colour that does not exist, a disabled link, the stylesheet of a component', styled.access)
verdict(access('<a href="/" aria-disabled="false">a</a>', 'a.html', 'look') === '' && access('export const A = () => <a href={off ? undefined : to} aria-disabled={off}>a</a>', 'A.jsx', 'look') === '', 'quiet: a disabled link without its address')

/* Figma */
const drawnFile = { variables: [{ name: 'color/action', values: { Light: '#1d4ed8', Dark: '#9db7f5' } }, { name: 'color/ink', values: { Light: '#111111', Dark: '#ffffff' } }, { name: 'space/m', values: { Default: 16 } }, { name: 'color/gold', values: { Light: '#ffcc00' } }, { name: 'x', code: { WEB: 'var(--radius-l)' }, values: { Default: 12 } }], components: [{ id: '1', name: 'Btn', described: true, options: { Tone: { type: 'VARIANT', values: ['Main', 'Loud'] }, State: { type: 'VARIANT', values: ['Hover'] }, 'Label#1:2': { type: 'TEXT' } } }, { id: '2', name: 'Drawer', options: {} }], loose: [{ kind: 'colour', value: '#1d4ed8', count: 1, first: 'Card (3:4)' }, { kind: 'space', value: 7, count: 2, first: 'Card (3:4)' }], page: 'Kit' }
const built = run({ 'a.css': ':root{--color-action:#1d4ed8;--color-ink:#1a2233;--space-m:1rem;--radius-l:12px;--color-old:#0a7}[data-theme=dark]{--color-action:#9db7f5}.a{color:var(--color-action)}', 'ui/Btn.tsx': kitButton, 'ui/Extra.tsx': 'export function Extra() {}' }), against = compareFigma(joinFigma(new Map([['a', drawnFile]])), built).differences.map((d) => `${d.kind}: ${d.item}`)
verdict(against.join('\n') === ['value: color/ink Light', 'appearance: color/ink Dark', 'only in Figma: color/gold', 'only in code: --color-old', 'by hand in Figma: colour #1d4ed8', 'option: Btn Tone', 'option: Btn Tone', 'no description: Drawer', 'only in Figma: Drawer', 'only in code: Extra'].join('\n'), 'Figma and the code', against)
verdict(!compareFigma(joinFigma(new Map([['a', { 'color/action': '#1d4ed8' }]])), built).differences.length, 'a part of a file does not prove an absence')
verdict([[1], { a: {} }, { variables: 3 }].every((x) => { try { joinFigma(new Map([['a', x]])); return false } catch { return true } }), 'an answer that is not from Figma is refused')

const alone = studyFigma(joinFigma(new Map([['a', { variables: [['color/primary', '#102a43', '#ff6b6b'], ['color/primary-fg', '#ffffff', '#ffffff'], ['color/ink', '#222222', '#222222'], ['color/surface', '#ffffff', '#ffffff'], ['color/focus', '#0f766e', '#dddddd'], ['color/disabled-bg', '#eeeeee', '#eeeeee'], ['color/disabled-fg', '#cccccc', '#cccccc'], ['space/3', 12, 12]].map(([name, A, B]) => ({ name, collection: 'Brand', values: { A, B } })), components: [{ id: '1', name: 'Chip', described: true, options: { State: { type: 'VARIANT', values: ['Default', 'Hover'] } } }, { id: '2', name: 'Input', described: true, options: { State: { type: 'VARIANT', values: ['Hover', 'Focus'] } } }, { id: '3', name: 'ph/x', options: {} }], loose: [{ kind: 'text size', value: 12, count: 9, first: 'a' }, { kind: 'space', value: 12, count: 1, first: 'a' }] }]])))
verdict(alone.findings.map((f) => `${f.kind}: ${f.item}`).join('\n') === ['pair: color/primary-fg on color/primary', 'line: color/focus on color/surface', 'focus: Chip', 'by hand in Figma: text size 12', 'by hand in Figma: space 12'].join('\n') && alone.findings[0].text.includes('2.77 in B') && alone.findings[3].text.includes('no text size variable') && alone.findings[4].text.includes('space/3'), 'a Figma file studied by itself, brand by brand', alone.findings)

{
  const good = { lang: 'fr', name: 'Essai <b>', score: 59.4, covered: 63, verdict: 'Un `mot`', read: 'Lu', board: [{ state: 'stops', title: 'T', text: 'x', sample: { fg: '#777777', bg: '#ffffff', need: 4.5 } }], plan: [{ do: 'Faire "ça"', why: 'w', where: 'a.css:1', done: 'd', work: 'small', points: 0.8 }], limits: ['</script><script>'] }, html = page(good)
  verdict(!problems(good).length && html.includes('4,47, il faut 4,5') && html.includes('Bloque des utilisateurs') && html.includes('59,4') && !html.includes('Essai <b>') && html.split('</script>').length === 2 && !/https?:/.test(html), 'the board, in French, with its contrasts calculated and its texts escaped')
  const bad = problems({ lang: 'de', name: 'x', verdict: 'x', read: 'x', score: 80, board: [{ state: 'stops', title: 'x', text: 'x', sample: { fg: 'red', bg: 'var(--a)' } }] })
  verdict(bad.length === 4 && bad.some((x) => x.includes('"covered"')) && bad.some((x) => x.includes('"plan"')), 'a board without a plan, a language or a real colour is refused', bad)
}

{
  const a = { failed: ['1.4.3', '2.1.1'], rgaa: ['3.2', '7.3'], raweb: ['3.2', '7.3'], first: ['FR'] }, of = (code, x = a) => countries(x).find((c) => c.code === code)
  verdict(countries(a)[0].code === 'FR' && of('FR').best === 98.1 && of('LU').best === 98.5 && of('ES').left === 47 && of('ES').total === 49 && of('GB').total === 55 && of('NO').total === 35 && of('NO', { ...a, sector: 'public' }).total === 47, 'the best rate possible in each country', countries(a).map((c) => [c.code, c.best]))
  verdict(!accessProblems(a).length && accessProblems({ failed: ['1.4.3'], rgaa: ['7.3'], raweb: ['3.2'] }).length === 2 && accessProblems({ failed: ['4.1.1'] }).length === 1 && accessProblems({ failed: [], first: ['XX'] }).length === 1 && accessProblems(null).length === 1, 'national criteria that match the faults')
  const eu = 'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK'.split(' '), short = eu.filter((c) => !LAWS.countries[c]), bad = Object.entries(LAWS.countries).filter(([, c]) => ['private', 'public'].some((k) => !c[k]?.law || !c[k].who || !(c[k].max || c[k].note) || !/^https:/.test(c[k].source)))
  verdict(!short.length && !bad.length, 'a law, an authority and a source for each country of the Union', [short, bad.map(([c]) => c)])
  const b = { lang: 'fr', name: 'x', verdict: 'x', read: 'x', board: [{ state: 'holds', title: 'x', text: 'x' }], access: a }, html = page(b)
  verdict(html.includes('98,1') && html.includes('RGAA 4.1.2') && html.includes('Royaume-Uni') && page({ ...b, access: { failed: [] } }).includes('ne prouve pas') && !page({ ...b, access: { failed: ['2.5.8'], rgaa: [], raweb: [] } }).match(/<b>100/), 'the countries on the page, and never 100 %')
}

/* What is sent to Figma, run on an imitation of it. It has no way to write: a call that changes something would fail. */
const sent = readFileSync(new URL('read-figma.js', import.meta.url), 'utf8'), Send = Object.getPrototypeOf(async function () {}).constructor
const modes = [{ modeId: 'l', name: 'Light' }, { modeId: 'd', name: 'Dark' }], vars = { v1: { name: 'blue', resolvedType: 'COLOR', variableCollectionId: 'c', valuesByMode: { l: { r: 29 / 255, g: 78 / 255, b: 216 / 255, a: 1 }, d: { r: 1, g: 1, b: 1, a: 0.5 } } }, v2: { name: 'color/action', resolvedType: 'COLOR', description: 'Main', variableCollectionId: 'c', valuesByMode: { l: { type: 'VARIABLE_ALIAS', id: 'v1' }, d: { type: 'VARIABLE_ALIAS', id: 'v1' } } } }
const blue = { type: 'SOLID', color: { r: 29 / 255, g: 78 / 255, b: 216 / 255 } }, node = (o) => ({ id: '1:1', name: 'Card', visible: true, fills: [], strokes: [], ...o })
const sheet = { id: '0:1', name: 'Kit', type: 'PAGE', nodes: [node({ type: 'FRAME', layoutMode: 'VERTICAL', itemSpacing: 7, paddingTop: 16, boundVariables: { paddingTop: {} }, fills: [blue] }), node({ type: 'RECTANGLE', fills: [{ ...blue, boundVariables: { color: {} } }] }), node({ type: 'TEXT', fontSize: 13, textStyleId: '' }), node({ type: 'TEXT', fontSize: 13, parent: { type: 'INSTANCE' } }), { type: 'COMPONENT_SET', id: '2:1', name: 'Btn', description: ' ', componentPropertyDefinitions: { Tone: { type: 'VARIANT', variantOptions: ['Main'] } } }, { type: 'COMPONENT', name: 'Tone=Main', parent: { type: 'COMPONENT_SET' } }], findAllWithCriteria({ types }) { return this.nodes.filter((n) => types.includes(n.type)) } }
const figma = { root: { children: [sheet] }, variables: { getLocalVariableCollectionsAsync: async () => [{ id: 'c', name: 'Colours', modes, defaultModeId: 'l', variableIds: ['v1', 'v2'] }], getVariableByIdAsync: async (id) => vars[id] ?? null, getVariableCollectionByIdAsync: async () => null }, getNodeByIdAsync: async (id) => id === '0:1' ? sheet : null, setCurrentPageAsync: async () => {} }
const askFigma = (part, page = '', from = 0, room = 15000) => new Send('figma', sent.replace("PART = 'variables'", `PART = '${part}'`).replace("PAGE = ''", `PAGE = '${page}'`).replace('FROM = 0', `FROM = ${from}`).replace('ROOM = 15000', `ROOM = ${room}`))(figma)
const drawnVars = await askFigma('variables')
verdict(JSON.stringify(drawnVars.variables[1]) === '{"name":"color/action","collection":"Colours","values":{"Light":"#1d4ed8","Dark":"#ffffff80"},"described":true}' && drawnVars.next === undefined, 'variables read in Figma, through an alias', drawnVars)
const firstPart = await askFigma('variables', '', 0, 10), secondPart = await askFigma('variables', '', 1, 10)
verdict(firstPart.next === 1 && firstPart.variables.length === 1 && secondPart.next === undefined && joinFigma(new Map([['a', firstPart], ['b', secondPart]])).variables.length === 2, 'a long answer in two parts')
verdict(JSON.stringify((await askFigma('components', '0:1')).components) === '[{"id":"2:1","name":"Btn","options":{"Tone":{"type":"VARIANT","values":["Main"]}}}]', 'components read in Figma')
verdict((await askFigma('layers', '0:1')).loose.map((l) => `${l.kind} ${l.value} ${l.count}`).join() === 'colour #1d4ed8 1,space 7 1,text size 13 1', 'values set by hand in Figma', (await askFigma('layers', '0:1')).loose)
verdict((await askFigma('layers', 'x')).error !== undefined, 'a page that does not exist')

/* The arithmetic */
const kit = 'export function A() {}\nexport const x = 1', judged = { components: { examined: ['A', 'B'], findings: [{ item: 'A', file: 'ui/A.tsx', line: 1, reason: 'r', repair: 'p' }, { item: 'A', file: 'ui/A.tsx', line: 2, reason: 'q', repair: 'p' }] }, behaviour: { not_examined: 'no browser' } }
const r = run({ 'a.css': root + '.a{color:#1a2233;padding:17px}.b{color:#999;background:#fff}', 'ui/A.tsx': kit }, { judged })
const sum = (l) => l.reduce((a, b) => a + b, 0), line = (k) => r.scale.find((l) => l.key === k)
verdict(sum(SCALE.map((s) => s.points)) === 100, 'the scale adds up to 100')
verdict(Math.abs(r.score + sum(r.findings.map((f) => f.cost ?? 0)) - 100) < 0.06, 'the score and the cost of the findings add up to 100', [r.score, sum(r.findings.map((f) => f.cost ?? 0))])
verdict(line('components').lost === 6 && line('behaviour').state === 'not examined' && line('modes').state === 'not examined', 'two remarks on one component count once, and what is not examined does not count', r.scale)
verdict(Math.abs(sum(repairs(r.findings).map((t) => t.cost)) - sum(r.findings.map((f) => f.cost ?? 0))) < 1e-9, 'no finding is lost between the repairs')
verdict(run({ 'a.css': root + '.a{padding:17px}' }, { skip: ['spacing'] }).scale.find((l) => l.key === 'spacing').state === 'not examined', 'a line left out')
const guided = run({ 'AGENTS.md': 'Values: a.css. Components: ui/', 'a.css': root, 'ui/A.tsx': kit, 'package.json': '{"scripts":{"lint:css":"stylelint a.css"}}', '.github/workflows/a.yml': 'on: pull_request\nrun: npm run lint:css' })
verdict(guided.scale.filter((l) => ['guide', 'pull'].includes(l.key)).every((l) => l.lost === 0), 'instructions and automatic check recognised', guided.scale)

/* Two states */
const before = root + '.a{color:#1a2233}', fresh = (css, file = 'a.css') => added(run({ [file]: css }), run({ 'a.css': before })).map((f) => `${f.subject} ${f.places.length}`)
verdict(!fresh('\n\n' + before).length && !fresh(before, 'b.css').length, 'an old fault that moved is not new', fresh(before, 'b.css'))
verdict(fresh(before + '.b{color:#1a2233}').join() === '#1a2233 = --ink 1', 'one more use of the same value is new', fresh(before + '.b{color:#1a2233}'))
const two = (extra) => run({ 'a/ui/Btn.tsx': kitButton, 'b/ui/Btn.tsx': kitButton.replace('wide?: boolean', extra + 'wide?: boolean') })
verdict(!added(two(''), two('')).length && added(two('flat?: boolean; '), two('')).map((f) => f.subject).join() === 'Btn flat undescribed', 'two components with one name', added(two('flat?: boolean; '), two('')))

/* From the command line, in a real folder */
const dir = mkdtempSync(join(tmpdir(), 'check-system-')), script = fileURLToPath(new URL('check-system.mjs', import.meta.url))
try {
  const put = (f, t) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t) }, call = (...o) => spawnSync(process.execPath, [script, dir, ...o], { encoding: 'utf8' }), git = (...o) => spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...o])
  put('a.css', before); put('é à.css', '.z{gap:3px}'); put('node_modules/x/b.css', '.q{color:var(--none)}'); put('ui/A.tsx', kit)
  verdict(call().status === 1 && !call().stdout.includes('--none') && JSON.parse(call('--json').stdout).score > 0, 'a folder without git')
  verdict([call('--nope'), call('--since'), call('--since', 'main'), call('--skip', 'x'), call('--judged', 'none.json'), spawnSync(process.execPath, [script, join(dir, 'none')])].every((x) => x.status === 2), 'what cannot be done gives 2')
  git('init', '-q'); git('add', '.'); git('commit', '-qm', 'one')
  verdict(call('--since', 'HEAD').status === 0, 'nothing new', call('--since', 'HEAD').stdout)
  appendFileSync(join(dir, 'a.css'), '\n.new{padding:17px}')
  const s = call('--since', 'HEAD')
  verdict(s.status === 1 && s.stdout.includes('a.css:2') && !s.stdout.includes('#1a2233'), 'only the new fault', s.stdout + s.stderr)
  const hook = (f, o = []) => spawnSync(process.execPath, [script, dir, '--hook', ...o], { encoding: 'utf8', input: typeof f === 'string' ? JSON.stringify({ tool_input: { file_path: join(dir, f) } }) : 'not json' })
  verdict(hook('a.css').status === 2 && hook('a.css').stderr.includes('a.css:2') && !hook('a.css').stderr.includes('#1a2233'), 'after an edit, only what it added', hook('a.css'))
  verdict([hook('é à.css'), hook('none.css'), hook('../x.css'), hook(null), hook('a.css', ['--exclude', 'a.css'])].every((x) => x.status === 0 && !x.stderr), 'after an edit, silent about the rest')
  verdict(checkJudged(judged, dir).length === 0, 'the file of the agent', checkJudged(judged, dir))
  const bad = checkJudged({ colours: {}, components: { examined: ['A'], findings: [{ item: 'B', file: '../x', line: 1, reason: '', repair: 'p' }, { item: 'A', file: 'ui/A.tsx', line: 99, reason: 'r', repair: 'p' }] }, pages: { examined: [] } }, dir)
  verdict(bad.length === 6, 'a remark without proof is refused', bad)
} finally { rmSync(dir, { recursive: true, force: true }) }

/* The library given as an example */
const read = (f) => readFileSync(new URL('../evals/files/harbour-kit/' + f, import.meta.url), 'utf8')
try {
  const sample = found(run(Object.fromEntries(['package.json', 'README.md', 'docs/components.md', 'tokens/harbour.tokens.json', 'src/theme.css', ...['Button', 'LinkButton', 'Dialog', 'Notice'].map((n) => `src/${n}.css`), ...['Button', 'LinkButton', 'Dialog', 'Notice', 'Gauge'].map((n) => `src/${n}.tsx`)].map((f) => [f, read(f)]))))
  verdict(['--color-action-strong undefined', 'color.danger broken', '--color-warning-surface missing in dark', '.dialog .hint', '.link-button:focus-visible outline', 'Dialog undescribed', 'Button size unknown'].every((x) => sample.includes(x)) && !sample.some((x) => /dialog-width|chart-line|:disabled|--color-link|Gauge/.test(x)), 'the sample library', sample)
} catch (e) { if (e.code !== 'ENOENT') throw e; console.log('--   the sample library is not installed') }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
