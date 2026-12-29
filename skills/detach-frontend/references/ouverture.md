# Ouverture

> À lire quand une page tarde à s’afficher, saute ou répond mal au début.

## Mesurer la bonne attente

« C’est lent » cache trois plaintes différentes :

| La personne dit | Regarder |
| --- | --- |
| « Je ne vois rien » | Le délai avant le contenu principal (LCP) |
| « Ça bouge quand je veux cliquer » | Les décalages (CLS) |
| « Je clique, rien ne se passe » | La réponse aux gestes (INP) |

Mesurer avant et après, dans les mêmes conditions : version de production, réseau et processeur ralentis, cache vide. Répéter, car une seule mesure varie trop. Une machine de développement rapide cache presque tout.

## Le contenu principal

- Le mettre dans le HTML envoyé, sans attendre un script pour le découvrir.
- Ne pas mettre `loading="lazy"` sur l’image visible à l’ouverture. Le garder pour celles du bas.
- Servir l’image à la taille affichée, dans un format compressé moderne.
- Ne pas la cacher derrière une animation d’entrée : le visiteur attend l’animation en plus du réseau.

## Ce qui fait sauter la page

- Donner `width` et `height`, ou `aspect-ratio`, aux images, vidéos et cadres.
- Réserver la place d’un bandeau ou d’un bloc qui arrive plus tard, ou le poser par-dessus.
- Limiter les polices et leurs graisses. Choisir une police de secours proche, pour que le texte change peu de largeur.

## Le script

- Mettre `defer` ou `type="module"` sur les scripts : ils ne bloquent plus la lecture du HTML.
- Charger un éditeur, une carte ou une scène 3D quand la personne s’en approche.
- Couper un long calcul pour laisser passer les clics.
- Peser une nouvelle bibliothèque face à la fonction qu’elle apporte. Quelques lignes ou le navigateur suffisent parfois.

## Une panne au départ

Si un service extérieur ne répond pas, la page doit rester lisible. Bloquer son adresse dans les outils du navigateur et regarder ce qui reste.

Une animation d’accueil ne doit jamais être la seule porte d’entrée : prévoir de la passer, et l’ouvrir seule si un fichier manque.
