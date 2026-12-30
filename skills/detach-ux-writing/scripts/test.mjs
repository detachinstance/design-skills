// Tests the checker on small screens written for this. Usage: node test.mjs
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { check } from './check-words.mjs'
import { slots } from './read-texts.mjs'

let bad = 0
const say = (ok, name, detail = '') => { if (!ok) bad++; console.log(ok ? 'OK  ' : 'FAIL', name, ok ? '' : detail) }
/** wanted: "type@line", in order of line. Everything else is a false alarm. */
const run = (name, files, wanted, o) => {
  const list = Object.entries(files).map(([path, source]) => ({ path, source }))
  const got = check(list, o).remarks.map((r) => `${r.type}@${r.line}`).sort(), want = [...wanted].sort()
  say(got.join() === want.join(), name, `\n  wanted ${want}\n  got    ${got}`)
}
const N = '\u00a0', fr = (body) => ({ 'a.html': `<html lang="fr"><body>\n${body}\n</body></html>` }), en = (body) => ({ 'a.html': `<html lang="en"><body>\n${body}\n</body></html>` })

// Good words stay quiet.
run('good French page', fr(`<h1>Vos factures</h1><p>Vous n’avez pas encore de facture. Les nouvelles s’affichent ici le 1er du mois.</p>
<label>E-mail<input type="email" placeholder="nom@exemple.fr"></label>
<button>Télécharger la facture</button> <a href="/aide">Lire l’aide sur les factures</a>
<p role="alert">Le fichier dépasse 10${N}Mo. Choisissez un fichier plus léger.</p>
<p>Total${N}: 1${N}200${N}€. On se voit à 14:30, rendez-vous à la gare${N}!</p>
<button aria-label="Fermer la fenêtre">×</button><button>Supprimer la facture</button><button>Garder la facture</button>`), [])
run('good English page', en(`<h1>Your invoices</h1><p>No invoices yet. New ones appear here on the first of the month.</p>
<label for="m">Email</label><input id="m" type="email" placeholder="name@example.com">
<button>Download invoice</button> <a href="/help">Read about invoices</a>
<p class="error">This file is over 10 MB. Choose a smaller one.</p>
<p>You can't be charged twice. We answer errors like this one in the help pages.</p><button>Delete invoice</button><button>Keep invoice</button>`), [])

