# GL02, trente points

Site de révision du final de GL02 (génie logiciel). Il reprend la forme de l'épreuve : trois parties de 10 points, « Spécifier », « Implémenter », « Maintenance et évolution ».

## À quoi ça sert

À s'entraîner sur ce qui tombe vraiment, avec une correction immédiate :

- **Campagne** : « Le dossier Trente », 34 missions scénarisées et doublées. Une expertise judiciaire où chaque épreuve est une question de cours, une lecture de code, un défi ou un vrai exercice, et où certaines réponses te suivent jusqu'au contre-interrogatoire.
- **Grammaires ABNF** : ta grammaire est essayée sur des fichiers à accepter et à refuser.
- **Spécifications algébriques** : tes axiomes sont exécutés, et tu peux dérouler un terme pas à pas.
- **JavaScript** : lecture de code, puis fonctions à écrire, exécutées dans la page.
- **Tests Jasmine** : tes tests doivent échouer sur des versions sabotées du module.
- **Cours** : 15 chapitres avec QCM, 36 questions à rédiger qui reviennent à intervalles.
- **Sujets** : finals A23 et A17, deux sujets blancs, en 2 heures, notés sur 30.

Le détail du barème par question est une estimation : les vrais sujets n'indiquent que 10 points par partie.

## Démarrage rapide

Ouvre `index.html` dans un navigateur. Il n'y a rien à installer.

## Utilisation

L'accueil estime ta note d'après ton travail et propose la suite. La progression reste dans le navigateur, sur l'appareil utilisé. `Ctrl + Entrée` vérifie un exercice. `Échap` rend la touche Tab à la navigation au clavier.

## Développement

Avec Node.js 20 ou plus récent :

```bash
node --test tests/*.test.js
```

Les tests rejouent tous les corrigés avec les moteurs du site.

| Dossier | Contenu |
| --- | --- |
| `js/engines` | Règles du jeu, analyseur ABNF, réécriture d'axiomes, exécution de code, correcteur |
| `js/data` | Campagne, cours, exercices, questions, sujets |
| `js/core` | Outils, progression, composants, routeur |
| `js/modes` | Les pages |
| `tests` | Tests des moteurs et des contenus |
| `audio`, `tools` | Doublage de la campagne et son générateur |

Les répliques sont doublées. Après avoir modifié l'histoire (`js/data/campagne.js`), relancer le doublage : il ne refait que les répliques changées. Il faut `edge-tts` (`pip install edge-tts`, le texte des répliques est envoyé au service vocal de Microsoft) et `ffmpeg`.

```bash
node tools/gen-voix.mjs
```

Un mot mal prononcé se corrige dans `_lexique` (`tools/voix.json`) : la graphie part à la synthèse, le texte affiché ne change pas.

Les défis (ligne fautive, étapes à remettre dans l'ordre, tri, matrice) sont dans `js/data/defis.js`, deux par chapitre ; leurs règles sont décrites en tête de `js/engines/defis.js`.

Pour ajouter un exercice, complète le fichier voulu dans `js/data` : son format est décrit en tête. Un exercice dont le corrigé ne passe pas fait échouer les tests.
