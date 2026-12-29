# Formulaires

> À lire quand quelqu’un saisit et envoie quelque chose. Le pire défaut est silencieux : la personne croit avoir envoyé, et rien n’est arrivé.

## Un clic trop tôt

Un formulaire géré en JavaScript s’affiche avant que son code tourne. Un clic à ce moment recharge la page, et peut mettre un e-mail dans l’adresse.

- Donner au formulaire une vraie destination (`method="post"` et `action`) quand le serveur sait la recevoir.
- Sinon, livrer le bouton avec `disabled` et l’activer dans le script, après avoir branché l’envoi.
- Prévoir dans `<noscript>` une autre façon de vous joindre.

## Pendant l’envoi

- Bloquer un deuxième envoi dès le premier, dans le code et pas seulement par l’aspect du bouton.
- Dire ce qui se passe sur le bouton : « Envoi… ». `disabled` peut faire perdre le focus au clavier : préférer `aria-disabled="true"` avec le blocage dans le code, ou remettre le focus après.
- Figer aussi les choix qui changent le résultat, comme la date ou le nombre de places.
- Limiter l’attente. `fetch` n’abandonne pas de lui-même après un délai raisonnable.

```js
async function envoyer(url, donnees) {
  const reponse = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(donnees),
    signal: AbortSignal.timeout(15000),
  })
  if (!reponse.ok) throw new Error(`Réponse ${reponse.status}`)
  return reponse.json()
}
```

`fetch` ne lève pas d’erreur pour une réponse 404 ou 500 : lire `ok`. Avec un outil qui ne s’annule pas, limiter l’attente par `Promise.race`, et se souvenir que l’envoi continue.

## Trois fins, pas deux

| Ce qu’on sait | Ce qu’on affiche |
| --- | --- |
| Le serveur a confirmé | Le succès, avec ce qui arrive ensuite |
| Le serveur a refusé | La raison, et ce que la personne peut changer |
| Aucune réponse | « Votre envoi n’est pas confirmé. » et comment vérifier |

La troisième fin est la plus oubliée. Le serveur a pu enregistrer la demande : le mot « échec » serait un mensonge. Ne dire « réessayez sans risque » que si le serveur reconnaît un doublon.

Garder la saisie dans les deux derniers cas.

## Les erreurs de saisie

- Placer le message à côté du champ et le relier avec `aria-describedby`. Mettre `aria-invalid="true"` sur le champ.
- À l’envoi, amener la personne au premier champ à corriger.
- Ne pas signaler une adresse incomplète pendant qu’elle est en train d’être tapée.
- Revalider côté serveur. La validation dans la page aide la personne, elle ne protège pas les données.

## Les champs

- Une étiquette visible et reliée au champ. Un `placeholder` disparaît dès la première lettre.
- Le bon `type`, `autocomplete` et `inputmode`, pour que le téléphone propose le bon clavier et les bonnes valeurs.
- Une taille de texte d’au moins 16 px : en dessous, Safari zoome sur iPhone.
- La touche Entrée envoie, sauf dans un texte long.

## Essayer

Serveur coupé, réponse après trente secondes, refus, double clic, script absent, retour arrière. Toujours contre une fausse réponse.