// Each fault, with its line.
run('vague buttons and links', en(`<button>Submit</button>
<a href="/x">Click here</a>
<p>To see the prices, click here or call us.</p>
<a href="/x" aria-label="Read more about prices">Read more</a>`), ['vague@2', 'vague@3', 'vague@4'])
run('vague in French', fr(`<button>Valider</button><p>Bonjour à tous</p>
<a href="/x">En savoir plus →</a>
<input type="submit" value="OK">`), ['vague@2', 'vague@3', 'vague@4'])
run('names for screen readers', en(`<button><svg></svg></button>
<button aria-label="Close"><svg></svg></button>
<button aria-label="Dismiss">Close</button>
<a href="/"><img src="l.png" alt="Home"></a>
<a href="/"><img src="l.png" alt=""></a>
<a href="/team"><div><h2>Sam Lee</h2><p>Designer</p></div></a>
<input placeholder="Your name">`), ['no name@2', 'spoken name@4', 'no name@6', 'label@8'])
run('dead end, blame, manner', en(`<p role="alert">Something went wrong.</p>
<p class="field-error">You entered an invalid date. Enter a date after today.</p>
<p>Oops! The page is missing.</p>
<p>Changes saved successfully</p>`), ['dead end@2', 'blame@3', 'manner@4', 'filler@5'])
run('dead end, blame in French', fr(`<p role="alert">Une erreur est survenue.</p>
<p role="alert">Vous n’avez pas rempli le champ. Indiquez votre nom.</p>
<p>Veuillez patienter.</p>
<p>Oups, cette page n’existe plus.</p>`), ['dead end@2', 'blame@3', 'manner@4', 'manner@5'])
run('pressure and empty questions', en(`<h2>Are you sure?</h2>
<button>No thanks, I hate saving money</button>
<p>Hurry, only 3 left in your size.</p>
<h2>Delete 14 photos? They can't be recovered.</h2>`), ['empty question@2', 'guilt@3', 'urgency@4'])
run('gender', fr(`<p>Vous êtes connecté.</p>
<p>Inscrit(e) depuis mars</p>
<p>Les abonné·es reçoivent les dates.</p>
<p>Vous êtes sur la liste d’attente.</p>`), ['gender@2', 'gender@3', 'gender@4'])
run('spaces', fr(`<p>Une question ?</p>
<p>Prix${N}: 45 €</p>
<p>« Bonjour » dit la carte.</p>
<p>Attention!</p>
<p>Prix&nbsp;: 45&nbsp;€, « Bonjour »&#8239;!</p>
<p>« Bonjour »</p>`.replace('« Bonjour »&#8239;!', '«&nbsp;Bonjour&nbsp;»&#8239;!')), ['spaces@2', 'spaces@3', 'spaces@4', 'spaces@5', 'spaces@7'])
run('French spacing in English', en('<p>Any question ? Write to us.</p>'), ['spaces@2'])
run('tu and vous', fr(`<p>Votre compte est prêt.</p>
<p>Choisissez une date.</p>
<p>Ton panier est vide.</p>
<p>Le ton de ce message est libre.</p>
<p>Prenez rendez-vous chez nous, il y en a assez.</p>`), ['tu / vous@4'])
run('two names', fr(`<button>Supprimer le fichier</button>
<button>Effacer ce fichier</button>
<button>Effacer la sélection</button>
<button>Retirer du panier</button>`), ['two names@3'])
run('long button', en('<button>Create my account and start the free trial</button>'), ['long button@2'])
run('long button, other limit', en('<button>Create my account</button>'), ['long button@2'], { maxButton: 10 })
run('skipped type', en('<button>Submit</button>'), [], { skip: ['vague'] })
run('part in another language', fr('<p>Bonjour à tous.</p><p lang="en">What is new?</p>'), [])
run('comments, code and scripts', en(`<!-- <button>Submit</button> -->
<pre>click here</pre><script>const a = "x" // Submit
el.textContent = 'Something went wrong.'; throw new Error('Could not read the file.'); const r = /it's "/;
button.innerHTML = '<button>OK</button>'</script>`), ['dead end@4', 'vague@5'])

// JSX, TSX, Vue, Svelte.
run('JSX', { 'a.jsx': `import { Button } from './ui' // it's fine
export const A = ({ n, ok, busy }) => (
  <form onSubmit={(e) => { if (n > 2 && ok < 3) send(e) }}>
    <Button label="Submit" />
    <button>{busy ? 'Sending…' : 'OK'}</button>
    <button onClick={() => toast('Something went wrong.')}><TrashIcon /></button>
    <button><Label /></button>
    {n === 'Submit' && <p>Don't worry, the draft is saved.</p>}
    <input placeholder="City" {...props} />
    <Dialog footer={<button>Yes</button>} title={\`Are you sure, \${n}?\`} />
  </form>
)` }, ['vague@4', 'vague@5', 'dead end@6', 'no name@6', 'vague@10', 'empty question@10'])
run('TSX generics', { 'a.tsx': `const [a, set] = useState<string | null>(null)
const f = async (x: Array<string>): Promise<void> => { if (a && x.length < 2) return }
export default () => <a href="/x">Learn more</a>` }, ['vague@3'])
run('French JSX', { 'a.jsx': `export const A = ({ n }) => <p>Vous avez {n} place{n === 1 ? '' : 's'}</p>
export const B = () => <p>Vous avez une question{' '}?</p>
export const C = () => <p>{'Une question\\u00a0? Écrivez-nous.'}</p>` }, ['plural@1', 'spaces@2'])
run('Vue', { 'A.vue': `<template>
  <button :aria-label="label"><i /></button>
  <button @click="save">{{ busy ? 'Saving…' : 'Submit' }}</button>
  <p v-if="failed" class="error">We could not save the form.</p>
</template>
<script setup lang="ts">
const label = ref<string>('Close the window')
</script>` }, ['vague@3', 'dead end@4'])
run('Svelte', { 'A.svelte': `<script>let n = 1</script>
{#if n > 1}<button on:click={() => (n = 2)}>OK</button>{:else}<a href="/p">See the prices</a>{/if}` }, ['vague@2'])

