/**
 * examens.js — Quatre sujets de 2 heures : finals A23 et A17, et deux sujets blancs.
 *
 * { id, title, kind: 'annale'|'blanc', minutes, note, parts: [{ part, title, questions }] }
 * Question : { n, pts, minutes, q: [paragraphes], code?, texts?, kind, exo?, fiches?, model?, criteres? }
 *   kind : 'texte' | 'abnf' | 'adt' | 'code' | 'spec'. Pour les quatre derniers, `exo`
 *   désigne l'exercice d'atelier (aussi : le second, à faire avant) : la copie est vérifiée automatiquement à la fin.
 *   fiches : reprend le modèle et les points d'une ou deux fiches (pas de texte en double).
 * Le barème par question est une ESTIMATION : le sujet réel n'indique que 10/10/10.
 * Invariant : chaque partie vaut 10 points (tests/data.test.js).
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');
  const T = { A: 'Spécifier', B: 'Implémenter', C: 'Maintenance et évolution' };
  const part = (p, questions) => ({ part: p, title: T[p], questions });

  const lire = (id) => SR.data.lire.find((x) => x.id === id);
  /** Question de lecture de code : reprend l'énoncé et la réponse de l'atelier. */
  const lecture = (n, pts, minutes, id, q, criteres) => {
    const l = lire(id);
    return { n, pts, minutes, kind: 'texte', q, code: l.code, choices: l.c, model: 'Réponse : ' + '`' + l.c[l.a] + '`' + '. ' + l.why, criteres };
  };

  SR.data.examens = [
    {
      id: 'a23', title: 'Final A23', kind: 'annale', minutes: 120,
      note: 'Le sujet le plus récent. Il était rédigé en français et en anglais.',
      parts: [
        part('A', [
          { n: '1', pts: 2, minutes: 10, kind: 'texte', fiches: ['fonc', 'durable'], q: ['Explique la distinction entre exigence fonctionnelle et exigence non fonctionnelle, avec des exemples.', 'En quoi l\'exigence non fonctionnelle est-elle un outil clé pour des projets numériques soucieux du développement durable ?'] },
          { n: '2', pts: 4, minutes: 20, kind: 'abnf', exo: 'zorga', q: ['L\'entreprise COGIP décrit son organisation avec le format zOrga. Définis sa grammaire ABNF à partir des exemples.'] },
          { n: '3', pts: 4, minutes: 20, kind: 'adt', exo: 'silo', aussi: 'payload', q: ['Spécifications algébriques de **Payload** et de **Silo**.', 'a) Complète les références et les signatures. b) Complète les axiomes. c) Montre que tes axiomes d\'IsInSilo sont valides pour `IsInSilo(["sat1", "sat2", "sat3", "sat4"], "sat3")`.'] },
        ]),
        part('B', [
          lecture('1', 2, 5, 'l-radio', ['Le programme Y fait `require("./radio.js")`. À quoi a-t-il accès ? Explique ta réponse.'], ['Bonne réponse : currentTime', 'require rend module.exports', 'Radio reste privé']),
          { n: '2', pts: 2, minutes: 8, kind: 'code', exo: 'detailed-pets', q: ['À partir de `pets` et `carnivorous`, crée `detailedPets`, dont chaque élément suit `{ name: "horse", type: "vegetarian" }`.'] },
          { n: '3', pts: 2, minutes: 8, kind: 'code', exo: 'pets-stat', q: ['Crée `petsStat`, qui compte les espèces carnivores et végétariennes de `detailedPets`.'] },
          { n: '4', pts: 2, minutes: 5, kind: 'texte', fiches: ['add'], code: 'let add = (a, b) => a + b;', q: ['Peut-on dire que `add` est une fonction d\'ordre supérieur, et pourquoi ? Est-elle pure, et pourquoi ?'] },
          { n: '5', pts: 2, minutes: 5, kind: 'texte', fiches: ['pull'], q: ['Explique ce que fait `git pull` depuis ta copie locale. Quel est son impact sur le dépôt distant ?'] },
        ]),
        part('C', [
          { n: '1', pts: 5, minutes: 18, kind: 'spec', exo: 'metro', q: ['Complète les tests unitaires du contrôleur d\'annonces du métro.'] },
          { n: '2', pts: 2, minutes: 8, kind: 'texte', fiches: ['lgpl'], q: ['Ton projet Y utilise la bibliothèque X, sous licence LGPL, à laquelle tu as ajouté deux traitements.', 'a) Peux-tu commercialiser Y ? b) À quoi t\'engage l\'intégration de X ? (au moins deux obligations)'] },
          { n: '3', pts: 3, minutes: 8, kind: 'texte', fiches: ['dette'], q: ['Explique la notion de dette technique et donne trois moyens de la contenir, en les définissant.'] },
        ]),
      ],
    },
    {
      id: 'a17', title: 'Final A17', kind: 'annale', minutes: 120,
      note: 'Même structure que A23. Les tests y étaient en NodeUnit et la gestion de versions en SVN.',
      parts: [
        part('A', [
          { n: '1', pts: 2, minutes: 10, kind: 'texte', fiches: ['expr'], q: ['Explique, à partir d\'un exemple, la relation entre expressivité et ambiguïté pour différents types de spécification vus en cours.'] },
          { n: '2', pts: 4, minutes: 20, kind: 'abnf', exo: 'fdff', q: ['À partir de la description et des exemples, propose une grammaire ABNF pour le format FDFF.'] },
          { n: '3', pts: 4, minutes: 20, kind: 'adt', exo: 'radar', aussi: 'detected', q: ['Spécifications algébriques de **Detected Object** et de **Module Radar**.', 'a) Complète sortes, références et signatures. b) Complète les axiomes. c) Pour un radar { obj300, obj200, obj800 }, montre la construction du sous-ensemble à moins de 400 m avec ONT.'] },
        ]),
        part('B', [
          lecture('1', 2, 6, 'l-tokenize', ['Quelle est la valeur affichée ? Explique ta réponse.'], ['Bonne réponse : le tableau', 'split garde les séparateurs capturés', 'filter les retire']),
          lecture('2', 3, 8, 'l-choco', ['Le module `productInventory.js` est importé dans `program.js` par `var inventory = require("./productInventory.js")`.', 'a) Comment récupérer le prix des Chocobons ? b) Justifie en disant ce qui est disponible après `require`.'], ['Bonne réponse : getProduct', 'Seul module.exports est disponible', 'products est privé']),
          { n: '3', pts: 3, minutes: 10, kind: 'code', exo: 'inventaire', q: ['Ajoute au module `unavailableProducts` (quantité 0) et `averagePrice` (moyenne des prix).'] },
          { n: '4', pts: 2, minutes: 6, kind: 'texte', fiches: ['svn'], code: J('C:\\MyWorkingCopy\\trunk> svn status', 'D  hello.txt', 'A  index.html', '?  password.txt'), q: ['Sans conflit, comment SVN traite-t-il ces trois fichiers au prochain commit ?'] },
        ]),
        part('C', [
          { n: '1', pts: 4, minutes: 20, kind: 'spec', exo: 'vending', q: ['Complète la suite de tests du distributeur : achat avec le juste compte, argent insuffisant, retour du change.'] },
          { n: '2', pts: 2, minutes: 6, kind: 'texte', fiches: ['environnement'], q: ['Dans un cahier de recette, pourquoi est-il important de préciser les environnements d\'exécution utilisés pour les tests ?'] },
          { n: '3', pts: 2, minutes: 6, kind: 'texte', fiches: ['mit'], q: ['Tu réutilises un programme sous licence MIT. a) Peux-tu commercialiser ta solution ? b) Explique les deux principales affirmations de la licence MIT.'] },
          { n: '4', pts: 2, minutes: 8, kind: 'texte', fiches: ['ticket'], q: ['Indique au moins trois bonnes pratiques pour rédiger un ticket demandant une amélioration, en justifiant leur intérêt.'] },
        ]),
      ],
    },
    {
      id: 'blanc1', title: 'Sujet blanc 1', kind: 'blanc', minutes: 120,
      note: 'Écrit pour ce site, sur le modèle des annales. À garder pour les 8 et 9 janvier.',
      parts: [
        part('A', [
          { n: '1', pts: 2, minutes: 10, kind: 'texte', fiches: ['cascade'], q: ['Compare la cascade et les méthodes agiles. Dans quel cas choisir l\'une ou l\'autre ?'] },
          { n: '2', pts: 4, minutes: 20, kind: 'abnf', exo: 'manifeste', q: ['Propose une grammaire ABNF pour le format Manifeste.'] },
          { n: '3', pts: 4, minutes: 20, kind: 'adt', exo: 'equipage', q: ['Donne la spécification algébrique de l\'équipage : signatures, axiomes, puis déroule `Veterans({Ada:12, Lin:3, Zoé:10}, 10)`.'] },
        ]),
        part('B', [
          lecture('1', 2, 5, 'l-splice', ['Que vaut `r` ? `splice` est-elle une fonction pure ?'], ['Bonne réponse : [4, 5]', 'splice modifie le tableau', 'Donc impure']),
          { n: '2', pts: 3, minutes: 12, kind: 'code', exo: 'equipage', q: ['Écris `nomsDesPilotes` et `heuresParRole`.'] },
          { n: '3', pts: 3, minutes: 8, kind: 'texte', fiches: ['framework'], q: ['Quelle est la différence entre une bibliothèque et un framework ? Donne un exemple de chaque.'] },
          { n: '4', pts: 2, minutes: 6, kind: 'texte', fiches: ['distribue'], q: ['Compare gestion de versions centralisée et distribuée.'] },
        ]),
        part('C', [
          { n: '1', pts: 4, minutes: 18, kind: 'spec', exo: 'sas', q: ['Écris les tests unitaires du sas.'] },
          { n: '2', pts: 3, minutes: 8, kind: 'texte', fiches: ['gpl'], q: ['Qu\'appelle-t-on la « contamination » de la GPL ? En quoi la LGPL et l\'AGPL diffèrent-elles ?'] },
          { n: '3', pts: 3, minutes: 8, kind: 'texte', fiches: ['smells'], q: ['Cite trois signes de mauvaise qualité dans un code et leur remède.'] },
        ]),
      ],
    },
    {
      id: 'blanc2', title: 'Sujet blanc 2', kind: 'blanc', minutes: 120,
      note: 'Écrit pour ce site. Un peu plus difficile que les annales sur les parties A.2 et B.2.',
      parts: [
        part('A', [
          { n: '1', pts: 2, minutes: 10, kind: 'texte', fiches: ['syntaxe', 'chomsky'], q: ['Quelle est la différence entre syntaxe et sémantique ? Donne un exemple.', 'Pourquoi une expression régulière ne suffit-elle pas pour vérifier des blocs imbriqués ?'] },
          { n: '2', pts: 4, minutes: 20, kind: 'abnf', exo: 'journal', q: ['Propose une grammaire ABNF pour le journal de caisse.'] },
          { n: '3', pts: 4, minutes: 20, kind: 'adt', exo: 'caisse', q: ['Donne la spécification algébrique du panier : signatures, axiomes, puis déroule `Retirer({café, thé}, "café")`.'] },
        ]),
        part('B', [
          lecture('1', 2, 5, 'l-async', ['Dans quel ordre s\'affichent les lettres ? Explique.'], ['Bonne réponse : B puis A', 'readFile est asynchrone', 'Le callback s\'exécute une fois le fichier lu']),
          { n: '2', pts: 4, minutes: 14, kind: 'code', exo: 'tickets', q: ['Écris `lireArticles` et `total`.'] },
          { n: '3', pts: 2, minutes: 6, kind: 'texte', fiches: ['pure'], q: ['Définis une fonction pure. Donne un exemple, un contre-exemple et deux intérêts.'] },
          { n: '4', pts: 2, minutes: 5, kind: 'texte', fiches: ['config'], q: ['À quoi sert la gestion de configuration dans un projet logiciel ?'] },
        ]),
        part('C', [
          { n: '1', pts: 4, minutes: 18, kind: 'spec', exo: 'remise', q: ['Écris les tests unitaires des remises.'] },
          { n: '2', pts: 3, minutes: 8, kind: 'texte', fiches: ['oat'], q: ['Distingue recette usine et recette utilisateur. Quel document sert de référence ?'] },
          { n: '3', pts: 3, minutes: 8, kind: 'texte', fiches: ['refactoring', 'couplage'], q: ['Qu\'est-ce que le refactoring, et quelle précaution prendre ? Explique ensuite « couplage faible, cohésion forte ».'] },
        ]),
      ],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
