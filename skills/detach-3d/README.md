<img src="../../assets/detach-3d.svg" alt="" width="180">

# Detach-3d

[Français](#français) · [English](#english)

## Français

Votre agent crée une image, un petit film ou des icônes animées en 3D avec Blender, sans que vous ayez à ouvrir le logiciel. Vous décrivez la scène, il fabrique le décor, règle la lumière et place la caméra.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d.jpg"><img src="../../assets/exemples/detach-3d.webp" alt="À gauche, l’autocollant. À droite, la boussole en volume qui en est tirée." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-3d
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-3d` dans Claude Code ou `$detach-3d` dans Codex.

### Tout ce que vous pouvez demander

#### Créer une image en volume

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-1.jpg"><img src="../../assets/exemples/detach-3d-1.webp" alt="Le logo Detach Instance en volume, en pâte à modeler, en bois, en verre puis en métal." width="480"></picture>

- Mettre votre produit en scène : décor, lumière et cadrage<br><em>« Mets notre flacon en scène sur un fond rose, au format vertical. »</em>
- Fabriquer un objet en argile, papier, laine, tissu, bois, métal ou verre<br><em>« Crée l’image d’un gâteau tricoté pour la couverture. »</em>
- Imaginer une autre matière, comme le sable, la cire ou le savon
- Composer un petit monde miniature
- Utiliser votre modèle .glb, .gltf ou .blend sans modifier le fichier<br><em>« Voici le modèle 3D de notre lampe : filme-la dans une chambre, la nuit. »</em>
- Éclairer une scène de jour, de nuit ou à la lumière d’une flamme
- Poser votre logo exact ou une image imprimée sur un objet

#### Réaliser un petit film

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-2.jpg"><img src="../../assets/exemples/detach-3d-2.webp" alt="Une cassette Detach Instance se démonte : les vis sortent, puis l’étiquette, les deux coques et les bobines. Tout se remet en place." width="480"></picture>

- Raconter une courte histoire de 3 à 15 secondes<br><em>« Fais un film de cinq secondes avec une tasse en pâte à modeler qui s’étire. »</em>
- Donner du poids aux objets : élan, chute, choc et rebond
- Écarter les pièces d’un objet pour montrer l’intérieur<br><em>« Montre l’intérieur de notre enceinte : les pièces s’écartent une à une. »</em>
- Déplacer la caméra et garder le sujet net
- Imiter le mouvement saccadé d’un film en pâte à modeler
- Créer un film qui recommence sans coupure visible

#### Créer des icônes animées

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-3.jpg"><img src="../../assets/exemples/detach-3d-3.webp" alt="Trois icônes animées Detach Instance, une boussole, une cassette et une visionneuse, en trois tailles, sur fond blanc et sur fond sombre." width="480"></picture>

- Animer une icône par le geste de l’objet réel<br><em>« Anime ces trois icônes en 3D, en boucle et sur fond transparent, pour notre page d’accueil. »</em>
- Réaliser une série avec la même lumière, la même caméra et la même finition
- Comparer deux finitions sur un objet avant de faire la série
- Garder en volume le contour dessiné de votre marque<br><em>« Garde notre trait noir autour des icônes. »</em>
- Livrer un fond transparent, avec ou sans ombre au sol
- Comparer les icônes en trois tailles, sur fond clair et foncé
- Livrer chaque icône en WebP animé et en image fixe PNG, en plusieurs tailles

#### Corriger et lancer le calcul

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-4.jpg"><img src="../../assets/exemples/detach-3d-4.webp" alt="Quatre cadrages d’une boussole Detach Instance : coupée, cachée, trop petite, puis bien cadrée. Seul le dernier est filmé." width="480"></picture>

- Montrer une planche de petites images avant le calcul final
- Annoncer la durée du calcul avant de lancer le film entier<br><em>« Combien de temps faudra-t-il pour calculer ce film ? »</em>
- Reprendre un calcul interrompu sans perdre les images terminées
- Enregistrer la scène dans un fichier Blender à ouvrir vous-même

### Ce qu’il contrôle

- Objet principal coupé, trop petit, caché, suspendu dans le vide ou enfoncé dans le sol
- Images manquantes, noires ou vides, flash d’une seule image, longue immobilité
- Boucle qui saute, marque une pause ou change de vitesse au raccord
- Scène qui change quand le même instant est calculé deux fois

### Déroulement

Votre agent :

1. choisit avec vous le sujet, l’histoire, la matière et le temps de calcul acceptable ;
2. fabrique la scène et vous montre une planche d’images en petit format ;
3. repère les trois points les plus faibles, les corrige, puis recommence au moins trois fois ;
4. calcule une image définitive et vous annonce la durée totale ;
5. lance le calcul du film, puis contrôle le résultat.

L’image fixe des icônes s’affiche chez les visiteurs qui préfèrent limiter les animations.

### À savoir avant de commencer

Il vous faut [Blender 5](https://www.blender.org), qui est gratuit, Node.js 20 et [ffmpeg](https://ffmpeg.org).

- Ce skill a été testé avec Blender 5.2.1 sur Mac. Sur un autre système, commencez par une seule image.
- Le calcul d’un film de quelques secondes prend de quelques minutes à plusieurs heures, selon la scène et l’ordinateur.
- Le contrôle mesure le cadrage sur quelques images, pas sur tout le film, et ne dit pas si l’image est belle.
- Votre modèle doit être composé de pièces séparées pour que votre agent puisse les écarter. S’il est d’un seul bloc, il faut d’abord le découper, ce qui demande un travail supplémentaire.
- Votre agent ne reprend pas les animations contenues dans votre modèle.
- Les icônes animées ont été vérifiées dans Chrome, pas dans Safari ni dans Firefox.
- Ce skill produit des films muets. Pour y ajouter une musique, une voix ou un titre, utilisez [Detach-video](../detach-video/README.md#français).
- Ce skill ne prépare pas de pièces pour l’impression 3D et ne crée pas d’objets à faire tourner dans une page web. Pour des icônes plates, utilisez [Detach-icon](../detach-icon/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent makes 3D pictures, short films and animated icons with Blender, and you never have to open the program. You describe the scene; it builds the set, lights it and places the camera.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d.jpg"><img src="../../assets/exemples/detach-3d.webp" alt="On the left, the sticker. On the right, the 3D compass made from it." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-3d
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-3d` in Claude Code or `$detach-3d` in Codex.

### Everything you can ask for

#### Create a 3D picture

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-1.jpg"><img src="../../assets/exemples/detach-3d-1.webp" alt="The Detach Instance logo in 3D, in modelling clay, wood, glass, then metal." width="480"></picture>

- Put your product on a set, with lighting and framing<br><em>“Put our bottle on a pink set, in vertical format.”</em>
- Make an object in clay, paper, wool, cloth, wood, metal or glass<br><em>“Make a picture of a knitted cake for the cover.”</em>
- Work out another material, such as sand, wax or soap
- Build a small miniature world
- Use your own .glb, .gltf or .blend model without changing the file<br><em>“Here’s the 3D model of our lamp. Film it in a bedroom at night.”</em>
- Light a scene by day, by night or by the glow of a flame
- Put your exact logo or a printed picture on an object

#### Make a short film

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-2.jpg"><img src="../../assets/exemples/detach-3d-2.webp" alt="A Detach Instance cassette comes apart: the screws come out, then the label, the two shells and the reels. Everything goes back into place." width="480"></picture>

- Tell a short story in 3 to 15 seconds<br><em>“Make a five-second film of a clay cup stretching.”</em>
- Give objects weight: run-up, fall, impact and bounce
- Move an object’s parts away to show what’s inside<br><em>“Show what’s inside our speaker, with the parts moving apart one by one.”</em>
- Move the camera and keep the subject in focus
- Imitate the jerky movement of a claymation film
- Make a film that repeats with no visible cut

#### Create animated icons

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-3.jpg"><img src="../../assets/exemples/detach-3d-3.webp" alt="Three animated Detach Instance icons, a compass, a cassette and a picture viewer, in three sizes, on white and on dark." width="480"></picture>

- Animate an icon with the gesture of the real object<br><em>“Animate these three icons in 3D for our home page: looping, transparent background.”</em>
- Make a set with the same light, camera and finish
- Compare two finishes on one object before making the set
- Keep your brand’s drawn outline in 3D<br><em>“Keep our black outline around the icons.”</em>
- Deliver a transparent background, with or without a ground shadow
- Compare the icons at three sizes, on light and dark
- Deliver each icon as an animated WebP and a still PNG, in several sizes

#### Refine and render

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d-4.jpg"><img src="../../assets/exemples/detach-3d-4.webp" alt="Four framings of a Detach Instance compass: cut off, hidden, too small, then well framed. Only the last one is filmed." width="480"></picture>

- Show a sheet of small pictures before the final render
- Tell you the render time before starting the whole film<br><em>“How long will this film take to render?”</em>
- Resume an interrupted render without losing finished frames
- Save the scene as a Blender file you can open yourself

### What it checks

- Main object cut off, too small, hidden, floating or sunk into the ground
- Missing, black or blank frames, one-frame flashes, long stillness
- A loop that jumps, pauses or changes speed at the join
- A scene that changes when the same moment is rendered twice

### How it works

Your agent:

1. agrees with you on the subject, the story, the material and how long you’re willing to wait;
2. builds the scene and shows you a sheet of small pictures;
3. finds the three weakest points, fixes them, and does it again at least three times;
4. renders one final frame and tells you how long the whole film will take;
5. renders the film, then checks it.

The still version of an icon is for visitors who prefer less motion.

### Before you start

You’ll need [Blender 5](https://www.blender.org), which is free, Node.js 20 and [ffmpeg](https://ffmpeg.org).

- This skill was tested with Blender 5.2.1 on a Mac. On another system, start with a single picture.
- A few seconds of film take anywhere from a few minutes to several hours to render, depending on the scene and your computer.
- The check measures the framing on a few frames, not the whole film, and can’t tell you whether the picture is any good.
- Your model must be made of separate parts for your agent to move them apart. If it’s a single block, it has to be cut up first, which is extra work.
- Your agent doesn’t play animations stored in your model.
- Animated icons have been checked in Chrome, but not in Safari or Firefox.
- This skill makes silent films. To add music, a voice-over or a title, use [Detach-video](../detach-video/README.md#english).
- This skill doesn’t prepare parts for 3D printing or make objects that visitors can rotate on a web page. For flat icons, use [Detach-icon](../detach-icon/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
