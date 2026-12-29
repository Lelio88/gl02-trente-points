/**
 * cours-b.js — Chapitres de la partie B du final, « Implémenter ».
 * Format des chapitres : voir l'en-tête de cours-a.js, chargé avant celui-ci.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');

  SR.data.cours = (SR.data.cours || []).concat([
    {
      id: 'git', part: 'B', title: 'Gestion de configuration et git', src: 'Cours 6, TP6',
      lead: 'A17 demandait `svn status`, A23 demandait `git pull`. Sache dire ce qui touche le dépôt distant.',
      blocks: [
        { t: 'p', s: 'La **gestion de configuration** suit tout ce qui compose un logiciel : code, documents, jeux de test, licences. Chaque élément suivi est un **SCI** (élément de configuration), identifié et versionné.' },
        { t: 'list', items: ['**Baseline** : version de référence.', '**Codeline** : une ligne de développement, par exemple une branche.', '**Delta** : la différence entre deux versions.', '**Tag** : version stable nommée, comme `v1.1`. On ne travaille pas dedans.'] },
        { t: 'h', s: 'Centralisé ou distribué' },
        { t: 'table', head: ['', 'SVN (centralisé)', 'git (distribué)'], rows: [['Historique', 'Sur le serveur seulement', 'Complet sur chaque machine'], ['`commit`', 'Envoie au serveur', 'Enregistre **en local**'], ['Partager', 'commit', '`push`'], ['Hors ligne', 'Presque rien', 'Tout, sauf push, fetch et pull']] },
        { t: 'h', s: 'Les commandes, et ce qu\'elles touchent' },
        { t: 'table', head: ['Commande', 'Effet', 'Touche le distant ?'], rows: [
          ['`git clone`', 'copie le dépôt et son historique', 'non, lecture'],
          ['`git add`', 'prépare un fichier pour le prochain commit', 'non'],
          ['`git commit -m`', 'enregistre une version en local', 'non'],
          ['`git push`', 'envoie les commits locaux', '**oui**'],
          ['`git pull`', '`fetch` puis `merge` : récupère et fusionne en local', 'non, lecture'],
          ['`git status`', 'état de la copie de travail', 'non'],
          ['`git diff`', 'différences ligne à ligne', 'non'],
          ['`git branch` / `checkout`', 'crée / change de branche', 'non'],
          ['`git merge b`', 'fusionne b dans la branche courante', 'non'],
          ['`git rm --cached`', 'cesse de suivre un fichier sans l\'effacer', 'non'],
        ] },
        { t: 'copy', s: '`git pull` récupère les nouveaux commits du dépôt distant (fetch), puis les fusionne dans la branche locale (merge). Il n\'a **aucun effet** sur le dépôt distant, qu\'il ne fait que lire. Un conflit peut apparaître : il se résout à la main, puis on commite.' },
        { t: 'h', s: 'Les statuts SVN' },
        { t: 'table', head: ['Lettre', 'Sens', 'Au prochain commit'], rows: [['`A`', 'ajouté', 'envoyé au dépôt'], ['`D`', 'supprimé', 'retiré du dépôt (l\'historique le garde)'], ['`M`', 'modifié', 'mis à jour'], ['`?`', 'non suivi', '**ignoré** : rien ne se passe'], ['`C`', 'conflit', 'commit refusé']] },
        { t: 'trap', s: 'Dans le sujet A17, le fichier `?` s\'appelle `password.txt`. Précise que c\'est heureux : un mot de passe n\'a rien à faire dans un dépôt. Il faut l\'ajouter à la liste des fichiers ignorés.' },
        { t: 'h', s: 'Bonnes pratiques' },
        { t: 'list', items: ['Une branche par fonctionnalité, tenue à jour avec main.', 'main contient la dernière version stable ; la fusion est une décision d\'équipe (pull request).', 'Des messages de commit courts et informatifs.', '« Git ne connaît rien à votre logiciel » : il signale un conflit, c\'est à vous de décider.'] },
      ],
      qcm: [
        { q: 'Quel est l\'effet de `git pull` sur le dépôt distant ?', c: ['Il y envoie les commits locaux', 'Aucun', 'Il y crée une branche', 'Il le verrouille'], a: 1, why: 'C\'est un fetch suivi d\'un merge **local**. Seul push écrit sur le distant.' },
        { q: '`svn status` affiche `? password.txt`. Au prochain commit…', c: ['le fichier est ajouté automatiquement au dépôt', 'le fichier est supprimé de la copie de travail', 'le fichier est ignoré, il n\'est pas suivi', 'le commit échoue tant que le fichier est présent'], a: 2, why: '`?` veut dire « inconnu du système ». Il faudrait `svn add` pour le suivre.' },
        { q: 'Avec git, un `commit` sans `push`…', c: ['est visible par toute l\'équipe', 'n\'existe que sur ta machine', 'est perdu à la fermeture', 'crée un conflit'], a: 1, why: 'C\'est la grande différence avec SVN, où commit envoie au serveur.' },
        { q: 'À quoi sert un tag ?', c: ['À travailler à plusieurs en parallèle', 'À nommer une version stable livrée', 'À supprimer une branche déjà fusionnée', 'À résoudre un conflit sans toucher au code'], a: 1, why: 'On ne développe pas dans un tag, sauf cas exceptionnel (faille critique).' },
        { q: 'Deux personnes modifient la même ligne. Au moment du merge…', c: ['git garde la version la plus récente des deux', 'git garde les deux lignes, l\'une sous l\'autre', 'git signale un conflit à résoudre à la main', 'git annule les deux commits et prévient les auteurs'], a: 2, why: 'Git ne connaît pas le sens du code : il demande de choisir.' },
        { q: 'Tu as committé un fichier par erreur et tu veux le garder sur ton disque sans le suivre :', c: ['`git rm -f fichier`', '`git rm --cached fichier`', '`git checkout -- fichier`', '`git reset --hard`'], a: 1, why: '`--cached` ne retire que du suivi. `-f` supprime aussi le fichier.' },
      ],
    },
    {
      id: 'modules', part: 'B', title: 'Modules Node.js', src: 'Cours 7-8, TP8',
      lead: 'Question 1 ou 2 de la partie B, dans les deux annales.',
      blocks: [
        { t: 'copy', s: '`require("./x.js")` exécute le fichier une fois et rend **exactement** ce qu\'il a mis dans `module.exports`. Tout le reste est privé.' },
        { t: 'code', s: J('// engine.js', 'const secret = 42;', 'const Engine = {', '  check: function () { return true; }', '};', 'module.exports = Engine;', '', '// takeOff.js', 'const engine = require("./engine");', 'engine.check();   // true', 'engine.secret;    // undefined : non exporté') },
        { t: 'h', s: 'Ce qu\'on peut exporter' },
        { t: 'list', items: ['Une fonction, un objet, une valeur : n\'importe quoi.', 'Plusieurs choses : `module.exports = { POI, VpfParser }`, ou `module.exports.POI = POI`.', 'Si on écrit deux fois `module.exports = …`, seule la dernière compte.'] },
        { t: 'h', s: 'Internes et externes' },
        { t: 'list', items: ['`require("./engine")` : fichier du projet, avec un chemin.', '`require("colors")` : paquet installé avec `npm install colors`.', '`package.json` liste les dépendances et leurs versions. `npm install` les réinstalle toutes.'] },
        { t: 'trap', s: 'Dans `radio.js` (A23), l\'objet `Radio` est écrit juste avant, et contient un `console.log`. Il n\'est ni exporté ni appelé : rien ne s\'affiche.' },
        { t: 'trap', s: 'Dans `productInventory.js` (A17), `products` est invisible depuis `program.js`. Il faut passer par `inventory.getProduct("A1").price`.' },
        { t: 'link', href: '#lire', s: 'S\'entraîner à lire du code' },
      ],
      qcm: [
        { q: '`module.exports = a; module.exports = b;` Que rend `require` ?', c: ['a', 'b', '{ a, b }', 'undefined'], a: 1, why: 'La seconde affectation remplace la première. Pour exporter les deux : `{ a, b }`.' },
        { q: 'Une variable déclarée en haut d\'un module et non exportée est…', c: ['globale', 'visible avec `module.nom`', 'privée au module', 'une erreur'], a: 2, why: 'C\'est l\'encapsulation offerte par CommonJS.' },
        { q: 'À quoi sert `package.json` ?', c: ['À stocker les données lues par le programme', 'À décrire le projet et ses dépendances', 'À compiler le code avant de l\'exécuter', 'À dire à git quels fichiers il doit ignorer'], a: 1, why: 'Nom, version, licence, scripts (`npm test`) et dépendances avec leurs versions.' },
        { q: '`require("colors")` sans `./` désigne…', c: ['un fichier colors.js du dossier courant', 'un module installé avec npm (ou intégré à Node)', 'une variable globale déclarée dans un autre fichier', 'un fichier chargé depuis le dépôt git du projet'], a: 1, why: 'Le chemin `./` ou `../` signale un module interne au projet.' },
      ],
    },
    {
      id: 'fonctions', part: 'B', title: 'Fonctions d\'ordre supérieur et pures', src: 'Cours 7-8',
      lead: 'map, filter, reduce : au moins deux questions sur cinq en partie B.',
      blocks: [
        { t: 'table', head: ['Méthode', 'Rend', 'Quand'], rows: [
          ['`filter(x => test)`', 'un tableau **plus court ou égal**', 'garder certains éléments'],
          ['`map(x => y)`', 'un tableau **de même taille**', 'transformer chaque élément'],
          ['`reduce((acc, x) => acc2, début)`', '**une** valeur (nombre, objet, tableau)', 'compter, additionner, regrouper'],
          ['`forEach(x => …)`', '`undefined`', 'agir (afficher), sans résultat'],
          ['`find(x => test)`', 'le premier élément, ou `undefined`', 'chercher'],
          ['`includes(v)`', '`true` ou `false`', 'tester la présence'],
        ] },
        { t: 'code', s: J('const bOnly = ["Alpha", "Beta"].filter(x => x.charAt(0) === "B"); // ["Beta"]', 'const doubles = [1, 5].map(x => x * 2);                            // [2, 10]', 'const somme = [0, 1, 2].reduce((a, b) => a + b, 0);                // 3', '', '// Compter par type : l\'accumulateur est un objet', 'const stats = liste.reduce((acc, p) => {', '  acc[p.type] = (acc[p.type] || 0) + 1;', '  return acc;', '}, {});') },
        { t: 'h', s: 'Deux définitions à ne pas confondre' },
        { t: 'copy', s: '**Fonction d\'ordre supérieur** : elle prend une ou plusieurs fonctions en argument (ou en rend une). `map` en est une.' },
        { t: 'copy', s: '**Fonction pure** : **sans état** (elle ne dépend de rien d\'autre que ses arguments et ne modifie rien) et **déterministe** (mêmes arguments, même résultat). `Math.random` et `new Date()` ne le sont pas.' },
        { t: 'p', s: '`let add = (a, b) => a + b` : pas d\'ordre supérieur (ses arguments sont des nombres), mais pure.' },
        { t: 'p', s: 'Intérêt des fonctions pures : moins d\'effets de bord surprenants, tests faciles, résultats qu\'on peut mettre en cache.' },
        { t: 'h', s: 'slice et splice' },
        { t: 'p', s: '`slice(0, 3)` copie une partie du tableau : pure. `splice(0, 3)` **retire** les éléments : impure.' },
        { t: 'h', s: 'Callback asynchrone' },
        { t: 'code', s: J('fs.readFile("poi.vpf", "utf8", function (err, data) {', '  if (err) return console.log(err);', '  traiter(data);          // ici, data existe', '});', '// ici, le fichier n\'est pas encore lu') },
        { t: 'trap', s: 'Une fonction fléchée qui rend un objet : `p => ({ name: p })`, avec des parenthèses. Et dans `reduce` : la valeur initiale, et `return acc`.' },
        { t: 'link', href: '#code', s: 'S\'entraîner à l\'atelier code' },
      ],
      qcm: [
        { q: '`let add = (a, b) => a + b` est…', c: ['d\'ordre supérieur et pure', 'd\'ordre supérieur, non pure', 'pure, pas d\'ordre supérieur', 'ni l\'un ni l\'autre'], a: 2, why: 'Elle reçoit des nombres, pas des fonctions. Elle est déterministe et sans effet de bord.' },
        { q: 'Tu veux le nombre de produits par catégorie. Tu choisis…', c: ['map', 'filter', 'reduce', 'forEach'], a: 2, why: 'Un tableau en entrée, un seul objet en sortie : c\'est reduce.' },
        { q: 'Laquelle est impure ?', c: ['`x => x * 2`', '`tab => tab.slice(1)`', '`tab => tab.push(3)`', '`(a, b) => a.concat(b)`'], a: 2, why: '`push` modifie le tableau reçu : effet de bord.' },
        { q: 'Combien d\'éléments rend `[1, 2, 3].map(x => x > 2)` ?', c: ['1', '3', '0', '2'], a: 1, why: 'map garde toujours la taille : `[false, false, true]`. Pour garder le 3, il fallait filter.' },
        { q: 'Que rend `forEach` ?', c: ['le tableau', 'un nouveau tableau', 'undefined', 'le nombre d\'éléments'], a: 2, why: 'Écrire `const r = tab.forEach(…)` est une erreur classique.' },
        { q: 'Pourquoi une fonction pure est-elle facile à tester ?', c: ['Elle est toujours plus courte que les autres fonctions', 'Son résultat ne dépend que de ses arguments', 'Elle ne peut pas lever d\'erreur, quels que soient ses arguments', 'Jasmine sait la trouver et l\'appeler sans qu\'on la nomme'], a: 1, why: 'Pas d\'horloge à truquer, pas de fichier à créer, pas d\'ordre entre les tests.' },
      ],
    },
    {
      id: 'reutilisation', part: 'B', title: 'Normes, bibliothèques, frameworks', src: 'Cours 7-8',
      lead: 'On ne part jamais de zéro. Encore faut-il savoir ce qu\'on y gagne et ce qu\'on y risque.',
      blocks: [
        { t: 'h', s: 'Les normes, « une force silencieuse »' },
        { t: 'list', items: ['**ISO 3166** : codes de pays (FR, DE). Utilisée par les noms de domaine et l\'internationalisation.', '**IEEE 754** : nombres à virgule flottante. `0.1 + 0.2` ne vaut pas `0.3`, mais l\'erreur est la même partout : « déterminisme plutôt que perfection ».', '**RFC de l\'IETF** : les protocoles d\'Internet, écrits en ABNF.'] },
        { t: 'p', s: 'Elles permettent l\'interopérabilité, la réutilisation et une qualité connue à l\'avance.' },
        { t: 'h', s: 'Réutiliser' },
        { t: 'table', head: ['Bénéfices', 'Contraintes'], rows: [['Déjà prêt, donc plus productif', 'Chercher, comprendre, adapter'], ['Éprouvé dans plusieurs contextes, donc plus fiable', 'Créer une **dépendance**'], ['Coût initial mieux prévisible', 'Suivre les mises à jour'], ['L\'équipe se concentre sur son métier', 'Respecter la **licence**']] },
        { t: 'p', s: 'Syndrome « **not invented here** » : refuser ce qui vient d\'ailleurs et tout réécrire.' },
        { t: 'h', s: 'Bibliothèque ou framework' },
        { t: 'copy', s: 'Avec une **bibliothèque**, ton code appelle le sien. Avec un **framework**, c\'est lui qui appelle ton code : c\'est l\'**inversion de contrôle**.' },
        { t: 'list', items: ['Framework : il fournit des bibliothèques, des bonnes pratiques et une organisation de projet. Exemples : Symfony, Ruby on Rails, Jasmine, Caporal.js.', '**Convention over configuration** : des réglages par défaut qui conviennent au cas courant.', 'Avantage : un nouvel arrivant s\'y retrouve vite. Limite : une façon de travailler imposée, et une dépendance forte.'] },
      ],
      qcm: [
        { q: 'L\'inversion de contrôle, c\'est…', c: ['le client dirige le projet', 'le framework appelle ton code', 'ton code appelle la bibliothèque', 'un retour arrière dans git'], a: 1, why: 'Avec Jasmine, tu écris des `it()`, et c\'est Jasmine qui décide quand les exécuter.' },
        { q: 'Que garantit IEEE 754 ?', c: ['Des calculs exacts sur tous les nombres décimaux', 'La même approximation sur toutes les machines', 'Des nombres sans limite de taille ni de précision', 'Des calculs plus rapides que sur les entiers'], a: 1, why: 'Déterminisme plutôt que perfection.' },
        { q: '« Not invented here » désigne…', c: ['une licence qui interdit l\'usage hors de l\'entreprise', 'le refus de réutiliser ce qui vient d\'ailleurs', 'une erreur de npm quand un module reste introuvable', 'une norme américaine sur l\'origine des logiciels'], a: 1, why: 'On perd du temps à réécrire ce qui existe et qui a été testé par d\'autres.' },
        { q: 'Quel est le risque principal d\'une dépendance ?', c: ['Elle rend forcément le code plus difficile à lire', 'Tu dépends de sa maintenance et de sa licence', 'Elle ralentit chaque commande git du projet', 'Il n\'y en a pas, tant qu\'elle est gratuite et connue'], a: 1, why: 'Si elle est abandonnée ou change de licence, ton projet en subit les conséquences.' },
      ],
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
