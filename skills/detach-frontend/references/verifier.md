# Vérifier à l’écran

> À lire avant d’annoncer qu’un résultat visible est bon. Chaque point vient d’un contrôle réussi sur un écran pourtant cassé.

## Quatre questions

1. **Est-ce au bon endroit ?** Vérifier une position ou un état, pas seulement « ça a bougé ». Une lumière peut se déplacer et tourner autour du mauvais élément.
2. **L’ai-je utilisé comme une personne ?** `.click()` atteint un bouton minuscule, couvert ou collé au bord. Envoyer un vrai pointeur, à des coordonnées réalistes, et essayer le clavier si le contrôle le permet.
3. **Ai-je regardé ?** Ouvrir la capture. Des mesures justes peuvent décrire un élément hors champ ou un texte invisible.
4. **Est-ce le code que je viens d’écrire ?** Une feuille de style en cache fait valider l’ancienne version. Recharger sans cache et contrôler une valeur modifiée.

## Mesures trompeuses

- Le pointeur resté sur l’élément donne la valeur du survol. L’éloigner, ou lire la règle CSS.
- Un `clamp()` peut rester bloqué à une extrémité. Lire la valeur calculée à une taille intermédiaire.
- Une variable CSS inconnue ne prévient pas. Lire la valeur obtenue.
- Un élément qui ne passe pas devant : utiliser `document.elementFromPoint()` et remonter les contextes d’empilement.
- Un navigateur sans interface peut mal rendre `clip-path`, `mask`, `backdrop-filter` ou les modes de fusion. En cas de doute, faire un exemple minimal et regarder dans une vraie fenêtre avant de réécrire.
- Une capture prise trop tôt montre le milieu d’une animation. Attendre un état connu.

## Le contrôle automatique

`scripts/controler.mjs` mesure ce qui se mesure. `--help` donne ses options.

- Il ouvre la page sans se connecter ni cliquer. Une fenêtre ou une étape cachée demande un autre moyen.
- Il bloque les requêtes autres que `GET`, pour ne rien envoyer au vrai service. Une page qui lit ses données par `POST` paraît donc incomplète. N’ajouter `--autoriser-envois` que devant un serveur d’essai.
- Un effet voulu, comme un titre coupé par le bord, peut être signalé. Le vérifier, puis l’écarter avec `--ignorer`.
- « Rien de cassé » veut dire : rien parmi les points contrôlés.

## Comparer à une référence

Si une maquette, une vidéo ou une capture validée existe, comparer avec elle après chaque correction, même quand le calcul semble juste.

Si l’utilisateur répète que « ça ne correspond pas », arrêter les hypothèses. Mesurer la référence, ou lui demander quelle différence il voit.

## Choisir les cas

Prendre le vrai contenu, les états modifiés et les tailles touchées. En général : un grand écran, un téléphone, le texte le plus long. Ajouter vide, erreur, reprise ou zoom selon la tâche, sans tout croiser.

## Finir proprement

Fermer les navigateurs et serveurs qu’on a lancés, supprimer leurs profils temporaires. Laisser ceux de l’utilisateur.

Sans rendu possible, écrire : « Aspect non vérifié à l’écran. » Une déduction tirée du code n’est pas une observation.
