# Desktop Matrix Rain
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-yes-brightgreen.svg)](https://github.com/MoebiuS451/claude-desktop-matrix-rain)
[![Claude Code mod](https://img.shields.io/badge/Claude%20Code-mod-d97757.svg)](https://code.claude.com/docs/en/plugins)
[![Version](https://img.shields.io/badge/version-0.7.4-blue.svg)](.claude-plugin/plugin.json)
[![Claude desktop](https://img.shields.io/badge/app-Claude%20desktop-555.svg)](#installation)
[![Light + dark](https://img.shields.io/badge/theme-light%20%2B%20dark-2f7d4f.svg)](#clair-et-sombre)

*Une pluie numérique animée derrière l'app Claude desktop : vert phosphore sur noir, ou encre sur papier.* Un mod Claude Code.

[English](README.md) | Français

Le README anglais fait foi ; celui-ci en est la traduction.

![Thème sombre et thème clair « Ink »](docs/preview.png?v=2026-12-01)

**L'essayer dans un navigateur** : [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-matrix-rain/main/web-version/index.html) fait tourner le même shader en direct dans une page, avec le pointeur, en mode sombre par défaut (`?mode=light` pour le mode clair, `?mode=auto` pour suivre le système).

## Ce qu'il fait

- **Une pluie calculée par le GPU.** Une grille fixe de glyphes vectoriels originaux ; des têtes blanches écrivent en tombant, la traînée s'éteint sur place, un halo entoure les traits, et environ une case sur dix change de temps en temps.
- **Le mode clair ou sombre de l'app, suivi** (voir [Clair et sombre](#clair-et-sombre)) : vert phosphore sur noir en mode sombre, « Ink » en mode clair, encre marine et bleu canard sur papier blanc cassé.
- **Le pointeur.** Les colonnes s'écartent sous la souris ; un clic envoie une onde de lumière.
- **La jauge de contexte.** La pluie finit sa chute sur une ligne vivante tout en bas de la fenêtre, qui se densifie et passe du vert à l'ambre puis au rouge à mesure que le contexte du fil approche son seuil de relance (Opus ~250K, Sonnet ~200K, Haiku 70 % de la fenêtre).
- **Cache froid.** Après une heure sans requête (la durée de vie du cache de prompt), la pluie passe au cyan (encre violette en mode clair) ; la requête suivante la ramène.
- **Claude au travail.** Pendant que Claude réfléchit ou appelle des outils, toutes les colonnes brillent et respirent, de plus en plus à mesure que le tour dure (plafond à 30 s, moitié moins pendant l'écriture). Chaque appel d'outil fait sursauter la lueur. À la réponse, une onde de lumière part de la zone de saisie, comme un clic.
- **Un verre à transparence réglable** entre la pluie et la conversation.
- Avec la réduction des animations, ou quand le GPU ne suit pas, une version vectorielle plus légère prend le relais. Pas de prise en charge sur téléphone : l'app Claude pour iPhone ne peut pas installer de plugin. Le terminal et les extensions d'éditeur n'affichent aucun thème.

## La conversation sur la pluie

Maquettes du fil dans chaque charte, sur un vrai rendu de la pluie (la mise en page réelle de l'app diffère dans le détail). En haut, les trois chartes sombres sur la pluie verte : **phosphor** (défaut), operator, amber. En bas, les trois claires sur la pluie d'encre : **ink** (défaut), ledger, manila.

![Les trois chartes sombres (phosphor, operator, amber) et les trois claires (ink, ledger, manila)](docs/mockup-palettes.png?v=2026-12-01b)

Le cache froid, avec les chartes par défaut : la pluie vire au cyan en sombre, au violet en clair.

![Le cache froid en sombre et en clair](docs/mockup-cold.png?v=2026-12-01b)

Les quatre réglages du verre, de `transparent` à `frosted`, en sombre et en clair :

![Le verre derrière la conversation : transparent, clear, normal, frosted, en sombre et en clair](docs/mockup-glass.png?v=2026-12-01)

## Installation

Prérequis : Claude Code, par l'app Claude desktop ou la CLI. Le dépôt est public : aucun compte GitHub n'est nécessaire. Le plugin s'appelle `desktop-matrix-rain` ; sa marketplace est ce dépôt, `MoebiuS451/claude-desktop-matrix-rain`.

### Dans l'app Claude desktop (onglet Code)

`/plugin` ne fonctionne pas dans la zone de saisie de l'app desktop : installer par les menus de l'app.

1. Cliquer sur **+** à côté de la zone de saisie, puis **Plugins**.
2. Choisir **Add marketplace** et saisir `MoebiuS451/claude-desktop-matrix-rain`.
3. Choisir **Add plugin**, puis **desktop-matrix-rain**, et accepter la portée utilisateur.
4. Quitter entièrement l'app (icône de la zone de notification comprise) et la rouvrir : chaque fil garde la version du plugin chargée à son démarrage.

### Dans un terminal (PowerShell, ou un shell sous macOS ou Linux)

1. Ajouter la marketplace :

```
claude plugin marketplace add MoebiuS451/claude-desktop-matrix-rain
```

2. Installer le plugin (portée utilisateur) :

```
claude plugin install desktop-matrix-rain@desktop-matrix-rain
```

3. Vérifier :

```
claude plugin list
```

Attendu : `desktop-matrix-rain@desktop-matrix-rain`, `Scope: user`, `Status: enabled`.

4. Quitter entièrement l'app Claude et la rouvrir, ou ouvrir une nouvelle session de terminal.

Installé en portée utilisateur depuis un terminal, le mod se charge aussi dans les fils de l'app desktop.

**Dans une session Claude Code en terminal**, la même chose en une ligne : `/plugin install desktop-matrix-rain --marketplace MoebiuS451/claude-desktop-matrix-rain`. Avec les deux commandes `/plugin` (`/plugin marketplace add …`, puis `/plugin install …`), les envoyer **une par une** : attendre la fin de la première (répondre `y` à *Add marketplace?*) ; collées ensemble, la seconde ligne n'est pas exécutée.

Un seul mod de fond à la fois : désactiver tout autre thème de fond.

### Mise à jour

```
claude plugin marketplace update desktop-matrix-rain
```

```
claude plugin update desktop-matrix-rain@desktop-matrix-rain
```

Puis redémarrer l'app. Le bouton **Update** de la page du plugin dans l'app desktop compare avec la copie locale de la marketplace, pas avec GitHub : il reste grisé tant que la première commande ci-dessus n'a pas tourné.

### Mise à jour automatique

Pour une marketplace tierce, la mise à jour automatique est désactivée par défaut. Pour l'activer, fusionner dans `~/.claude/settings.json` (`%USERPROFILE%\.claude\settings.json` sous Windows) :

```json
{
  "env": { "FORCE_AUTOUPDATE_PLUGINS": "1" },
  "extraKnownMarketplaces": {
    "desktop-matrix-rain": {
      "source": { "source": "github", "repo": "MoebiuS451/claude-desktop-matrix-rain" },
      "autoUpdate": true
    }
  }
}
```

`FORCE_AUTOUPDATE_PLUGINS` est nécessaire avec l'app desktop, qui lance Claude Code mises à jour coupées. La mise à jour se fait dans les dix minutes suivant le premier message d'une session ; la nouvelle version se charge au démarrage suivant de l'app. Référence : [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces).

### Désinstallation

```
claude plugin uninstall desktop-matrix-rain@desktop-matrix-rain
```

## Réglages

Deux voies pour les changer :

1. **La boîte de dialogue des réglages.** App desktop : cliquer sur **+** à côté de la zone de saisie, **Plugins**, puis **desktop-matrix-rain** et ses réglages ; enregistrer, puis ouvrir un nouveau fil. Session en terminal : `/plugin`, **Installed**, **desktop-matrix-rain**, **Configure**. Depuis un shell : `claude plugin configure desktop-matrix-rain@desktop-matrix-rain`. Ces réglages sont gardés par Claude Code et valent pour chaque nouveau fil.
2. **La commande, en direct.** Dans n'importe quel fil, `/desktop-matrix-rain` liste les réglages et leurs valeurs ; `/desktop-matrix-rain <réglage> <valeur>` en change un aussitôt, par exemple `/desktop-matrix-rain mode light`, `/desktop-matrix-rain density dense`, `/desktop-matrix-rain veil frosted`. Le changement est gardé par le mod d'un fil à l'autre et prime sur la boîte de dialogue jusqu'à `/desktop-matrix-rain reset`. Deux aperçus ne valent que pour le fil : `/desktop-matrix-rain cold on` (le cache froid) et `/desktop-matrix-rain fill 1.05` (la jauge au-delà du seuil). `/desktop-matrix-rain think demo` joue un tour de 36 s (réflexion, appels d'outils, écriture, réponse) ; `think on`, `tool`, `answer`, `off` tiennent une phase, `think auto` revient au direct. La commande marche aussi là où l'app n'affiche pas de page de réglages, par exemple pour un mod chargé le temps d'une session.

| Réglage (nom de commande) | Valeurs (défaut en gras) | Effet |
| :-- | :-- | :-- |
| Clair ou sombre (`mode`) | **auto**, dark, light | auto suit le mode clair ou sombre de l'app, avec les chartes ci-dessus. dark ou light impose ce mode à l'app et teinte le verre. |
| Charte sombre (`night`) | **phosphor**, operator, amber | Le fil en mode sombre. phosphor : vert-noir, texte et accent vert phosphore. operator : graphite neutre, texte blanc froid, accent menthe discret. amber : un terminal ambre chaud à côté de la pluie verte. |
| Charte claire (`paper`) | **ink**, ledger, manila | Le fil en mode clair. ink : papier blanc cassé, texte marine, accent bleu canard. ledger : papier de registre vert pâle, accent vert bouteille. manila : papier kraft, texte sépia, accent orange brûlé. |
| Densité des colonnes (`density`) | **very-dense**, dense, normal, wide | Largeur de colonne : 5, 7, 9 ou 13 pt, à choisir selon la résolution de l'écran. |
| Vitesse de chute (`speed`) | slow, **normal**, fast | Vitesse des têtes. |
| Longueur de traînée (`trail`) | short, **normal**, long | Temps d'extinction des glyphes derrière la tête. |
| Halo (`glow`) | none, soft, **normal**, strong | Le halo autour des glyphes. |
| Verre (`veil`) | transparent, clear, **normal**, frosted | À quel point le verre masque la pluie derrière la conversation (voir les maquettes ci-dessus). |
| Réaction au pointeur (`pointer`) | **on**, off | Les colonnes s'écartent sous la souris, un clic envoie une onde. |
| Jauge de contexte (`gauge`) | **on**, off | La ligne vivante du bas (voir ci-dessous). |
| Claude au travail (`thinking`) | **on**, off | La lueur pendant que Claude travaille, un sursaut à chaque appel d'outil, une onde à la réponse. |

Mise à jour depuis 0.7.0 ou avant : l'ancien réglage `theme` disparaît. Un fil suit le mode de l'app sauf si `mode` est sur `dark` ou `light`.

### Clair et sombre

Avec `mode` sur **auto** (par défaut), le mod suit le mode clair ou sombre choisi dans l'app sans jamais en imposer un. Chaque mode a ses trois chartes pour le fil, choisies séparément (`night`, `paper`) ; la pluie garde ses couleurs. Le mode sombre est une pluie verte sur noir. Le mode clair, « Ink », est de l'encre sur papier : chaque tête est une goutte d'encre marine qui écrit sa case, puis la trace sèche en bleu canard et s'enfonce dans le papier ; `dark` ou `light` impose un mode quel que soit celui de l'app, avec les bordures de message propres à ce mode et, en clair, des titres en serif.

| Élément | Sombre | Clair « Ink » |
| :-- | :-- | :-- |
| Fond | noir verdâtre `#040a06` | papier `#ece6d9` |
| Texte | vert pâle `#d2f7da` | marine `#13233a` |
| Tête de goutte | blanc | encre marine `#0f2a44` |
| Traînée | vert `#3dff8f` | bleu canard `#1b797e` |
| Cache froid | cyan | encre violette `#5a4fa0` |
| Jauge | vert, ambre, rouge | les mêmes, foncés pour le papier |

### Jauge de contexte

La pluie finit sa chute sur une ligne de glyphes vivants tout en bas de la fenêtre ; chaque goutte qui l'atteint laisse un éclat. La ligne se densifie à mesure que le contexte du fil se remplit : 15 % de ses cases à vide, toutes au seuil. Le remplissage se mesure par rapport au **seuil de relance** du fil, pas à la fenêtre entière : ~250K tokens pour Opus, ~200K pour Sonnet, 70 % de la fenêtre pour Haiku, 75 % pour tout autre modèle.

- Vert sous 60 % du seuil, ambre de 60 à 100 %, rouge au-delà, avec une lente pulsation.
- Au seuil, une seconde ligne, à demi dense, apparaît au-dessus et se remplit au-delà : il est temps de relancer le fil ou de compacter.
- Mise à jour à la fin de chaque tour ; rien avant la première réponse ni juste après une compaction. La version vectorielle de secours n'a pas de jauge.

### Cache froid

Quand le fil passe plus d'une heure sans requête (la durée de vie du cache de prompt), la pluie passe du vert au **cyan** (du bleu canard au **violet** en mode clair) : la prochaine réponse relira tout le contexte au plein tarif. Elle revient avec la requête suivante. Un fil rouvert après une longue pause s'affiche froid d'emblée.

## Fonctionnement

`hooks/rain-shader.ts` est écrit dans le langage de shader de l'app et contrôlé par `claude plugin validate` (environ 10 ms par image sur un GPU faible, 6 ms sur un rapide, à 30 i/s) : deux chutes par colonne avec leur propre vitesse, pause et traînée, des glyphes tracés en quatre traits pris dans une table de douze, la poussée et l'onde du pointeur, la ligne de jauge. L'image vectorielle fixe (`hooks/scene.ts`, écrite par `gen-rain.mjs`) la remplace avec la réduction des animations ou sur un GPU trop juste ; son fond suit le mode de l'app, et le shader apprend ce mode en lisant le bord gauche de l'image, laissé nu pour cela.

`hooks/register.tsx` construit le thème avec `makeColors`, mesure le contexte par rapport au seuil de relance et garde l'heure de la dernière requête de chaque fil dans le stockage du mod pour afficher le cache froid.

| Hook | Effet |
| :-- | :-- |
| `session.start` | Relit les réglages gardés par `/desktop-matrix-rain`, enregistre la commande, applique le thème (couleurs, fond, style des messages), mesure le contexte, relit l'heure de la dernière requête du fil (pour un fil sans heure enregistrée, la date de modification de son propre transcript, jamais son contenu) et oublie celles de plus de trois jours ; vérifie toutes les 30 s si le cache est froid. |
| `ui.render` (`Backdrop`) | Dessine la pluie derrière l'app (desktop) ; ailleurs, laisse le fond par défaut. |
| `command.run` (`desktop-matrix-rain`) | Liste, change ou remet à zéro les réglages ; prévisualise le cache froid, la jauge et Claude au travail. |
| `turn.step` | Note l'heure de chaque requête du fil principal (pas des sous-agents), pour le cache froid ; ne lit que le type de chaque étape (réflexion, texte, appel d'outil), pour Claude au travail. |
| `turn.start`, `turn.complete` | Début et fin d'un tour du fil principal, pour Claude au travail. |
| `classic.SessionStart` | À la reprise ou à la duplication d'un fil, lit le temps écoulé depuis sa dernière réponse, fourni par l'app. |
| `session.measure` | Met la jauge à jour quand le contexte du fil change (si `gauge` est actif). |

Le mod n'écrit aucun fichier, ne lance aucun programme, n'envoie rien sur le réseau et ne touche ni aux prompts, ni aux réponses, ni aux appels d'outils. Gardés d'une session à l'autre : les réglages choisis par `/desktop-matrix-rain` (clé `tune`) et l'heure de la dernière requête de chaque fil (clé `last:<id du fil>`, effacée après trois jours d'inactivité).

### Outils

`tools/rain-preview.html` est une copie WebGL2 du shader (`state=` +1 froid, +2 clair, +4 sombre ; `scene=light` pour l'app en mode clair sur auto ; `fill=`, `colw=`, `t0=`, `live=1`) pour des rendus hors de l'app : `rain-shoot.ps1` capture une image en Edge sans tête, `mockups.ps1` produit les maquettes ci-dessus (avec `mockup.html` et `tile.py`), `make-web.ps1` en tire `web-version/index.html`. `docs/future-ideas/thinking-mockup.html` garde les cinq réactions comparées avant le choix. `node gen-rain.mjs hooks/scene.ts` écrit la scène vectorielle (moins de 131 072 caractères).

## Crédits et licence

- Auteur : **Olivier BERTHIER Msc** ([MoebiuS451](https://github.com/MoebiuS451)).
- Code : MIT, © Olivier BERTHIER Msc 2026. Voir [LICENSE](LICENSE).
- Les glyphes sont des traits vectoriels originaux ; aucun jeu de caractères, image ou son d'un film n'est utilisé.

## Liens

- Dépôt : [MoebiuS451/claude-desktop-matrix-rain](https://github.com/MoebiuS451/claude-desktop-matrix-rain)
- Version web en direct : [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-matrix-rain/main/web-version/index.html)
- Référencé sur [buildwithclaude.com/themes](https://buildwithclaude.com/themes)
- Autres thèmes Claude desktop du même auteur : [claude-desktop-fourfiveone](https://github.com/MoebiuS451/claude-desktop-fourfiveone), [claude-desktop-event-horizon](https://github.com/MoebiuS451/claude-desktop-event-horizon), [claude-desktop-blue-marble](https://github.com/MoebiuS451/claude-desktop-blue-marble)
- Claude Code : [plugins](https://code.claude.com/docs/en/plugins), [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces), [discover plugins](https://code.claude.com/docs/en/discover-plugins)
