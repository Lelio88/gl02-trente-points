/**
 * code-exos.js — Exercices JavaScript exécutés dans le navigateur (partie B du final).
 *
 * SRASA.data.code  : { id, title, src, level, brief, before, files, starter, solution, checks, hints, notes }
 *   before : code fourni, exécuté avant celui de l'élève ; checks : [{ label, expr, expect }]
 *   Les expressions ont accès à `module` et `require`. Elles vérifient aussi qu'on
 *   ne modifie pas les données de départ, critère implicite de « fonction pure ».
 * SRASA.data.lire  : { id, src, q, code, c, a, why } — « qu'affiche ce programme ? »
 *   (la réponse juste est rejouée par tests/data.test.js grâce au champ `prouve`).
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');

  const PETS = J('let pets = ["dog", "tiger", "goldfish", "rabbit", "anxious rabbit"];', 'let carnivorous = pets.slice(0, 2);', '// ["dog", "tiger"]');
  const DETAILED = J('let detailedPets = [', '  { name: "dog", type: "carnivorous" }, { name: "tiger", type: "carnivorous" },', '  { name: "goldfish", type: "vegetarian" }, { name: "rabbit", type: "vegetarian" },', '  { name: "anxious rabbit", type: "vegetarian" }', '];');
  const PRODUCTS = J('var products = [', '  { name: "Chocobons", price: 120, quantity: 12, id: "A1" },', '  { name: "Réglisse", price: 80, quantity: 0, id: "A2" },', '  { name: "Biscuit", price: 100, quantity: 0, id: "B1" }', '];');

  SR.data.code = [
    {
      id: 'detailed-pets', title: 'detailedPets', src: 'Final A23, B.2', level: 2, before: PETS,
      brief: ['À partir de `pets` et `carnivorous`, crée le tableau `detailedPets`. Chaque élément suit le modèle `{ name: "horse", type: "vegetarian" }`.', 'Le sujet conseille `map` et `includes`.'],
      starter: 'let detailedPets = ',
      solution: J('let detailedPets = pets.map(p => ({', '  name: p,', '  type: carnivorous.includes(p) ? "carnivorous" : "vegetarian"', '}));'),
      checks: [
        { label: 'Un objet par animal', expr: 'detailedPets.length', expect: 5 },
        { label: 'dog est carnivore', expr: 'detailedPets[0]', expect: { name: 'dog', type: 'carnivorous' } },
        { label: 'goldfish est végétarien', expr: 'detailedPets[2]', expect: { name: 'goldfish', type: 'vegetarian' } },
        { label: 'pets n\'est pas modifié', expr: 'pets', expect: ['dog', 'tiger', 'goldfish', 'rabbit', 'anxious rabbit'] },
      ],
      hints: ['`map` rend un nouveau tableau de même taille : un animal donne un objet.', 'Une fonction fléchée qui rend un objet a besoin de parenthèses : `p => ({ … })`. Sans elles, `{` ouvre un bloc et tu obtiens `undefined`.'],
      notes: ['Les parenthèses autour de l\'objet sont l\'erreur numéro un sur cette question.'],
    },
    {
      id: 'pets-stat', title: 'petsStat', src: 'Final A23, B.3', level: 2, before: DETAILED,
      brief: ['Écris une fonction `petsStat` qui compte les espèces par type et rend un objet comme `{ "carnivorous": 5, "vegetarian": 8 }`.', 'Le sujet conseille `reduce`.'],
      starter: J('let petsStat = (list) => ', ''),
      solution: J('let petsStat = (list) => list.reduce((acc, p) => {', '  acc[p.type] = acc[p.type] + 1;', '  return acc;', '}, { carnivorous: 0, vegetarian: 0 });'),
      checks: [
        { label: 'Sur les animaux du sujet', expr: 'petsStat(detailedPets)', expect: { carnivorous: 2, vegetarian: 3 } },
        { label: 'Liste vide : deux zéros', expr: 'petsStat([])', expect: { carnivorous: 0, vegetarian: 0 } },
        { label: 'Deux appels donnent le même résultat', expr: '(petsStat(detailedPets), petsStat(detailedPets))', expect: { carnivorous: 2, vegetarian: 3 } },
      ],
      hints: ['La valeur initiale de `reduce` est l\'objet à construire : `{ carnivorous: 0, vegetarian: 0 }`.', 'La fonction doit **rendre l\'accumulateur** à chaque tour.'],
      notes: ['Oublier `return acc` donne `undefined` au deuxième tour, donc une erreur.', 'Oublier la valeur initiale fait démarrer l\'accumulateur au premier animal.'],
    },
    {
      id: 'inventaire', title: 'Le module d\'inventaire', src: 'Final A17, B.3', level: 2, before: PRODUCTS,
      brief: ['Complète le module `productInventory.js` avec deux fonctions :', '`unavailableProducts()` rend les produits dont la quantité vaut 0.', '`averagePrice()` rend la moyenne des prix de tous les produits.'],
      starter: J('module.exports = {', '  getProduct: function (productId) {', '    return products.find(p => p.id === productId);', '  },', '', '};'),
      solution: J('module.exports = {', '  getProduct: function (productId) {', '    return products.find(p => p.id === productId);', '  },', '  unavailableProducts: function () {', '    return products.filter(p => p.quantity === 0);', '  },', '  averagePrice: function () {', '    if (products.length === 0) return 0;', '    return products.reduce((sum, p) => sum + p.price, 0) / products.length;', '  }', '};'),
      checks: [
        { label: 'getProduct fonctionne toujours', expr: 'module.exports.getProduct("A1").price', expect: 120 },
        { label: 'Deux produits indisponibles', expr: 'module.exports.unavailableProducts().map(p => p.id)', expect: ['A2', 'B1'] },
        { label: 'Prix moyen : 100', expr: 'module.exports.averagePrice()', expect: 100 },
        { label: 'products n\'est pas exporté', expr: 'module.exports.products === undefined', expect: true },
      ],
      hints: ['Une liste plus courte : `filter`. Une seule valeur : `reduce`.', 'Dans `reduce`, additionne `p.price`, pas `p`. Et n\'oublie pas la valeur initiale 0.'],
      notes: ['Sans la valeur initiale, `sum` vaut le premier **objet** et tu obtiens `"[object Object]80…"`.', 'Le cas du tableau vide (division par zéro, donc NaN) vaut une phrase sur la copie.'],
    },
    {
      id: 'moyenne-poi', title: 'Note moyenne d\'un lieu', src: 'TP8 et TP9', level: 1,
      brief: ['Écris `averageRatings(ratings)`. Les notes viennent d\'un fichier : ce sont des **chaînes** (`["3", "2", "4"]`).', 'Rends 0 pour une liste vide.'],
      starter: 'function averageRatings(ratings) {\n  \n}',
      solution: J('function averageRatings(ratings) {', '  if (ratings.length === 0) return 0;', '  return ratings.reduce((acc, r) => acc + parseInt(r, 10), 0) / ratings.length;', '}'),
      checks: [
        { label: 'Notes en chaînes', expr: 'averageRatings(["3", "2", "4"])', expect: 3 },
        { label: 'Notes en nombres', expr: 'averageRatings([1, 2])', expect: 1.5 },
        { label: 'Liste vide', expr: 'averageRatings([])', expect: 0 },
      ],
      hints: ['`0 + "3"` vaut `"03"` : convertis avec `parseInt` ou `Number`.'],
      notes: ['Les données lues dans un fichier sont toujours du texte. C\'est l\'« effet de bord » des parseurs du projet.'],
    },
    {
      id: 'mon-map', title: 'Réécris map et filter', src: 'Cours 7', level: 2,
      brief: ['Écris `monMap(tab, f)` et `monFilter(tab, test)` sans utiliser `map` ni `filter`. Elles rendent un **nouveau** tableau.'],
      starter: 'function monMap(tab, f) {\n  \n}\n\nfunction monFilter(tab, test) {\n  \n}',
      solution: J('function monMap(tab, f) {', '  const res = [];', '  for (const x of tab) res.push(f(x));', '  return res;', '}', '', 'function monFilter(tab, test) {', '  const res = [];', '  for (const x of tab) if (test(x)) res.push(x);', '  return res;', '}'),
      checks: [
        { label: 'monMap double les valeurs', expr: 'monMap([1, 5, 10], x => x * 2)', expect: [2, 10, 20] },
        { label: 'monFilter garde Beta', expr: 'monFilter(["Alpha", "Beta", "Gamma"], x => x.charAt(0) === "B")', expect: ['Beta'] },
        { label: 'Le tableau de départ est intact', expr: '(() => { const t = [1, 2]; monMap(t, x => x + 1); return t; })()', expect: [1, 2] },
      ],
      hints: ['`f` est un argument comme un autre : on l\'appelle avec `f(x)`.'],
      notes: ['`monMap` reçoit une fonction en argument : c\'est la définition d\'une fonction d\'ordre supérieur.'],
    },
    {
      id: 'pure', title: 'Rends-la pure', src: 'Cours 7', level: 2,
      brief: ['`ajouterNote` modifie le lieu reçu et dépend de la date du jour. Réécris-la pour qu\'elle soit **pure** : elle rend un nouveau lieu, et la date lui est donnée en argument.'],
      before: '',
      starter: J('function ajouterNote(poi, note) {', '  poi.ratings.push(note);', '  poi.lastUpdate = new Date().toDateString();', '  return poi;', '}'),
      solution: J('function ajouterNote(poi, note, date) {', '  return { ...poi, ratings: [...poi.ratings, note], lastUpdate: date };', '}'),
      checks: [
        { label: 'Le nouveau lieu a la note et la date', expr: 'ajouterNote({ name: "Le Sud", ratings: [3] }, 5, "12/01/2027")', expect: { name: 'Le Sud', ratings: [3, 5], lastUpdate: '12/01/2027' } },
        { label: 'Le lieu de départ est intact', expr: '(() => { const p = { name: "Le Sud", ratings: [3] }; ajouterNote(p, 5, "12/01/2027"); return p; })()', expect: { name: 'Le Sud', ratings: [3] } },
      ],
      hints: ['`[...tab, x]` crée un nouveau tableau. `{ ...obj, cle: valeur }` crée un nouvel objet.', 'Tout ce dont la fonction dépend doit passer par ses arguments.'],
      notes: ['C\'est aussi ce qui la rend facile à tester : dans le TP9, il fallait truquer l\'horloge de Jasmine pour tester la date.'],
    },
    {
      id: 'module', title: 'Un module qui n\'expose que l\'utile', src: 'Cours 7 et 11', level: 2,
      brief: ['Écris le module `compteur.js`. Il garde un nombre `total` **privé** et exporte deux fonctions : `ajouter(n)` et `valeur()`.', '`total` ne doit pas être accessible depuis l\'extérieur.'],
      starter: 'let total = 0;\n\n',
      solution: J('let total = 0;', '', 'module.exports = {', '  ajouter: (n) => { total = total + n; },', '  valeur: () => total', '};'),
      checks: [
        { label: 'ajouter puis lire', expr: '(module.exports.ajouter(3), module.exports.ajouter(4), module.exports.valeur())', expect: 7 },
        { label: 'total est privé', expr: 'module.exports.total === undefined', expect: true },
      ],
      hints: ['Seul ce qui est dans `module.exports` sort du fichier.'],
      notes: ['C\'est l\'encapsulation du cas « Armory » du cours, version Node.'],
    },
    {
      id: 'parametres', title: 'Trop de paramètres', src: 'Cours 11', level: 2,
      brief: ['`creerPoste(nom, serie, module, vip, etage)` se lit mal à l\'appel. Refactorise-la : elle reçoit **un objet**, avec des valeurs par défaut `serie: "A"`, `vip: false`, `etage: 0`.', 'Elle rend un objet avec les quatre champs `nom`, `serie`, `vip`, `etage`.'],
      starter: 'function creerPoste(o) {\n  \n}',
      solution: J('function creerPoste({ nom, serie = "A", vip = false, etage = 0 }) {', '  return { nom, serie, vip, etage };', '}'),
      checks: [
        { label: 'Valeurs par défaut', expr: 'creerPoste({ nom: "P1" })', expect: { nom: 'P1', serie: 'A', vip: false, etage: 0 } },
        { label: 'Ordre libre', expr: 'creerPoste({ etage: 3, nom: "P2", serie: "B" })', expect: { nom: 'P2', serie: 'B', vip: false, etage: 3 } },
        { label: 'vip: true est respecté', expr: 'creerPoste({ nom: "P3", vip: true }).vip', expect: true },
      ],
      hints: ['Le cours utilise `o.b || 3`. La déstructuration `{ b = 3 }` fait mieux.'],
      notes: ['Piège du cours : `o.actif || true` rend toujours `true`, même si on passe `false`. Même problème avec 0 et la chaîne vide.'],
    },
    {
      id: 'groupes', title: 'Grouper les ventes', src: 'Entraînement', level: 3,
      before: J('const ventes = [', '  { rayon: "thé", montant: 3.5 }, { rayon: "café", montant: 2 },', '  { rayon: "thé", montant: 4 }, { rayon: "café", montant: 1 }', '];'),
      brief: ['Écris `totalParRayon(liste)` qui rend un objet : un champ par rayon, avec la somme des montants. Les rayons ne sont pas connus à l\'avance.'],
      starter: 'const totalParRayon = (liste) => ',
      solution: J('const totalParRayon = (liste) => liste.reduce((acc, v) => ({', '  ...acc,', '  [v.rayon]: (acc[v.rayon] || 0) + v.montant', '}), {});'),
      checks: [
        { label: 'Sur l\'exemple', expr: 'totalParRayon(ventes)', expect: { 'thé': 7.5, 'café': 3 } },
        { label: 'Liste vide', expr: 'totalParRayon([])', expect: {} },
      ],
      hints: ['Au premier passage, `acc[v.rayon]` vaut `undefined` : pars de 0 avec `|| 0`.'],
      notes: ['Même forme que petsStat, mais sans connaître les clés d\'avance.'],
    },
    {
      id: 'equipage', title: 'Rapport d\'équipage', src: 'Sujet blanc 1', level: 2,
      before: J('const equipage = [', '  { nom: "Ada", role: "pilote", heures: 1200 }, { nom: "Lin", role: "médecin", heures: 300 },', '  { nom: "Zoé", role: "pilote", heures: 800 }, { nom: "Sam", role: "ingénieur", heures: 450 }', '];'),
      brief: ['Écris deux fonctions :', '`nomsDesPilotes(liste)` rend le tableau des noms des pilotes.', '`heuresParRole(liste)` rend un objet : un champ par rôle, avec le total des heures.'],
      starter: 'const nomsDesPilotes = (liste) => \n\nconst heuresParRole = (liste) => ',
      solution: J('const nomsDesPilotes = (liste) => liste.filter(m => m.role === "pilote").map(m => m.nom);', '', 'const heuresParRole = (liste) => liste.reduce((acc, m) => {', '  acc[m.role] = (acc[m.role] || 0) + m.heures;', '  return acc;', '}, {});'),
      checks: [
        { label: 'Les pilotes', expr: 'nomsDesPilotes(equipage)', expect: ['Ada', 'Zoé'] },
        { label: 'Les heures', expr: 'heuresParRole(equipage)', expect: { pilote: 2000, 'médecin': 300, 'ingénieur': 450 } },
        { label: 'L\'équipage est intact', expr: 'equipage.length', expect: 4 },
      ],
      hints: ['`filter` puis `map` s\'enchaînent.'],
      notes: ['Filtrer d\'abord, transformer ensuite : après `map(m => m.nom)`, le rôle est perdu.'],
    },
    {
      id: 'tickets', title: 'Lire un ticket', src: 'Sujet blanc 2', level: 3,
      brief: ['Écris `lireArticles(texte)`. Elle transforme `"2xCafé@1.20; 1xThé@3.50"` en tableau d\'objets `{ quantite: 2, nom: "Café", prix: 1.2 }`, avec de vrais nombres.', 'Écris ensuite `total(articles)`, la somme des quantités multipliées par les prix.'],
      starter: 'function lireArticles(texte) {\n  \n}\n\nfunction total(articles) {\n  \n}',
      solution: J('function lireArticles(texte) {', '  return texte.split("; ").map(morceau => {', '    const [, quantite, nom, prix] = morceau.match(/^(\\d+)x(.+)@(\\d+\\.\\d{2})$/);', '    return { quantite: Number(quantite), nom, prix: Number(prix) };', '  });', '}', '', 'function total(articles) {', '  return articles.reduce((somme, a) => somme + a.quantite * a.prix, 0);', '}'),
      checks: [
        { label: 'Deux articles lus', expr: 'lireArticles("2xCafé@1.20; 1xThé@3.50")', expect: [{ quantite: 2, nom: 'Café', prix: 1.2 }, { quantite: 1, nom: 'Thé', prix: 3.5 }] },
        { label: 'Total à 5,90', expr: 'Math.round(total(lireArticles("2xCafé@1.20; 1xThé@3.50")) * 100)', expect: 590 },
        { label: 'Total d\'une liste vide', expr: 'total([])', expect: 0 },
      ],
      hints: ['Découpe d\'abord sur `"; "`, puis traite chaque morceau avec `map`.', 'Tu peux aussi enchaîner `split("x")` et `split("@")`, tant que le nom ne contient pas de x.'],
      notes: ['La vérification arrondit au centime : `0.1 + 0.2` vaut `0.30000000000000004` (IEEE 754).'],
    },
  ];

  SR.data.lire = [
    {
      id: 'l-radio', src: 'Final A23, B.1', q: 'Le programme Y fait `require("./radio.js")`. À quoi a-t-il accès ?',
      code: J('let Radio = {', '  check: function () {', '    console.log("Radio Ready !");', '    return true;', '  }', '}', 'let currentTime = new Date();', 'module.exports = currentTime;'),
      c: ['"Radio Ready !"', 'currentTime', 'Une référence sur l\'objet Radio', 'Radio et currentTime'], a: 1,
      why: '`require` rend exactement ce que le fichier a mis dans `module.exports`, donc ici `currentTime`. `Radio` reste privé au module et `check()` n\'est jamais appelée, donc rien ne s\'affiche.',
      prouve: 'module.exports === currentTime',
    },
    {
      id: 'l-tokenize', src: 'Final A17, B.1', q: 'Qu\'affiche ce programme ?',
      code: J('var data = "note: 5\\nnote: 3\\nnote: 1";', 'function tokenize(input) {', '  var separator = /(\\n|: )/;', '  input = input.split(separator);', '  input = input.filter(val => !val.match(separator));', '  return input;', '}', 'console.log(tokenize(data));'),
      c: ['"note5note3note1"', '"note: 5\\nnote: 3\\nnote: 1"', 'Rien', "[ 'note', '5', 'note', '3', 'note', '1' ]"], a: 3,
      why: 'Les parenthèses **capturantes** de la regex font garder les séparateurs par `split`. Le `filter` les retire ensuite. Il reste un tableau de six chaînes.',
      prouve: 'JSON.stringify(tokenize(data)) === JSON.stringify(["note","5","note","3","note","1"])',
    },
    {
      id: 'l-choco', src: 'Final A17, B.2', q: 'Dans `program.js`, `var inventory = require("./productInventory.js")`. Comment obtenir le prix des Chocobons ?',
      code: J('var products = [{ name: "Chocobons", price: 120, quantity: 12, id: "A1" }];', 'module.exports = {', '  getProduct: function (productId) {', '    var product = products.find(p => p.id === productId);', '    return product;', '  },', '};'),
      c: ['var p = products[0].price', 'var p = inventory.getProduct("A1").price', 'var p = inventory.products[0].price', 'Aucune, il y a une erreur de syntaxe'], a: 1,
      why: 'Seule `getProduct` est exportée. `products` est une variable du module, invisible dehors. La virgule finale dans l\'objet est permise en JavaScript.',
      prouve: 'module.exports.getProduct("A1").price === 120 && module.exports.products === undefined',
    },
    {
      id: 'l-fleche', src: 'Entraînement', q: 'Que vaut `r` ?', code: 'const r = [1, 2].map(x => { valeur: x });',
      c: ['[{ valeur: 1 }, { valeur: 2 }]', '[undefined, undefined]', '[1, 2]', 'Erreur de syntaxe'], a: 1,
      why: 'Sans parenthèses, `{` ouvre un **bloc**, pas un objet, et `valeur:` est lu comme une étiquette. Rien n\'est rendu. Il fallait écrire `x => ({ valeur: x })`.',
      prouve: 'r.length === 2 && r[0] === undefined && r[1] === undefined',
    },
    {
      id: 'l-reduce', src: 'Cours 7', q: 'Que vaut `r` ?', code: 'const r = [[0, 1], [2, 3], [4, 5]].reduce((a, b) => a.concat(b), []);',
      c: ['[0, 1, 2, 3, 4, 5]', '15', '[[0, 1], [2, 3], [4, 5]]', '[]'], a: 0,
      why: 'L\'accumulateur part de `[]` et colle chaque sous-tableau à la suite. Le résultat de `reduce` peut être un tableau, un objet ou une valeur simple.',
      prouve: 'JSON.stringify(r) === "[0,1,2,3,4,5]"',
    },
    {
      id: 'l-splice', src: 'Cours 7', q: 'Que vaut `r` ?', code: J('const xs = [1, 2, 3, 4, 5];', 'xs.splice(0, 3);', 'const r = xs.splice(0, 3);'),
      c: ['[1, 2, 3]', '[4, 5]', '[]', '[1, 2, 3, 4, 5]'], a: 1,
      why: '`splice` retire les éléments du tableau : elle est **impure**, deux appels identiques donnent deux résultats. `slice(0, 3)` aurait rendu `[1, 2, 3]` à chaque fois.',
      prouve: 'JSON.stringify(r) === "[4,5]"',
    },
    {
      id: 'l-float', src: 'Cours 7', q: 'Que vaut `r` ?', code: 'const r = (0.1 + 0.2 === 0.3);',
      c: ['true', 'false', 'undefined', 'NaN'], a: 1,
      why: 'IEEE 754 stocke des valeurs approchées : `0.1 + 0.2` vaut `0.30000000000000004`. La norme garantit la **même** erreur partout. En test, utilise `toBeCloseTo`.',
      prouve: 'r === false',
    },
    {
      id: 'l-async', src: 'Cours 7', q: 'Dans quel ordre s\'affichent les lettres ?', code: J('fs.readFile("poi.vpf", "utf8", function (err, data) {', '  console.log("A");', '});', 'console.log("B");'),
      c: ['A puis B', 'B puis A', 'A seulement', 'L\'ordre change à chaque fois'], a: 1,
      why: '`readFile` est asynchrone : elle rend la main tout de suite. La fonction de rappel s\'exécute quand le fichier est lu, donc après B. C\'est pourquoi `data` n\'existe pas hors du callback.',
    },
    {
      id: 'l-ou', src: 'Cours 11', q: 'Que vaut `r` ?', code: J('const f = (o) => o.quantite || 3;', 'const r = f({ quantite: 0 });'),
      c: ['0', '3', 'undefined', 'true'], a: 1,
      why: '`a || b` rend la première valeur « vraie ». Or 0 est considéré comme faux : la valeur par défaut écrase un 0 légitime.',
      prouve: 'r === 3',
    },
    {
      id: 'l-et', src: 'Cours 11', q: 'Que vaut `r` ?', code: J('const ouvert = false;', 'const chevalier = true;', 'const r = ouvert && chevalier && "Claymore";'),
      c: ['"Claymore"', 'true', 'false', 'undefined'], a: 2,
      why: '`a && b && c` s\'arrête à la première valeur fausse et la rend. Ici `ouvert` vaut false : la suite n\'est même pas évaluée.',
      prouve: 'r === false',
    },
    {
      id: 'l-objets', src: 'Cours 9', q: 'Que vaut `r` ?', code: 'const r = ([107.7, 103.7] === [107.7, 103.7]);',
      c: ['true', 'false', 'Erreur', 'undefined'], a: 1,
      why: '`===` compare les **références** : deux tableaux différents en mémoire ne sont jamais égaux. C\'est pour cela que Jasmine a `toEqual` (égalité en profondeur) en plus de `toBe`.',
      prouve: 'r === false',
    },
    {
      id: 'l-parse', src: 'TP8', q: 'Que vaut `r` ?', code: 'const r = ["3", "2"].reduce((acc, n) => acc + n, 0);',
      c: ['5', '"032"', 'NaN', '"32"'], a: 1,
      why: 'Les notes sont des chaînes : `0 + "3"` colle les textes et donne `"03"`, puis `"032"`. Il faut `parseInt(n, 10)`.',
      prouve: 'r === "032"',
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
