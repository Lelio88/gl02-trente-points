/**
 * spec-exos.js — Exercices de tests unitaires Jasmine (partie C du final).
 *
 * { id, title, src, level, brief, module, good, mutants, starter, solution, hints, notes }
 *   good    : version juste du module testé
 *   mutants : versions sabotées, par remplacement de texte dans `good`
 * L'élève réussit si ses tests passent sur `good` et échouent sur chaque mutant.
 * tests/data.test.js vérifie que chaque remplacement change vraiment la source et
 * que le corrigé repère tous les mutants.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');

  SR.data.spec = [
    {
      id: 'poi', title: 'Un lieu et ses notes', src: 'TP9', level: 1, module: 'POI.js',
      brief: ['Le module `POI.js` exporte un constructeur `POI(nom, lat, lng, notes)`, avec `addRating(note)` et `averageRatings()`. Le champ `ratings` contient les notes.', 'Écris deux cas de test : l\'ajout d\'une note, et le calcul de la moyenne.'],
      good: J('var POI = function (nm, lt, lg, r) {', '  this.name = nm; this.lat = lt; this.lng = lg;', '  this.ratings = [].concat(r);', '};', 'POI.prototype.averageRatings = function () {', '  return this.ratings.reduce((acc, elt) => acc + parseInt(elt), 0) / this.ratings.length;', '};', 'POI.prototype.addRating = function (rating) { this.ratings.push(rating); };', 'module.exports = POI;'),
      mutants: [
        { label: 'la note est ajoutée au début', change: [['this.ratings.push(rating)', 'this.ratings.unshift(rating)']] },
        { label: 'addRating ne fait rien', change: [['this.ratings.push(rating);', '']] },
        { label: 'la moyenne oublie de diviser', change: [[' / this.ratings.length', '']] },
      ],
      starter: J('describe("Un POI", function () {', '  beforeEach(function () {', '    const POI = require("../POI");', '    this.p = new POI("Café d\'Albert", 48.85, 2.39, [1, 3, 2]);', '  });', '', '  it("ajoute une note", function () {', '    ', '  });', '', '  it("calcule la moyenne", function () {', '    ', '  });', '});'),
      solution: J('describe("Un POI", function () {', '  beforeEach(function () {', '    const POI = require("../POI");', '    this.p = new POI("Café d\'Albert", 48.85, 2.39, [1, 3, 2]);', '  });', '', '  it("ajoute une note", function () {', '    this.p.addRating(5);', '    expect(this.p.ratings).toEqual([1, 3, 2, 5]);', '  });', '', '  it("calcule la moyenne", function () {', '    expect(this.p.averageRatings()).toBe(2);', '  });', '});'),
      hints: ['Un tableau se compare avec `toEqual`, un nombre avec `toBe`.', '`beforeEach` recrée le lieu avant chaque test : les tests restent indépendants.'],
      notes: ['Avec `beforeAll`, la note ajoutée dans le premier test fausserait la moyenne du second. Et Jasmine lance les tests dans un ordre aléatoire par défaut.'],
    },
    {
      id: 'metro', title: 'Les annonces du métro', src: 'Final A23, C.1', level: 2, module: 'SRASAMetroController.js',
      brief: [
        'Le contrôleur donne le message à annoncer selon la distance parcourue, fixée par `setMeter(n)`. La méthode `announceInfo()` rend le message.',
        'A : 0 à 980 m « Arriving at station A », 981 à 1050 m « Station A ». B : 1051 à 1300, puis 1301 à 1450. C : 1451 à 1700, puis 1701 à 1850. Terminus : 1851 à 2200 m « Arriving at Terminus », au-delà le **tableau** `["Terminus", "Passengers leave"]`.',
        'Le test de la station A est donné. Complète B, C et le terminus. Le sujet contient deux coquilles, corrigées ici : `this.announceInfo()` au lieu de `this.metro.announceInfo()`, et une parenthèse de trop.',
      ],
      good: J('const STEPS = [', '  [980, "Arriving at station A"], [1050, "Station A"],', '  [1300, "Arriving at station B"], [1450, "Station B"],', '  [1700, "Arriving at station C"], [1850, "Station C"],', '  [2200, "Arriving at Terminus"]', '];', 'module.exports = {', '  build: function (id) {', '    let meter = 0;', '    return {', '      setMeter: function (n) { meter = n; },', '      announceInfo: function () {', '        const step = STEPS.find(s => meter <= s[0]);', '        return step ? step[1] : ["Terminus", "Passengers leave"];', '      }', '    };', '  }', '};'),
      mutants: [
        { label: 'la station B annonce A', change: [['"Station B"', '"Station A"']] },
        { label: 'l\'arrivée en C n\'est pas annoncée', change: [['[1700, "Arriving at station C"], ', '']] },
        { label: 'le terminus rend une chaîne', change: [['["Terminus", "Passengers leave"]', '"Terminus"']] },
        { label: '« Passengers leave » est oublié', change: [['["Terminus", "Passengers leave"]', '["Terminus"]']] },
      ],
      starter: J('const MetroController = require("SRASAMetroController");', '', 'describe("Checking the metro announcement system", function () {', '  beforeAll(function () {', '    this.metro = MetroController.build("XJR88_pckp");', '  });', '', '  it("is telling station A info", function () {', '    this.metro.setMeter(800);', '    expect(this.metro.announceInfo()).toBe("Arriving at station A");', '    this.metro.setMeter(1000);', '    expect(this.metro.announceInfo()).toBe("Station A");', '  });', '', '  xit("is telling station B info", function () {', '    // à compléter', '  });', '});'),
      solution: J('const MetroController = require("SRASAMetroController");', '', 'describe("Checking the metro announcement system", function () {', '  beforeAll(function () {', '    this.metro = MetroController.build("XJR88_pckp");', '  });', '', '  it("is telling station A info", function () {', '    this.metro.setMeter(800);', '    expect(this.metro.announceInfo()).toBe("Arriving at station A");', '    this.metro.setMeter(1000);', '    expect(this.metro.announceInfo()).toBe("Station A");', '  });', '', '  it("is telling station B info", function () {', '    this.metro.setMeter(1200);', '    expect(this.metro.announceInfo()).toBe("Arriving at station B");', '    this.metro.setMeter(1400);', '    expect(this.metro.announceInfo()).toBe("Station B");', '  });', '', '  it("is telling station C info", function () {', '    this.metro.setMeter(1600);', '    expect(this.metro.announceInfo()).toBe("Arriving at station C");', '    this.metro.setMeter(1800);', '    expect(this.metro.announceInfo()).toBe("Station C");', '  });', '', '  it("is telling terminus info", function () {', '    this.metro.setMeter(2000);', '    expect(this.metro.announceInfo()).toBe("Arriving at Terminus");', '    this.metro.setMeter(2300);', '    expect(this.metro.announceInfo()).toEqual(["Terminus", "Passengers leave"]);', '  });', '});'),
      hints: ['Remplace `xit` par `it` : `xit` met le test en attente, il ne s\'exécute pas.', 'Le terminus rend un tableau : `toBe` échouerait toujours, il faut `toEqual`.'],
      notes: ['Le piège du sujet est écrit en toutes lettres : « Au terminus le message retourné est un Array ». Donc `toEqual`.', 'Pour aller plus loin, teste les bornes : 1050 et 1051, 2200 et 2201.'],
    },
    {
      id: 'vending', title: 'Le distributeur', src: 'Final A17, C.1', level: 3, module: 'VendingMachine.js',
      brief: [
        '`getBalance()` rend l\'argent dans la machine, en centimes. `insertCoin(coin)` rend true ou false. `vendProduct(ref)` rend le nom du produit, ou une chaîne disant combien il manque. `releaseChange()` rend les pièces, par exemple `{ "1Euro": 1, "50cents": 1 }`, et remet la machine à zéro.',
        'Pièces : 2Euro, 1Euro, 50cents, 20cents, 10cents. Le produit A1 (Chocobons) coûte 120.',
        'Écris trois cas : **a)** achat avec le juste compte ; **b)** argent insuffisant, et l\'argent reste ; **c)** pièces insérées puis rendues sans achat.',
        'Le sujet A17 utilise NodeUnit. Ici, écris-les avec Jasmine, l\'outil du cours actuel.',
      ],
      good: J('const COINS = { "2Euro": 200, "1Euro": 100, "50cents": 50, "20cents": 20, "10cents": 10 };', 'module.exports = function VendingMachine(products, start) {', '  let balance = start;', '  this.getBalance = () => balance;', '  this.insertCoin = (coin) => {', '    if (!(coin in COINS)) return false;', '    balance += COINS[coin];', '    return true;', '  };', '  this.vendProduct = (ref) => {', '    const p = products.find(x => x.id === ref);', '    if (balance < p.price) return "Il manque " + (p.price - balance) + " cents";', '    balance -= p.price;', '    return p.name;', '  };', '  this.releaseChange = () => {', '    const change = {};', '    Object.keys(COINS).forEach(c => {', '      const n = Math.floor(balance / COINS[c]);', '      if (n > 0) { change[c] = n; balance -= n * COINS[c]; }', '    });', '    return change;', '  };', '};'),
      mutants: [
        { label: 'l\'achat ne débite pas', change: [['    balance -= p.price;\n', '']] },
        { label: 'le produit part même sans assez d\'argent', change: [['if (balance < p.price)', 'if (false)']] },
        { label: 'un échec vide la machine', change: [['if (balance < p.price) return "Il manque " + (p.price - balance) + " cents";', 'if (balance < p.price) { const m = p.price - balance; balance = 0; return "Il manque " + m + " cents"; }']] },
        { label: 'le change est faux', change: [['if (n > 0) { change[c] = n;', 'if (n > 0) { change[c] = n + 1;']] },
      ],
      starter: J('const VendingMachine = require("../VendingMachine.js");', '', 'describe("Vending Machine Test suite", function () {', '  beforeEach(function () {', '    this.vm = new VendingMachine([{ name: "Chocobons", price: 120, quantity: 12, id: "A1" }], 0);', '  });', '', '  it("starts empty and refuses unknown coins", function () {', '    expect(this.vm.getBalance()).toBe(0);', '    expect(this.vm.insertCoin("1Dolar")).toBe(false);', '  });', '', '});'),
      solution: J('const VendingMachine = require("../VendingMachine.js");', '', 'describe("Vending Machine Test suite", function () {', '  beforeEach(function () {', '    this.vm = new VendingMachine([{ name: "Chocobons", price: 120, quantity: 12, id: "A1" }], 0);', '  });', '', '  it("starts empty and refuses unknown coins", function () {', '    expect(this.vm.getBalance()).toBe(0);', '    expect(this.vm.insertCoin("1Dolar")).toBe(false);', '  });', '', '  it("sells a product with the exact amount", function () {', '    this.vm.insertCoin("1Euro");', '    this.vm.insertCoin("20cents");', '    expect(this.vm.vendProduct("A1")).toBe("Chocobons");', '    expect(this.vm.getBalance()).toBe(0);', '  });', '', '  it("refuses the sale when money is missing", function () {', '    this.vm.insertCoin("1Euro");', '    expect(this.vm.vendProduct("A1")).not.toBe("Chocobons");', '    expect(this.vm.getBalance()).toBe(100);', '  });', '', '  it("gives the change back without any purchase", function () {', '    this.vm.insertCoin("1Euro");', '    this.vm.insertCoin("50cents");', '    expect(this.vm.releaseChange()).toEqual({ "1Euro": 1, "50cents": 1 });', '    expect(this.vm.getBalance()).toBe(0);', '  });', '});'),
      hints: ['Après chaque action, vérifie **deux** choses : la valeur rendue et la balance.', 'Le sujet ne donne pas le texte exact du message d\'échec : teste ce qui est sûr (ce n\'est pas « Chocobons », il contient 20, l\'argent est toujours là).', '`releaseChange` rend un objet : `toEqual`.'],
      notes: ['En NodeUnit : `"nom": function (test) { test.strictEqual(a, b, "message"); test.done(); }`. Les mêmes idées, une autre syntaxe.', 'Le sujet A17 a des coquilles (`vm` au lieu de `this.vm`, `done()` au lieu de `assert.done()`). Écris la version correcte.'],
    },
    {
      id: 'tokenizer', title: 'Le tokenizer', src: 'TP9', level: 2, module: 'tokenize.js',
      brief: ['`tokenize(texte)` découpe un texte sur les retours à la ligne et sur `: `, et rend un tableau de chaînes sans les séparateurs.', 'Teste un cas normal et le cas d\'une seule ligne sans `: `.'],
      good: J('module.exports = function tokenize(input) {', '  const separator = /(\\n|: )/;', '  return input.split(separator).filter(v => !v.match(separator));', '};'),
      mutants: [
        { label: 'les séparateurs restent', change: [['.filter(v => !v.match(separator))', '']] },
        { label: 'les retours à la ligne ne coupent plus', change: [['/(\\n|: )/', '/(: )/']] },
        { label: 'le résultat est une chaîne', change: [['.filter(v => !v.match(separator))', '.filter(v => !v.match(separator)).join(",")']] },
      ],
      starter: J('const tokenize = require("../tokenize");', '', 'describe("tokenize", function () {', '', '});'),
      solution: J('const tokenize = require("../tokenize");', '', 'describe("tokenize", function () {', '  it("coupe sur les lignes et les deux-points", function () {', '    expect(tokenize("note: 5\\nnote: 3")).toEqual(["note", "5", "note", "3"]);', '  });', '', '  it("laisse un mot seul dans un tableau", function () {', '    expect(tokenize("START_POI")).toEqual(["START_POI"]);', '  });', '});'),
      hints: ['Un seul `toEqual` sur le tableau complet attrape presque toutes les erreurs.'],
      notes: ['Une fonction pure se teste en une ligne : une entrée, une sortie attendue.'],
    },
    {
      id: 'bornes', title: 'Les valeurs limites', src: 'Cours 9', level: 2, module: 'mention.js',
      brief: ['`mention(note)` rend « Ajourné » sous 10, « Passable » de 10 à moins de 12, « Assez bien » de 12 à moins de 14, « Bien » de 14 à moins de 16, « Très bien » à partir de 16. Hors de [0 ; 20], elle lève une erreur.', 'Les versions sabotées se trompent d\'un cran **aux bornes**. Tes tests doivent les attraper.'],
      good: J('module.exports = function mention(note) {', '  if (note < 0 || note > 20) throw new Error("Note invalide");', '  if (note >= 16) return "Très bien";', '  if (note >= 14) return "Bien";', '  if (note >= 12) return "Assez bien";', '  if (note >= 10) return "Passable";', '  return "Ajourné";', '};'),
      mutants: [
        { label: '10 tout juste est ajourné', change: [['note >= 10', 'note > 10']] },
        { label: '16 tout juste n\'est pas « Très bien »', change: [['note >= 16', 'note > 16']] },
        { label: '20 est refusé', change: [['note > 20', 'note >= 20']] },
        { label: '-1 est accepté', change: [['note < 0 || ', '']] },
      ],
      starter: J('const mention = require("../mention");', '', 'describe("mention", function () {', '  it("est ajourné à 5", function () {', '    expect(mention(5)).toBe("Ajourné");', '  });', '', '});'),
      solution: J('const mention = require("../mention");', '', 'describe("mention", function () {', '  it("place bien chaque borne", function () {', '    expect(mention(9.99)).toBe("Ajourné");', '    expect(mention(10)).toBe("Passable");', '    expect(mention(12)).toBe("Assez bien");', '    expect(mention(14)).toBe("Bien");', '    expect(mention(16)).toBe("Très bien");', '  });', '', '  it("accepte 0 et 20", function () {', '    expect(mention(0)).toBe("Ajourné");', '    expect(mention(20)).toBe("Très bien");', '  });', '', '  it("refuse une note hors limites", function () {', '    expect(() => mention(-1)).toThrow();', '    expect(() => mention(21)).toThrow();', '  });', '});'),
      hints: ['Teste la borne elle-même : 10, 16, 20.', 'Pour une erreur, passe une **fonction** : `expect(() => mention(-1)).toThrow()`. Sinon l\'erreur éclate avant `expect`.'],
      notes: ['Les bugs se cachent aux bornes. Un test au milieu de chaque intervalle ne les voit pas.'],
    },
    {
      id: 'sas', title: 'Le sas de la station', src: 'Sujet blanc 1', level: 2, module: 'Airlock.js',
      brief: ['`Airlock.build()` crée un sas fermé, à 100 kPa. `setPressure(p)` fixe la pression. `open()` rend true et ouvre la porte si la pression est **au plus** de 5 kPa ; sinon elle rend `{ error: "PRESSURE", value: p }` et la porte reste fermée. `isOpen()` dit si la porte est ouverte.', 'Écris les tests : état de départ, ouverture autorisée (y compris à 5 pile), ouverture refusée.'],
      good: J('module.exports = {', '  build: function () {', '    let pressure = 100;', '    let opened = false;', '    return {', '      setPressure: (p) => { pressure = p; },', '      isOpen: () => opened,', '      open: () => {', '        if (pressure > 5) return { error: "PRESSURE", value: pressure };', '        opened = true;', '        return true;', '      }', '    };', '  }', '};'),
      mutants: [
        { label: 'le sas est ouvert au départ', change: [['let opened = false', 'let opened = true']] },
        { label: '5 kPa pile est refusé', change: [['pressure > 5', 'pressure >= 5']] },
        { label: 'le refus ne donne pas la pression', change: [[', value: pressure', '']] },
        { label: 'la porte s\'ouvre malgré le refus', change: [['if (pressure > 5) return', 'if (pressure > 5) opened = true;\n        if (pressure > 5) return']] },
      ],
      starter: J('const Airlock = require("../Airlock");', '', 'describe("Airlock", function () {', '  beforeEach(function () {', '    this.sas = Airlock.build();', '  });', '', '});'),
      solution: J('const Airlock = require("../Airlock");', '', 'describe("Airlock", function () {', '  beforeEach(function () {', '    this.sas = Airlock.build();', '  });', '', '  it("est fermé au départ", function () {', '    expect(this.sas.isOpen()).toBe(false);', '  });', '', '  it("s\'ouvre à 5 kPa", function () {', '    this.sas.setPressure(5);', '    expect(this.sas.open()).toBe(true);', '    expect(this.sas.isOpen()).toBe(true);', '  });', '', '  it("refuse de s\'ouvrir sous pression", function () {', '    this.sas.setPressure(80);', '    expect(this.sas.open()).toEqual({ error: "PRESSURE", value: 80 });', '    expect(this.sas.isOpen()).toBe(false);', '  });', '});'),
      hints: ['Le refus rend un objet : `toEqual`.', 'Après un refus, vérifie aussi que la porte est restée fermée.'],
      notes: ['`beforeEach` et non `beforeAll` : un sas ouvert par un test resterait ouvert pour le suivant.'],
    },
    {
      id: 'remise', title: 'Les remises en caisse', src: 'Sujet blanc 2', level: 2, module: 'Discount.js',
      brief: ['`apply(total, code)` rend le montant à payer. `MOINS10` retire 10 %. `CINQ` retire 5 €, sans jamais descendre sous 0. Un code inconnu lève l\'erreur « Code inconnu ». Sans code, le total ne change pas.', 'Écris un cas de test par règle.'],
      good: J('module.exports = {', '  apply: function (total, code) {', '    if (code === undefined) return total;', '    if (code === "MOINS10") return total * 0.9;', '    if (code === "CINQ") return Math.max(0, total - 5);', '    throw new Error("Code inconnu");', '  }', '};'),
      mutants: [
        { label: 'le total peut devenir négatif', change: [['Math.max(0, total - 5)', 'total - 5']] },
        { label: 'MOINS10 retire 10 €', change: [['total * 0.9', 'total - 10']] },
        { label: 'un code inconnu est ignoré', change: [['throw new Error("Code inconnu");', 'return total;']] },
        { label: 'sans code, erreur', change: [['if (code === undefined) return total;\n', '']] },
      ],
      starter: J('const Discount = require("../Discount");', '', 'describe("Discount.apply", function () {', '', '});'),
      solution: J('const Discount = require("../Discount");', '', 'describe("Discount.apply", function () {', '  it("ne change rien sans code", function () {', '    expect(Discount.apply(20)).toBe(20);', '  });', '', '  it("retire 10 % avec MOINS10", function () {', '    expect(Discount.apply(20, "MOINS10")).toBeCloseTo(18, 2);', '  });', '', '  it("retire 5 euros avec CINQ, sans passer sous 0", function () {', '    expect(Discount.apply(20, "CINQ")).toBe(15);', '    expect(Discount.apply(3, "CINQ")).toBe(0);', '  });', '', '  it("refuse un code inconnu", function () {', '    expect(() => Discount.apply(20, "NOEL")).toThrowError("Code inconnu");', '  });', '});'),
      hints: ['Des prix calculés sont des flottants : `toBeCloseTo`.', 'Choisis tes valeurs : avec 100 €, retirer 10 % ou 10 € donne le même résultat, et ton test ne voit rien.'],
      notes: ['Un bon jeu de test distingue la règle juste de la règle fausse. C\'est tout l\'intérêt des versions sabotées.'],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
