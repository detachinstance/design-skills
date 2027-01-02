<img src="../../assets/detach-ux.svg" alt="" width="180">

# Detach-ux

[Français](#français) · [English](#english)

## Français

Lorsque des utilisateurs abandonnent une inscription ou se perdent avant de payer, votre agent refait le parcours à leur place. Il repère ce qui les bloque et propose une version plus simple. Il peut aussi concevoir un parcours de zéro.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux.jpg"><img src="../../assets/exemples/detach-ux.webp" alt="La réservation passe de cinq étapes à deux." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-ux
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-ux` dans Claude Code ou `$detach-ux` dans Codex.

### Tout ce que vous pouvez demander

#### Concevoir un parcours

<img src="../../assets/exemples/detach-ux-1.webp" alt="Un retour de colis en trois étapes reliées : choisir l’article, déposer le colis, être remboursé." width="480">

- Concevoir un parcours complet, de la première étape à la confirmation finale<br><em>« Conçois le parcours de réservation d’une salle. »</em>
- Raccourcir un parcours en supprimant les questions et les étapes inutiles<br><em>« Raccourcis notre inscription. »</em>
- Comparer plusieurs parcours et montrer ce que chacun demande à l’utilisateur<br><em>« Compare deux façons de commander, avec et sans compte. »</em>
- Organiser un écran chargé : longues listes, filtres, sélection multiple, modification<br><em>« Nous avons 4 000 réservations à gérer. Comment organiser la liste ? »</em>
- Préparer la réalisation : étapes, textes exacts et résultats à vérifier
- Repérer les fonctions qui manquent au produit pour que le parcours tienne ses promesses

#### Trouver ce qui bloque

<img src="../../assets/exemples/detach-ux-2.webp" alt="S’abonner tient en deux étapes. Résilier suit un long chemin, interrompu par un appel obligatoire." width="480">

- Refaire un parcours en situation réelle et signaler les trois problèmes les plus graves<br><em>« Trop d’utilisateurs abandonnent l’inscription. Où est-ce que ça bloque ? »</em>
- Relire un parcours à partir de captures, d’une maquette ou du code<br><em>« Relis cette maquette et dis-moi où les utilisateurs vont se perdre. »</em>
- Comparer l’aller et le retour : s’abonner et résilier, accepter et refuser<br><em>« Est-il aussi simple de résilier que de s’abonner ? »</em>
- Essayer les détours : mauvaise saisie, retour en arrière, petit écran, clavier seul
- Repérer les promesses non tenues, comme « enregistré » ou « e-mail envoyé »
- Vérifier que les problèmes signalés la dernière fois sont résolus<br><em>« Vérifie que les trois problèmes de la dernière fois sont résolus. »</em>

#### Demander une critique complète

<img src="../../assets/exemples/detach-ux-5.webp" alt="Une réservation obtient 24 sur 40. Un parent prudent s’arrête en découvrant le prix de 125 €." width="480">

- Noter un parcours sur 40, selon dix principes<br><em>« Fais une critique complète de notre réservation, avec une note. »</em>
- Montrer où s’arrête chaque type de visiteur : hésitant, interrompu, au clavier
- Vérifier qu’une page d’information répond aux questions de ses visiteurs<br><em>« Cette page dit-elle tout ce qu’il faut savoir avant de venir ? »</em>
- Réunir les problèmes et les corrections proposées, dans l’ordre, sur une page

#### Refaire un parcours après un changement

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-6.jpg"><img src="../../assets/exemples/detach-ux-6.webp" alt="Un parcours enregistré est refait étape par étape. Après un retour en arrière, le niveau Dauphin n’est plus choisi : la dernière étape échoue." width="480"></picture>

- Enregistrer un parcours important pour le refaire plus tard<br><em>« Enregistre ce parcours, on le refera après la mise à jour. »</em>
- Le refaire et signaler ce qui ne marche plus ou demande plus d’efforts<br><em>« Refais le parcours de réservation. »</em>
- Garder le résultat de chaque essai, avec sa date

#### Prévoir les imprévus

<img src="../../assets/exemples/detach-ux-3.webp" alt="Après une session expirée, l’utilisateur revient à l’étape 2 et retrouve ses réponses." width="480">

- Prévoir la suite quand un paiement ou un envoi échoue, ou reste sans réponse<br><em>« Que se passe-t-il si le paiement échoue ? »</em>
- Éviter les suppressions et les envois par erreur, avec une annulation ou une confirmation
- Permettre de reprendre après une interruption, sans perdre ce qui a été saisi<br><em>« Et si l’utilisateur ferme l’onglet au milieu du formulaire ? »</em>
- Permettre de corriger une erreur découverte plusieurs jours après
- Organiser le travail à plusieurs sur un même contenu, sans écraser les changements
- Prévoir les écrans vides et les recherches sans résultat

#### S’inspirer d’autres produits

<img src="../../assets/exemples/detach-ux-4.webp" alt="Quatre sites comparés : trois demandent la date avant le lieu. Réponse retenue : la date." width="480">

- Étudier comment quatre à six autres produits traitent le même besoin<br><em>« Comment font les autres sites pour l’annulation ? Regarde avant de concevoir la nôtre. »</em>
- Tirer de cette étude une recommandation pour votre produit, et ce qu’il faut éviter
- Indiquer pour chaque exemple s’il a été essayé, lu ou vu en image

### Déroulement

Votre agent :

1. définit ce que l’utilisateur doit voir à la fin du parcours ;
2. supprime les questions et les étapes inutiles ;
3. prévoit les erreurs, les temps d’attente et les retours en arrière ;
4. distingue ce qu’il a testé de ce qu’il a seulement lu ;
5. décrit le nouveau parcours, avec les textes exacts et les conditions à remplir avant d’afficher « enregistré » ou « envoyé ».

Si votre site est déjà en ligne, fournissez-lui un compte de test.

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org) pour les critiques complètes et les parcours enregistrés. Le reste ne demande aucune installation. Pour essayer un parcours, votre agent doit pouvoir ouvrir votre produit dans un navigateur ; sinon, fournissez-lui des captures, une maquette ou le code.

- Ce skill ne dessine pas les écrans et n’écrit pas le code. Pour cela, utilisez [Detach-ui](../detach-ui/README.md#français) et [Detach-frontend](../detach-frontend/README.md#français).
- Votre agent s’arrête avant de valider un paiement, un envoi ou une suppression, sauf si vous l’y autorisez clairement.
- Un parcours enregistré ne doit contenir ni mot de passe ni coordonnées. Un contrôle repère les formes courantes, mais pas un nom ni une adresse postale.
- Les conclusions de votre agent ne remplacent pas un test avec de vrais utilisateurs, et il n’annonce aucun gain qu’il n’a pas mesuré.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

When users drop out of a sign-up or get lost before they pay, your agent goes through the flow in their place. It finds what stops them and suggests a simpler version. It can also design a flow from scratch.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-en.jpg"><img src="../../assets/exemples/detach-ux-en.webp" alt="Booking a room goes from five steps to two." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-ux
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-ux` in Claude Code or `$detach-ux` in Codex.

### Everything you can ask for

#### Design a flow

<img src="../../assets/exemples/detach-ux-1-en.webp" alt="Returning a parcel in three linked steps: choose the item, drop off the parcel, get the refund." width="480">

- Design a whole flow, from the first step to the final confirmation<br><em>“Design the flow for booking a room.”</em>
- Shorten a flow by removing questions and steps nobody needs<br><em>“Make our sign-up shorter.”</em>
- Compare several flows and show what each one asks of users<br><em>“Compare two ways to order: with and without an account.”</em>
- Organise a busy screen: long lists, filters, multiple selection, editing<br><em>“We have 4,000 bookings to manage. How should the list work?”</em>
- Prepare the build: steps, exact wording and results to check
- List what the product still lacks for the flow to keep its promises

#### Find what gets in the way

<img src="../../assets/exemples/detach-ux-2-en.webp" alt="Subscribing takes two steps. Cancelling follows a long path, held up by a mandatory phone call." width="480">

- Go through a flow as a user would and report the three worst problems<br><em>“Too many users drop out of our sign-up. Where do they get stuck?”</em>
- Review a flow from screenshots, a mock-up or source code<br><em>“Look at this mock-up and tell me where users will get lost.”</em>
- Compare the way in and the way out: subscribe and cancel, accept and refuse<br><em>“Is it as easy to cancel as it is to subscribe?”</em>
- Try the detours: a wrong entry, the Back button, a small screen, keyboard only
- Find promises the product doesn’t keep, such as “saved” or “email sent”
- Check that the problems reported last time are fixed<br><em>“Check that the three problems from last time are fixed.”</em>

#### Ask for a full critique

<img src="../../assets/exemples/detach-ux-5-en.webp" alt="A booking scores 24 out of 40. A careful parent stops when they see the price of €125." width="480">

- Score a flow out of 40, on ten principles<br><em>“Give me a full critique of our booking, with a score.”</em>
- Show where each type of visitor stops: hesitant, interrupted, using a keyboard
- Check that an information page answers its visitors’ questions<br><em>“Does this page tell people everything they need to know before they come?”</em>
- Gather the problems and the suggested fixes, in order, on one page

#### Repeat a flow after a change

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-6-en.jpg"><img src="../../assets/exemples/detach-ux-6-en.webp" alt="A saved flow is repeated step by step. After going back, the Dolphin level is no longer selected, so the last step fails." width="480"></picture>

- Save an important flow so it can be repeated later<br><em>“Save this flow. We’ll run it again after the update.”</em>
- Repeat it and report what broke or now takes more effort<br><em>“Run the booking flow again.”</em>
- Keep the result of every try, with its date

#### Plan for the unexpected

<img src="../../assets/exemples/detach-ux-3-en.webp" alt="After a session expires, the user returns to step 2 and finds their answers still there." width="480">

- Decide what happens when a payment or a request fails or gets no answer<br><em>“What happens if the payment fails?”</em>
- Prevent accidental deletions and sends with an undo or a confirmation
- Let users pick up after an interruption without losing what they entered<br><em>“What if someone closes the tab halfway through the form?”</em>
- Let users correct a mistake they notice days later
- Let several people work on the same content without overwriting each other
- Plan empty screens and searches with no results

#### Learn from other products

<img src="../../assets/exemples/detach-ux-4-en.webp" alt="Four sites compared: three ask for the date before the place. The answer chosen: the date." width="480">

- Study how four to six other products handle the same need<br><em>“How do other sites handle cancellations? Take a look before we design ours.”</em>
- Turn that study into one recommendation for your product, and what not to copy
- Say for each example whether it was tried, read about or seen in a picture

### How it works

Your agent:

1. defines what the user should see at the end;
2. removes questions and steps nobody needs;
3. plans for errors, waiting and going back;
4. separates what it tested from what it only read;
5. describes the new flow, with the exact wording and what must be true before the page says "saved" or "sent".

If your site is already live, give it a test account.

### Before you start

You’ll need [Node.js 20](https://nodejs.org) for full critiques and saved flows. Nothing else has to be installed. To try a flow, your agent must be able to open your product in a browser; otherwise, give it screenshots, a mock-up or the code.

- This skill doesn’t design screens or write code. For that, use [Detach-ui](../detach-ui/README.md#english) and [Detach-frontend](../detach-frontend/README.md#english).
- Your agent stops before confirming a payment, sending a message or deleting anything, unless you clearly allow it.
- A saved flow must never hold passwords or contact details. A check spots the common forms, but not a name or a street address.
- Your agent’s findings don’t replace testing with real users, and it promises no gain it hasn’t measured.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
