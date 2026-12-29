<img src="assets/partage.png" alt="Detach-skills, avec quatre autocollants verts : multi-outil, boussole, nuancier et micro">

# Detach-skills

Votre agent de code corrige votre interface, puis vérifie le résultat à l’écran. Un skill lui donne la méthode : quoi regarder, dans quel ordre, et comment prouver que ça marche.

Chaque skill traite un seul métier et s’installe seul. Detach-frontend est le premier disponible.

| Skill | Ce qu’il fait |
| --- | --- |
| [Detach-frontend](skills/detach-frontend/README.md) | Trouve la vraie cause d’un problème d’interface, la corrige, puis vérifie le résultat à l’écran |

## Installer Detach-frontend

```sh
npx skills add detachinstance/skills --skill detach-frontend
```

Ou copiez le dossier `skills/detach-frontend` dans celui des skills de votre agent, par exemple `~/.claude/skills/`.

Par [Detach Instance](https://detach-instance.com).