// Translation files.
const pair = (a, b) => ({ 'locales/en.json': JSON.stringify(a, null, 1), 'locales/fr.json': JSON.stringify(b, null, 1) })
run('good translations', pair(
  { save: 'Save draft', n: '{n, plural, one {# file} other {# files}}', seats_one: '{{count}} seat', seats_other: '{{count}} seats', hi: 'Hello <b>{name}</b>, %s' },
  { save: 'Enregistrer le brouillon', n: '{n, plural, one {# fichier} other {# fichiers}}', seats_one: '{{count}} place', seats_many: '{{count}} de places', seats_other: '{{count}} places', hi: '%s, bonjour <b>{name}</b>' }), [])
run('faulty translations', pair(
  { a: 'Hello {name}', b: 'Only here', c: 'Your card has expired today', d: '{n, plural, one {# file} other {# files}}', submit: 'Submit' },
  { a: `Bonjour {nom}`, b: '', c: 'Your card has expired today', d: '{n, plural, one {1 fichier} other {# fichiers}}', submit: 'Envoyer la demande', e: 'Seulement ici' }), ['vague@6', 'missing@3', 'variables@2', 'untranslated@4', 'plural@5', 'missing@7'])
run('two languages in one file', { 'messages.json': '{\n"en": {"a": "See {n} dates"},\n"fr": {"a": "Voir les dates"}\n}' }, ['variables@3'])
say([...slots('{n, plural, =0 {none} one {{name} has # file} other {# files of {name}}} {{x}} %1$s').vars].sort().join() === '%1$s,n,name,x', 'variables of nested messages')

// Command line.
const root = mkdtempSync(join(tmpdir(), 'detach-words-')), script = join(dirname(fileURLToPath(import.meta.url)), 'check-words.mjs')
try {
  const put = (f, t) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), t) }
  put('site/ok.html', '<html lang="en"><h1>Your files</h1></html>'); put('site/node_modules/x.html', '<button>OK</button>'); put('site/package.json', '{"title":"OK"}')
  put('bad/a.html', '<button>OK</button>'); put('broken/fr.json', '{"a": }'); put('empty/x.txt', 'x')
  const cli = (...a) => spawnSync(process.execPath, [script, ...a], { encoding: 'utf8' })
  for (const [name, args, code, out] of [
    ['nothing to say', [join(root, 'site')], 0, '1 text read in 1 file, 0 remarks'], ['remark', [join(root, 'bad')], 1, 'a.html:1  vague'], ['JSON result', [join(root, 'bad'), '--json'], 1, '"remarks"'],
    ['broken JSON', [join(root, 'broken')], 2, 'broken'], ['no file to read', [join(root, 'empty')], 2, 'No file'], ['missing path', [join(root, 'nowhere')], 2, 'nowhere'],
    ['wrong language', [root, '--lang', 'de'], 2, 'Unknown language'], ['unknown option', ['--foo'], 2, 'Usage'], ['no path', [], 2, 'Usage'], ['help', ['--help'], 0, 'Usage'],
  ]) { const r = cli(...args); say(r.status === code && (r.stdout + r.stderr).includes(out), `command: ${name}`, `${r.status} ${r.stdout}${r.stderr}`) }
} finally { rmSync(root, { recursive: true }) }
console.log(bad ? `\n${bad} failed` : '\nAll good'); process.exitCode = bad ? 1 : 0
