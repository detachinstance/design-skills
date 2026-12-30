<img src="assets/partage.png" alt="Detach-design-skills, avec quatre autocollants verts : multi-outil, boussole, nuancier et micro">

# Detach-design-skills

[Français](#français) · [English](#english)

## Français

Neuf skills pour concevoir des sites avec un agent de code, comme Claude Code ou Codex : mise en page, textes, icônes, animations.

Un skill est un dossier d’instructions que l’agent consulte au moment voulu. Chacun s’installe séparément : ne prenez que ceux dont vous avez besoin. Les instructions sont en anglais, mais votre agent vous répond dans votre langue.

| Skill | Utilité |
| --- | --- |
| [Detach-frontend](skills/detach-frontend/README.md#français) | Créer ou corriger une page, un formulaire ou un menu |
| [Detach-tone](skills/detach-tone/README.md#français) | Rédiger ou réécrire un texte, en français ou en anglais |
| [Detach-ux](skills/detach-ux/README.md#français) | Repérer où les utilisateurs se perdent et simplifier leur parcours |
| [Detach-ui](skills/detach-ui/README.md#français) | Définir un style visuel et l’appliquer à toutes les pages |
| [Detach-icon](skills/detach-icon/README.md#français) | Créer une série d’icônes cohérente |
| [Detach-html](skills/detach-html/README.md#français) | Présenter une idée ou une offre sur une page facile à envoyer |
| [Detach-motion-effect](skills/detach-motion-effect/README.md#français) | Soigner les animations des menus, des fenêtres et des boutons |
| [Detach-motion](skills/detach-motion/README.md#français) | Animer une page avec une vidéo qui réagit au défilement ou au doigt |
| [Detach-skill-creator](skills/detach-skill-creator/README.md#français) | Créer un skill et vérifier son utilité |

### Exemples

<table>
<tr>
<td colspan="2" valign="top"><a href="skills/detach-motion-effect/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-motion-effect.jpg"><img src="assets/exemples/detach-motion-effect.webp" alt="Une rangée de touches et une flèche qui saute de l’une à l’autre" width="100%"></picture></a><br><b>Detach-motion-effect</b><br>La flèche du logo saute d’une touche à l’autre. La touche s’enfonce, la barre s’incline et la lumière gagne tout le décor.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-ui/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-ui.jpg"><img src="assets/exemples/detach-ui.webp" alt="Un formulaire, avant et après" width="100%"></picture></a><br><b>Detach-ui</b><br>Un formulaire tassé trouve ses tailles, ses espaces, sa couleur et un vrai bouton.</td>
<td width="50%" valign="top"><a href="skills/detach-ux/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-ux.jpg"><img src="assets/exemples/detach-ux.webp" alt="Les étapes d’une réservation, avant et après" width="100%"></picture></a><br><b>Detach-ux</b><br>La réservation passe de cinq étapes à deux.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-frontend/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-frontend.jpg"><img src="assets/exemples/detach-frontend.webp" alt="Une page web sur un téléphone, puis sur un ordinateur" width="100%"></picture></a><br><b>Detach-frontend</b><br>La même page passe du téléphone à l’ordinateur, et chaque bloc se range à sa place.</td>
<td width="50%" valign="top"><a href="skills/detach-html/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-html.jpg"><img src="assets/exemples/detach-html.webp" alt="Des notes brutes, puis la page qui en est tirée" width="100%"></picture></a><br><b>Detach-html</b><br>Un pavé de texte devient une page où l’on fait varier le prix soi-même.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-icon/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-icon.jpg"><img src="assets/exemples/detach-icon.webp" alt="Une série d’icônes, du trait à la couleur" width="100%"></picture></a><br><b>Detach-icon</b><br>Le dessin est encré, puis colorié. Toute la série suit.</td>
<td width="50%" valign="top"><a href="skills/detach-tone/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-tone.jpg"><img src="assets/exemples/detach-tone.webp" alt="Une phrase dont certains mots sont barrés" width="100%"></picture></a><br><b>Detach-tone</b><br>Les mots creux tombent. Il reste une phrase claire.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-motion/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-motion.jpg"><img src="assets/exemples/detach-motion.webp" alt="Un téléphone et une boîte d’allumettes qui s’ouvre" width="100%"></picture></a><br><b>Detach-motion</b><br>Le doigt fait défiler la page, et la boîte d’allumettes s’ouvre.</td>
<td width="50%" valign="top"><a href="skills/detach-skill-creator/README.md#français"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-skill-creator.jpg"><img src="assets/exemples/detach-skill-creator.webp" alt="Un dossier de fichiers et une liste de contrôles" width="100%"></picture></a><br><b>Detach-skill-creator</b><br>Les fichiers entrent dans le dossier, puis le skill passe trois contrôles.</td>
</tr>
</table>

### Installation

Pour installer un skill, lancez cette commande dans le dossier de votre projet, en remplaçant `detach-frontend` par le nom de votre choix :

```sh
npx skills add detachinstance/design-skills --skill detach-frontend
```

Formulez ensuite vos demandes à votre agent comme d’habitude.

### Licence

Ces skills sont réalisés par [Detach Instance](https://detach-instance.com). Ils sont gratuits, y compris pour un usage commercial. Pour en revendre un ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence Detach Instance](LICENSE).

## English

Nine skills for building websites with a coding agent such as Claude Code or Codex. They cover layout, copy, icons and animation.

A skill is a folder of instructions that your agent reads when it needs them. Each one installs separately, so take only the ones you need. The instructions are in English, but your agent replies in your language.

| Skill | What it's for |
| --- | --- |
| [Detach-frontend](skills/detach-frontend/README.md#english) | Build or fix a page, a form or a menu |
| [Detach-tone](skills/detach-tone/README.md#english) | Write or rewrite copy in French or English |
| [Detach-ux](skills/detach-ux/README.md#english) | Find where users get lost, and simplify the flow |
| [Detach-ui](skills/detach-ui/README.md#english) | Set a visual style and carry it across every page |
| [Detach-icon](skills/detach-icon/README.md#english) | Create a matching set of icons |
| [Detach-html](skills/detach-html/README.md#english) | Present an idea or an offer on a page you can send |
| [Detach-motion-effect](skills/detach-motion-effect/README.md#english) | Polish the animations of menus, windows and buttons |
| [Detach-motion](skills/detach-motion/README.md#english) | Animate a page with a video that follows scrolling or dragging |
| [Detach-skill-creator](skills/detach-skill-creator/README.md#english) | Create a skill and check that it helps |

### Examples

<table>
<tr>
<td colspan="2" valign="top"><a href="skills/detach-motion-effect/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-motion-effect.jpg"><img src="assets/exemples/detach-motion-effect.webp" alt="A row of keys, with an arrow jumping from one to the next" width="100%"></picture></a><br><b>Detach-motion-effect</b><br>The arrow from the logo jumps from key to key. The key sinks, the bar tilts and light spreads across the background.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-ui/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-ui-en.jpg"><img src="assets/exemples/detach-ui-en.webp" alt="A form, before and after" width="100%"></picture></a><br><b>Detach-ui</b><br>A cramped form gets clear sizes, room to breathe, a colour and a proper button.</td>
<td width="50%" valign="top"><a href="skills/detach-ux/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-ux-en.jpg"><img src="assets/exemples/detach-ux-en.webp" alt="The steps of a booking, before and after" width="100%"></picture></a><br><b>Detach-ux</b><br>Booking a room goes from five steps to two.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-frontend/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-frontend-en.jpg"><img src="assets/exemples/detach-frontend-en.webp" alt="A web page on a phone, then on a computer" width="100%"></picture></a><br><b>Detach-frontend</b><br>The same page goes from phone to desktop, and every block finds its place.</td>
<td width="50%" valign="top"><a href="skills/detach-html/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-html-en.jpg"><img src="assets/exemples/detach-html-en.webp" alt="Raw notes, then the page made from them" width="100%"></picture></a><br><b>Detach-html</b><br>A wall of text becomes a page where you can try the price for yourself.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-icon/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-icon.jpg"><img src="assets/exemples/detach-icon.webp" alt="A set of icons, from line to colour" width="100%"></picture></a><br><b>Detach-icon</b><br>The drawing is inked, then coloured. The rest of the set follows.</td>
<td width="50%" valign="top"><a href="skills/detach-tone/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-tone-en.jpg"><img src="assets/exemples/detach-tone-en.webp" alt="A sentence with some of its words crossed out" width="100%"></picture></a><br><b>Detach-tone</b><br>The empty words fall away. A clear sentence is left.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="skills/detach-motion/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-motion-en.jpg"><img src="assets/exemples/detach-motion-en.webp" alt="A phone and a matchbox opening" width="100%"></picture></a><br><b>Detach-motion</b><br>A finger scrolls the page, and the matchbox opens.</td>
<td width="50%" valign="top"><a href="skills/detach-skill-creator/README.md#english"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/exemples/detach-skill-creator-en.jpg"><img src="assets/exemples/detach-skill-creator-en.webp" alt="A folder of files and a list of checks" width="100%"></picture></a><br><b>Detach-skill-creator</b><br>The files drop into the folder, then the skill goes through three checks.</td>
</tr>
</table>

### Install

To install a skill, run this command in your project folder. Replace `detach-frontend` with the one you want:

```sh
npx skills add detachinstance/design-skills --skill detach-frontend
```

Then talk to your agent as usual.

### Licence

Made by [Detach Instance](https://detach-instance.com). These skills are free to use, including in commercial projects. Contact us before you resell one or publish a modified version. The full terms are in the [Detach Instance licence](LICENSE).
