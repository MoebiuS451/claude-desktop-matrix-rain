[English](README.md) | Français

# matrix-rain

![Thème sombre et thème clair « Encre »](docs/preview.png)

Mod pour l'app Claude Code desktop : thème sombre vert phosphore et pluie numérique animée en fond d'écran.

- Sur desktop, la pluie tourne sur le GPU : grille de glyphes fixe, têtes blanches qui descendent en écrivant, traînée qui s'éteint sur place, halo, colonnes qui s'écartent sous la souris et onde lumineuse à chaque clic.
- En mouvement réduit, ou si le GPU ne suit pas, une version SVG plus légère prend le relais.
- Non pris en charge sur téléphone : l'app Claude pour iPhone ne peut pas installer de plugin, et le mod n'a pas été vu affiché sur smartphone.
- Le terminal et les extensions d'éditeur n'affichent pas de thème.

## Installation

Prérequis : Claude Code (app desktop ou CLI). Le dépôt est public : aucun compte GitHub ni connexion requis pour installer.

Dans un terminal (PowerShell sous Windows, shell sous macOS ou Linux) :

1. Ajouter la marketplace :

```
claude plugin marketplace add MoebiuS451/claude-desktop-matrix-rain
```

2. Installer le plugin (portée utilisateur) :

```
claude plugin install matrix-rain@matrix-rain
```

3. Vérifier :

```
claude plugin list
```

Résultat attendu : `matrix-rain@matrix-rain`, `Scope: user`, `Status: enabled`.

4. Fermer complètement l'application Claude (icône de la zone de notification comprise), puis la rouvrir. Chaque fil garde la version du plugin chargée à son démarrage : un fil ouvert avant l'installation ne change pas.

### Mise à jour

```
claude plugin marketplace update matrix-rain
claude plugin update matrix-rain@matrix-rain
```

Puis redémarrer l'application (étape 4).

Le bouton **Update** de la page du plugin (app desktop, Settings) compare la version installée à la copie locale du catalogue de la marketplace, pas à GitHub : il reste grisé tant que ce catalogue n'a pas été rafraîchi (`claude plugin marketplace update matrix-rain`). Une nouvelle version n'est détectée que si le champ `version` de `.claude-plugin/plugin.json` change.

### Mise à jour automatique

Claude Code ne rafraîchit d'office que les marketplaces officielles d'Anthropic ; pour une marketplace tierce comme celle-ci, la mise à jour automatique est désactivée par défaut. Pour l'activer, dans `~/.claude/settings.json` (`%USERPROFILE%\.claude\settings.json` sous Windows) :

```json
{
  "env": {
    "FORCE_AUTOUPDATE_PLUGINS": "1"
  },
  "extraKnownMarketplaces": {
    "matrix-rain": {
      "source": { "source": "github", "repo": "MoebiuS451/claude-desktop-matrix-rain" },
      "autoUpdate": true
    }
  }
}
```

