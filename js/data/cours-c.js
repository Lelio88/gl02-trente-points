/**
 * cours-c.js — Chapitres de la partie C du final, « Maintenance et évolution ».
 * Format des chapitres : voir l'en-tête de cours-a.js, chargé avant celui-ci.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');

  SR.data.cours = (SR.data.cours || []).concat([
    {
      id: 'licences', part: 'C', title: 'Licences libres', src: 'Cours 7-8',
      lead: 'LGPL en A23, MIT en A17. Une question à chaque sujet, facile à préparer.',
      blocks: [
        { t: 'copy', s: 'Toutes les licences libres permettent l\'**usage commercial**. Ce qui change, ce sont les **obligations** quand on distribue.' },
        { t: 'table', head: ['Licence', 'Ton logiciel Y peut rester fermé ?', 'Obligations', 'Équivalent CeCILL'], rows: [
          ['**MIT / BSD**', 'Oui', 'Garder le copyright et le texte de la licence', 'CeCILL-B'],
          ['**LGPL**', 'Oui, s\'il est seulement **lié** à la bibliothèque', 'Publier les modifications **de la bibliothèque** sous LGPL, citer les auteurs, joindre la licence', 'CeCILL-C'],
          ['**GPL**', 'Non : tout code lié passe sous GPL (« contamination »)', 'Publier **tout** le code source sous GPL', 'CeCILL'],
          ['**AGPL**', 'Non, même pour un service en ligne', 'Comme GPL, et aussi quand on y accède par le réseau', ''],
        ] },
        { t: 'h', s: 'Les deux affirmations de la licence MIT (A17)' },
        { t: 'list', items: ['**Attribution** : on peut tout faire (utiliser, modifier, vendre), à condition de garder la mention de copyright et la licence dans les copies.', '**Absence de garantie** : le logiciel est fourni « en l\'état ». Les auteurs ne répondent d\'aucun dommage. La licence protège d\'abord les auteurs.'] },
        { t: 'h', s: 'Le cas LGPL (A23)' },
        { t: 'list', items: ['Y utilise X : Y peut être vendu, et garder sa propre licence, grâce à l\'**exception de lien**.', 'Les deux traitements ajoutés à X sont une modification de X : leur code source doit être publié sous LGPL.', 'Il faut signaler que Y utilise X, citer ses auteurs, joindre le texte de la licence.', 'L\'utilisateur doit pouvoir remplacer X par une autre version.'] },
        { t: 'h', s: 'Rendre un projet libre' },
        { t: 'p', s: 'Un fichier `LICENCE` ou `COPYING` à la racine, un en-tête dans les sources, le code accessible. Et suivre la licence de chaque dépendance.' },
        { t: 'trap', s: '« Libre » ne veut pas dire « sans règles », et « commercial » ne veut pas dire « fermé ». On peut vendre un logiciel sous GPL, mais il faut fournir ses sources.' },
      ],
      qcm: [
        { q: 'Ton logiciel fermé utilise une bibliothèque LGPL non modifiée, liée à l\'exécution. Tu peux…', c: ['ne rien vendre', 'vendre, sans ouvrir ton code', 'vendre, en ouvrant tout ton code', 'vendre, seulement avec l\'accord des auteurs'], a: 1, why: 'C\'est l\'exception de lien de la LGPL. Avec la GPL, tout le code devrait passer sous GPL.' },
        { q: 'Tu as ajouté deux traitements à la bibliothèque LGPL. Ces ajouts…', c: ['t\'appartiennent, tu peux les garder secrets', 'doivent être publiés sous LGPL', 'passent sous licence MIT', 'sont interdits'], a: 1, why: 'Une modification de la bibliothèque est une œuvre dérivée : elle garde la licence.' },
        { q: 'Que demande la licence MIT ?', c: ['De publier le code source de ton produit', 'De conserver le copyright et la licence', 'De reverser une part des revenus aux auteurs', 'De prévenir les auteurs avant chaque publication'], a: 1, why: 'C\'est la seule obligation. L\'autre affirmation est l\'absence de garantie.' },
        { q: 'Pourquoi l\'AGPL a-t-elle été créée ?', c: ['Pour les bibliothèques liées à un programme propriétaire', 'Pour les logiciels utilisés à distance, sans être distribués', 'Pour adapter la GPL au droit français et au droit européen', 'Pour permettre aux entreprises de garder leurs modifications'], a: 1, why: 'Avec la GPL, un service web n\'est jamais « distribué », donc ses sources pouvaient rester cachées.' },
        { q: 'CeCILL-C est proche de…', c: ['MIT', 'GPL', 'LGPL', 'AGPL'], a: 2, why: 'CeCILL ↔ GPL, CeCILL-B ↔ BSD et MIT, CeCILL-C ↔ LGPL.' },
      ],
    },
    {
      id: 'tests', part: 'C', title: 'Tests unitaires avec Jasmine', src: 'Cours 9, TP9',
      lead: 'Le plus gros exercice de la partie C, à chaque sujet.',
      blocks: [
        { t: 'table', head: ['Niveau', 'Vérifie', 'Par rapport à'], rows: [['Unitaire', 'une fonction, un module', 'la conception détaillée'], ['Intégration', 'les modules ensemble', 'l\'architecture'], ['Fonctionnel', 'une fonction complète', 'les exigences système'], ['Recette', 'le logiciel livré', 'le cahier des charges']] },
        { t: 'p', s: 'Vocabulaire : une **assertion** doit être vraie ; un **cas de test** regroupe des assertions ; une **suite** regroupe des cas.' },
        { t: 'code', s: J('describe("Un POI", function () {', '  beforeEach(function () {', '    const POI = require("../POI");', '    this.p = new POI("Le Sud", 48.8, 2.3, [1, 3, 2]);', '  });', '', '  it("calcule la moyenne", function () {', '    expect(this.p.averageRatings()).toBe(2);', '  });', '', '  xit("trie les notes", function () { /* en attente */ });', '});') },
        { t: 'h', s: 'Choisir le bon comparateur' },
        { t: 'table', head: ['Matcher', 'Pour'], rows: [
          ['`toBe(v)`', 'nombre, chaîne, booléen : `===`'],
          ['`toEqual(v)`', '**tableau ou objet** : égalité en profondeur'],
          ['`toBeCloseTo(v, 2)`', 'nombre à virgule'],
          ['`toContain(v)`', 'présence dans un tableau ou une chaîne'],
          ['`toBeDefined()`, `toBeNull()`, `toBeTruthy()`', 'cas particuliers'],
          ['`.not.toBe(v)`', 'négation'],
          ['`expect(() => f()).toThrow()`', 'une erreur : on passe une **fonction**'],
        ] },
        { t: 'trap', s: '`expect([1]).toBe([1])` échoue toujours : ce sont deux tableaux différents. Dans le sujet du métro, le terminus rend un Array : `toEqual`.' },
        { t: 'trap', s: 'Garde `function () { … }` si tu utilises `this`. Une fonction fléchée ne reçoit pas le `this` partagé par Jasmine. Et `not` est une propriété : `.not.toBe`, sans parenthèses (la diapo du cours en met par erreur).' },
        { t: 'h', s: 'Quoi tester' },
        { t: 'list', items: ['Le cas normal.', 'Les **valeurs limites** : juste avant, sur la borne, juste après.', 'Les cas d\'erreur : vide, `null`, inconnu.', 'L\'**état** après l\'action, pas seulement la valeur rendue.'] },
        { t: 'h', s: 'Un code testable' },
        { t: 'p', s: 'Des unités autonomes, des arguments au lieu de variables globales, une valeur rendue au lieu d\'un effet. Donc des fonctions pures.' },
        { t: 'p', s: 'Intérêt des tests : corriger plus vite, éviter les **régressions**, documenter. **TDD** : on écrit le test d\'abord, il échoue, on code pour qu\'il passe, puis on nettoie.' },
        { t: 'link', href: '#spec', s: 'Écrire des tests à l\'atelier' },
      ],
      qcm: [
        { q: 'Quel matcher pour comparer `["Terminus", "Passengers leave"]` ?', c: ['toBe', 'toEqual', 'toBeTruthy', 'toBeCloseTo'], a: 1, why: 'toBe compare les références et échoue. toBeTruthy passerait avec n\'importe quel tableau.' },
        { q: 'Que fait `xit(…)` ?', c: ['Il lance le test deux fois', 'Il met le test en attente', 'Il attend une erreur', 'Il supprime le test'], a: 1, why: 'Le rapport le montre comme « pending ». Dans le sujet A23, il faut le changer en `it`.' },
        { q: 'Différence entre `beforeAll` et `beforeEach` ?', c: ['Aucune : ce sont deux noms de la même fonction', 'beforeEach s\'exécute avant chaque `it`, beforeAll une fois', 'beforeAll s\'exécute avant chaque `it`, beforeEach une fois', 'beforeAll prépare les données, beforeEach vérifie les résultats'], a: 1, why: 'beforeEach remet tout à neuf : les tests ne s\'influencent pas.' },
        { q: 'Un test de **non-régression** vérifie que…', c: ['le logiciel est au moins aussi rapide que la version d\'avant', 'ce qui marchait marche encore après un changement', 'le nouveau code respecte les règles de style de l\'équipe', 'le client accepte le produit livré et signe la recette'], a: 1, why: 'C\'est l\'intérêt principal d\'une suite automatisée, surtout avant un refactoring.' },
        { q: '`mention` change de résultat à 10. Quels tests choisir ?', c: ['5 et 15', '9.99 et 10', '10 seulement', '0 et 20'], a: 1, why: 'Les erreurs (`>` au lieu de `>=`) se cachent à la borne.' },
        { q: 'Comment tester que `f(-1)` lève une erreur ?', c: ['`expect(f(-1)).toThrow()`', '`expect(() => f(-1)).toThrow()`', '`expect(f).toThrow(f(-1), -1)`', '`expect(f(-1)).toBe(new Error())`'], a: 1, why: 'Dans `expect(f(-1))`, `f(-1)` s\'exécute avant `expect`, et le test plante.' },
      ],
    },
    {
      id: 'recette', part: 'C', title: 'La recette', src: 'Cours 9bis, TP10 et TP11',
      lead: 'Le dernier test, côté client. A17 demandait pourquoi préciser l\'environnement.',
      blocks: [
        { t: 'p', s: 'La recette vérifie que le logiciel livré correspond au **cahier des charges**. Elle a une portée juridique.' },
        { t: 'table', head: ['', 'Recette usine (OAT)', 'Recette utilisateur (UAT)'], rows: [['Qui', 'Le prestataire', 'Le client'], ['Quand', 'Avant la livraison', 'Après la livraison'], ['Validation', 'VABF : aptitude au bon fonctionnement', 'VSR : service régulier, en production']] },
        { t: 'h', s: 'Le cahier de recette' },
        { t: 'list', items: ['**Stratégie** : comment les tests couvrent chaque exigence.', '**Organisation** : qui, quand, où sont les données.', '**Environnement technique** : matériel, système, versions des dépendances.', '**Scénarios** : cas identifiés, jeux de données, résultats attendus.', '**Rapport** : résultats obtenus, par testeur et par configuration.'] },
        { t: 'h', s: 'Pourquoi préciser l\'environnement ?' },
        { t: 'copy', s: 'Un résultat ne vaut que pour l\'environnement où il a été obtenu. Le préciser permet de **reproduire** le test et le bug, de se rapprocher de la **production**, de savoir sur quelles configurations le logiciel est garanti, et d\'éviter les litiges à la signature du procès-verbal.' },
        { t: 'h', s: 'Mesurer la couverture (TP11)' },
        { t: 'list', items: ['Stricte = succès / exigences évaluées.', 'Large = (succès + partiels) / exigences évaluées.'] },
        { t: 'p', s: 'À la fin, un **procès-verbal** : accepté, accepté avec réserves, ou refusé. On passe ensuite au contrat de maintenance.' },
      ],
      qcm: [
        { q: 'Par rapport à quel document juge-t-on le logiciel à la recette ?', c: ['Le code source de la version livrée', 'Le cahier des charges', 'Le README du dépôt et son changelog', 'Le rapport des tests unitaires'], a: 1, why: 'C\'est la référence commune au client et au prestataire.' },
        { q: 'La recette utilisateur (UAT) est faite par…', c: ['les développeurs', 'le client', 'l\'hébergeur', 'un outil automatique'], a: 1, why: 'La recette usine (OAT) est faite par le prestataire avant la livraison.' },
        { q: '20 exigences évaluées : 14 succès, 4 partiels, 2 échecs. Couverture stricte et large ?', c: ['70 % et 90 %', '80 % et 90 %', '70 % et 80 %', '90 % et 100 %'], a: 0, why: '14/20 = 70 % ; (14+4)/20 = 90 %.' },
        { q: 'Pourquoi préciser l\'environnement d\'un test de recette ?', c: ['Pour montrer au client que le test a demandé du travail', 'Pour pouvoir reproduire le résultat et connaître sa portée', 'Parce que la licence du logiciel impose de le mentionner', 'Pour choisir ensuite le langage le mieux adapté au projet'], a: 1, why: 'Un test réussi sous Node 20 ne dit rien de Node 8.' },
      ],
    },
    {
      id: 'documentation', part: 'C', title: 'Documentation et tickets', src: 'Cours 10 et 11',
      lead: 'A17 demandait trois bonnes pratiques pour un ticket d\'amélioration.',
      blocks: [
        { t: 'table', head: ['Documentation de processus', 'Documentation de produit'], rows: [['Sur la **gestion** du projet', 'Sur le **logiciel** lui-même'], ['Planning, comptes rendus, normes, messages de commit', '**Système** : pour l\'équipe (cahier des charges, architecture, tests, guide de maintenance)'], ['Se périme vite', '**Utilisateur** : guide de démarrage, manuel de référence, administration']] },
        { t: 'h', s: 'Le minimum' },
        { t: 'list', items: ['**README** : auteurs, licence, description courte, installation, utilisation, dépendances, contact.', '**Changelog** : ce qui a changé à chaque version, ce qui est prévu.'] },
        { t: 'h', s: 'Bien écrire' },
        { t: 'list', items: ['Du général au détail.', 'Des parties indépendantes, qui se renvoient l\'une à l\'autre : plus faciles à mettre à jour.', 'Phrases courtes, à la voix active. Termes techniques définis.'] },
        { t: 'p', s: 'Le vrai problème : garder la documentation **alignée** avec le code. Solutions : la produire en même temps, dans le même dépôt ; la générer (JSDoc) ; compter les tests comme documentation.' },
        { t: 'h', s: 'Un ticket de bug' },
        { t: 'list', items: ['Un seul problème par ticket ; vérifier qu\'il n\'existe pas déjà.', 'Un titre court et précis : « Annuler une copie fige l\'explorateur », pas « Ça plante !!! ».', 'L\'environnement : version, système.', 'Les étapes pour le **reproduire**.', 'Résultat attendu et résultat obtenu, message d\'erreur copié.'] },
        { t: 'h', s: 'Un ticket d\'amélioration' },
        { t: 'copy', s: 'Titre clair, **contexte d\'usage** (qui, dans quel scénario), changement décrit précisément (quel composant, quel résultat), **justification** (quel bénéfice, combien de personnes). Une seule demande, sans la mélanger à un bug.' },
        { t: 'table', head: ['Pratique', 'Intérêt'], rows: [['Titre court et précis', 'Se retrouve, évite les doublons'], ['Scénario d\'usage', 'L\'équipe comprend le besoin, pas seulement la solution imaginée'], ['Bénéfice et nombre d\'usagers concernés', 'Permet de fixer la priorité'], ['Une demande par ticket', 'Peut être attribuée, suivie et close']] },
      ],
      qcm: [
        { q: 'Un compte rendu de réunion relève de la documentation…', c: ['utilisateur', 'système', 'de processus', 'de produit'], a: 2, why: 'Elle garde la trace de la gestion du projet et des décisions.' },
        { q: 'Quel est le meilleur titre de ticket ?', c: ['« Bug !!! Rien ne marche depuis la mise à jour de ce matin, au secours »', '« Ajouter un filtre des articles invendus dans l\'écran des ventes »', '« Chris, une idée pour toi, on en parle à la prochaine réunion d\'équipe »', '« Améliorations diverses de l\'écran des ventes et de quelques autres »'], a: 1, why: 'On sait quoi, et où. On peut le retrouver et éviter un doublon.' },
        { q: 'Que trouve-t-on dans un changelog ?', c: ['La liste des bugs encore ouverts', 'Les changements entre versions', 'Tout le code supprimé depuis le début', 'Les noms et adresses des contributeurs'], a: 1, why: 'Et parfois les évolutions prévues.' },
        { q: 'Pourquoi un ticket d\'amélioration doit-il donner une justification ?', c: ['Pour rester poli avec les développeurs du projet', 'Pour que l\'équipe puisse le prioriser', 'Parce que git refuse un ticket sans justification', 'Pour qu\'un testeur puisse reproduire le problème'], a: 1, why: 'Bénéfice et nombre d\'utilisateurs concernés permettent de comparer les demandes.' },
      ],
    },
    {
      id: 'dette', part: 'C', title: 'Maintenance, dette technique, refactoring', src: 'Cours 11',
      lead: 'La dernière question du final A23.',
      blocks: [
        { t: 'p', s: '85 à 90 % du coût d\'un logiciel vient **après** la première version (Erlich, 2000).' },
        { t: 'table', head: ['Maintenance', 'Part (Guimaraes, 1983)'], rows: [['Corriger des erreurs', '17 %'], ['S\'adapter à l\'environnement technique', '18 %'], ['**Ajouter des fonctions**', '**65 %**']] },
        { t: 'h', s: 'Le vieillissement (Rajlich et Bennett)' },
        { t: 'p', s: 'Développement initial → **évolution** (changements importants possibles) → **servicing** (seulement l\'indispensable) → **phaseout** (fin de service). Plus on a modifié un logiciel, plus le changement suivant coûte cher.' },
        { t: 'h', s: 'La dette technique' },
        { t: 'copy', s: 'Choisir une solution rapide plutôt que propre revient à **emprunter** : on gagne du temps maintenant, on paie des **intérêts** plus tard, sous forme de changements plus lents et plus risqués. Elle peut être volontaire (délai) ou subie (manque d\'expérience, dépendances qui vieillissent).' },
        { t: 'h', s: 'Trois moyens de la contenir' },
        { t: 'list', items: ['**Refactoring** régulier : améliorer le code sans changer son comportement.', '**Tests automatisés** : ils permettent de modifier sans casser.', '**Revue de code** et linter : repérer les faiblesses avant la fusion, garder des conventions communes.', 'Aussi : documentation à jour, tickets pour ce qu\'on reporte, dépendances suivies.'] },
        { t: 'h', s: 'Le refactoring' },
        { t: 'copy', s: 'Réécrire pour rendre plus lisible et plus simple, **sans ajouter de fonctionnalité**, avec des tests qui prouvent que rien n\'a changé.' },
        { t: 'table', head: ['Signe (« code smell »)', 'Remède'], rows: [
          ['Code dupliqué', 'Extraire une fonction'],
          ['Méthode trop longue, longs commentaires', 'Découper en fonctions bien nommées'],
          ['Données toujours ensemble (data clumps)', 'Créer un objet'],
          ['Trop de paramètres', 'Passer un objet, avec des valeurs par défaut'],
          ['Variables globales', 'Encapsuler dans un module, passer en argument'],
          ['Chemins et réglages en dur', 'Fichier de configuration'],
        ] },
        { t: 'p', s: 'La cible : **couplage faible** (les modules dépendent peu les uns des autres) et **cohésion forte** (chaque module a un seul sujet).' },
        { t: 'p', s: 'Indicateurs de qualité : lignes de code, performance, **couverture de tests**, délai pour livrer une correction. Un **linter** (ESLint) analyse le code sans l\'exécuter.' },
        { t: 'trap', s: 'Ne confonds pas refactoring et **rétro-ingénierie** (reverse engineering), qui consiste à analyser un logiciel existant pour en retrouver la conception.' },
      ],
      qcm: [
        { q: 'La plus grande part de la maintenance consiste à…', c: ['corriger des bugs', 'adapter à un nouveau système', 'ajouter des fonctions', 'écrire la documentation'], a: 2, why: '65 % selon Guimaraes, contre 17 % pour les corrections.' },
        { q: 'Un refactoring réussi…', c: ['ajoute une fonction demandée par le client', 'ne change pas le comportement', 'supprime les tests devenus inutiles', 'réécrit le projet dans un langage plus récent'], a: 1, why: 'On améliore la structure ; les tests prouvent que le comportement est le même.' },
        { q: 'Que sont les « intérêts » de la dette technique ?', c: ['Le prix des licences et des outils achetés', 'Le surcoût de chaque changement futur', 'Le salaire des développeurs qui ont quitté le projet', 'Le temps passé à écrire des tests avant de livrer'], a: 1, why: 'Tant qu\'on ne rembourse pas (refactoring), chaque évolution prend plus de temps.' },
        { q: '`f(nom, rue, cp, ville, pays)` et `g(rue, cp, ville, pays)` partagent quatre champs. C\'est…', c: ['du code mort : le quatrième paramètre ne sert à rien', 'un data clump : crée un objet Adresse', 'un couplage faible, c\'est donc le résultat recherché', 'une duplication : fusionne f et g en une seule fonction'], a: 1, why: 'Des données qui voyagent toujours ensemble méritent leur propre objet.' },
        { q: 'On vise…', c: ['couplage fort, cohésion forte', 'couplage faible, cohésion forte', 'couplage faible, cohésion faible', 'couplage fort, cohésion faible'], a: 1, why: 'Des modules indépendants, chacun centré sur un seul sujet.' },
        { q: 'Un linter…', c: ['exécute les tests à chaque commit', 'analyse le code sans l\'exécuter', 'compile le code vers une version plus ancienne', 'mesure la mémoire utilisée par le programme'], a: 1, why: 'C\'est de l\'analyse statique : erreurs probables et respect des conventions.' },
      ],
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
