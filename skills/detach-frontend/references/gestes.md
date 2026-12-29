# Gestes

> À lire quand un contrôle répond mal, à la souris, au doigt ou au clavier.

## Prendre le bon élément

Un lien mène quelque part. Un bouton fait quelque chose. Avec `<a href>` et `<button type="button">`, le clavier et la lecture d’écran fonctionnent déjà. Un `<div>` cliquable oblige à tout refaire.

Un bouton sans texte porte un nom : `aria-label="Fermer"`.

## Tous les états d’un contrôle

Repos, survol, appui, focus au clavier, sélectionné, indisponible, en cours. Vérifier aussi leurs mélanges : un bouton survolé pendant l’envoi, un onglet actif avec le focus.

- Garder un contour visible avec `:focus-visible`.
- Mettre les effets de survol dans `@media (hover: hover)` : au doigt, le survol peut rester collé après l’appui.
- Une information vue seulement au survol n’existe pas sur un téléphone.
- Viser 44 px de côté pour une zone tactile. Agrandir la zone n’oblige pas à agrandir le dessin.

## Ouvrir et fermer

Le navigateur fournit déjà trois solutions :

- `<details>` pour déplier une réponse ;
- l’attribut `popover` pour un menu ou une aide ;
- `<dialog>` avec `showModal()` pour une fenêtre qui bloque la page.

`showModal()` place la fenêtre au-dessus de tout, neutralise la page derrière et ferme avec Échap. Il reste à prévoir un bouton de fermeture, un titre relié par `aria-labelledby` et le défilement de la page.

Pour une fenêtre faite à la main, refaire tout cela : entrée du focus, retour sur le bouton d’origine, Échap, clic au-dehors, page inerte.

Un panneau près d’un bord doit rester entier à l’écran. L’essayer aux quatre coins et avec le clavier du téléphone ouvert.

## Essayer

Le parcours complet sans souris, un appui au doigt, dix ouvertures rapides, une fermeture à mi-chemin.