- `autoUpdate: true` active la mise à jour pour cette marketplace (équivalent du réglage **auto-update** de l'onglet Marketplaces de `/plugin`, dans une session terminal).
- `FORCE_AUTOUPDATE_PLUGINS` est nécessaire avec l'app desktop : elle lance Claude Code avec `DISABLE_AUTOUPDATER=1`, qui coupe aussi la mise à jour automatique des plugins ; cette variable la rétablit pour les plugins seulement.
- Fusionner ces clés avec celles déjà présentes dans le fichier, sans le remplacer.
- La mise à jour passe dans une session interactive, dans les dix minutes qui suivent le premier message ; la nouvelle version se charge au démarrage suivant de l'application.

Référence : [Plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces) et [Discover plugins](https://code.claude.com/docs/en/discover-plugins).

### Désinstallation

```
claude plugin uninstall matrix-rain@matrix-rain
```

Auteur : Olivier BERTHIER Msc (MoebiuS451).

Licence MIT : voir le fichier `LICENSE`.

## Réglages

| Réglage | Valeurs | Par défaut |
| :-- | :-- | :-- |
| `theme` | `dark` (vert phosphore sur noir), `light` (« Encre », encre sur papier) | `dark` |
| `density` | `very-dense` (5 pt), `dense` (7 pt), `normal` (9 pt), `wide` (13 pt) — selon la résolution de l'écran | `very-dense` |
| `speed` | `slow`, `normal`, `fast` | `normal` |
| `trail` | `short`, `normal`, `long` | `normal` |
| `glow` | `none`, `soft`, `normal`, `strong` | `normal` |
| `pointer` | `true` / `false` | `true` |
| `gauge` | `true` / `false` — jauge de contexte en ligne vivante | `true` |

Mise à jour depuis la 0.6.0 ou avant : les valeurs des réglages étaient en français (`sombre`, `clair`, `tres-dense`, `normale`, `lente`…). Claude Code considère une valeur enregistrée qui n'est plus proposée comme non réglée : ces réglages reviennent à leur valeur par défaut jusqu'à ce que vous les redéfinissiez avec `claude plugin configure matrix-rain@matrix-rain`.

### Thème clair « Encre »

`theme: light` remplace le terminal vert phosphore par de l'encre sur papier : fond blanc cassé, texte bleu marine, titres en serif. La pluie garde son mouvement mais change de geste : chaque tête est une goutte d'encre marine qui écrit sa case, puis la trace sèche en bleu canard et se fond dans le papier. Un voile clair passe sur la pluie pour que le texte reste au premier plan (texte principal à 12,7:1 sur la page).

| Élément | Sombre | Clair « Encre » |
| :-- | :-- | :-- |
| Fond | noir vert `#040a06` | papier `#ece6d9` |
| Texte | vert pâle `#d2f7da` | bleu marine `#13233a` |
| Tête de goutte | blanc | encre marine `#0f2a44` |
| Traînée | vert `#3dff8f` | bleu canard `#1b797e` |
| Cache froid | cyan | encre violette `#5a4fa0` |
| Jauge | vert, ambre, rouge | les mêmes, foncés pour le papier |

### Jauge de contexte

La pluie finit sa chute sur une ligne de glyphes vivants, tout en bas de l'écran ; chaque goutte qui l'atteint y laisse un éclat lumineux. La ligne se densifie à mesure que le contexte du fil se remplit : 15 % des cases à vide, toutes au seuil. Le remplissage se mesure contre le **seuil de relance** du fil, pas contre la fenêtre complète : ~250K tokens pour Opus, ~200K pour Sonnet, 70 % de la fenêtre pour Haiku, 75 % pour un autre modèle.

- Vert sous 60 % du seuil, jaune ambré de 60 à 100 %, rouge au-delà, avec une pulsation lente.
- Au seuil (rouge), une seconde ligne moyennement dense apparaît au-dessus et se remplit au-delà : c'est le moment de relancer le fil ou de compacter.
- Mise à jour à la fin de chaque tour ; rien avant la première réponse ni juste après une compaction.

### Cache froid

Quand le fil reste plus d'une heure sans requête (durée de vie du cache de prompt), la pluie passe du vert au **cyan** (de bleu canard au **violet** en thème clair) : la prochaine réponse relira tout le contexte au prix fort. Elle redevient verte dès la requête suivante. Un fil rouvert après une longue pause s'affiche cyan d'emblée.

- Sur desktop seulement : la version SVG de secours n'a pas de jauge.

Réglages : `claude plugin configure matrix-rain@matrix-rain` affiche les options et leur état. Les dialogues `/plugin` ne sont pas disponibles dans les sessions de l'app desktop. Toutes les options sont facultatives : sans réglage, les valeurs par défaut s'appliquent.

## Ce que le mod modifie

Le mod est un module de hooks (`hooks/register.tsx`). Il n'écrit aucun fichier et n'en lit aucun, sauf l'heure de modification du transcript du fil (repli pour le cache froid, jamais son contenu) ; il ne lance aucun programme, n'envoie rien sur le réseau et ne touche ni aux prompts, ni aux réponses, ni aux appels d'outils.

| Hook | Effet |
| :-- | :-- |
| `session.start` | Applique le thème choisi, sombre ou clair (couleurs, fond, style des messages) ; mesure le contexte pour la jauge ; relit l'heure de la dernière requête du fil (à défaut, l'heure de modification de son propre transcript, jamais son contenu) et efface celles de plus de trois jours ; vérifie toutes les 30 s si le cache est froid. Affiche une notification si le desktop ne peut pas dessiner la pluie, et un message dans la ligne d'état si le thème n'est pas appliqué. |
| `ui.render` (`Backdrop`) | Dessine la pluie en fond d'écran (desktop) ; ailleurs, laisse le fond par défaut. |
| `turn.step` | Note l'heure de chaque requête du fil principal (pas des sous-agents), pour le passage au cyan. |
| `classic.SessionStart` | À la reprise ou à la duplication d'un fil, lit le temps écoulé depuis la dernière réponse, fourni par l'application. |
| `session.measure` | Met à jour la jauge quand le contexte du fil change (si `gauge` est activé). |

Seule donnée conservée entre les sessions : l'heure de la dernière requête de chaque fil (clé `last:<identifiant du fil>` dans le stockage du plugin), effacée après trois jours sans activité.

## Régénérer la scène SVG de secours

```
node gen-rain.mjs hooks/scene.ts 0.54
```

Écrit les deux scènes (sombre et claire, même disposition). Le second argument est la part des colonnes dessinées ; chaque scène doit rester sous 131 072 caractères.

Le README de référence est la version anglaise ([README.md](README.md)) ; celle-ci en est la traduction.
