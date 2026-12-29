# Premier affichage

> À lire pour une page lente à s’afficher, trop de JavaScript au départ, un LCP élevé, un chargement différé, un préchargement ou des polices lourdes. Pas pour une animation saccadée.

Changer le code et le chargement des ressources, sans changer l’aspect ni les interactions. Build, déploiement et dépendances sont hors périmètre.

## Mesurer d’abord

Partir d’une version de production et noter l’état initial de la page touchée. Selon le problème : ordre des requêtes, JavaScript initial (morceaux partagés compris, en gzip), poids des polices, LCP. Trouver ce qui bloque avant de découper.

## Découper et précharger

- Importer à la demande un module lourd absent du premier écran : éditeur, export, autre route. Vérifier qu’aucun import statique ne le ramène.
- Ne pas différer le contenu principal ni l’image LCP.
- Précharger l’étape suivante probable au survol ou au focus, en réutilisant une requête en cours. S’abstenir en réseau lent, en économie de données ou si le premier écran a besoin de la bande passante. Un clic direct doit marcher aussi.
- Pendant l’attente, montrer le chargement de la zone. En cas d’échec, permettre de réessayer. Pour un squelette ou un saut de page, voir [États](etats.md).

## Polices

- Comparer les graisses, axes, caractères et options téléchargés à ceux utilisés. Retirer le reste sans changer la police, ni son remplacement.
- Avant de réduire un fichier, vérifier que la licence le permet et que les textes variables restent couverts. En français : `œ`, `æ`, `ç`, `€`, « », `’`, les capitales accentuées et les espaces insécables. Les noms de personnes en demandent davantage.
- Découper avec `unicode-range` si c’est utile. Précharger la partie du premier écran seulement si la mesure montre un gain.
- Contrôler caractères manquants, retours à la ligne et sauts.

## Prouver

Mesurer de nouveau : même page, même appareil, même réseau, même cache. Donner l’avant, l’après et ce qui n’a pas été mesuré. Pour un chargement différé, essayer réseau lent, premier clic et échec du morceau. Sans mesure comparable, ne pas annoncer de gain.
