/**
 * defis.js — Les défis de la campagne GL02, deux par chapitre du cours.
 *
 * Formes et champs : voir js/engines/defis.js. Tout vient des chapitres du site : un défi reprend une
 * notion du dossier, il n'en ajoute pas. Une étape d'un `ordre` ne doit avoir qu'une place possible.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const ordre = (q, e, why) => ({ f: 'ordre', q, e, why });
  const piles = (q, p, c, why) => ({ f: 'piles', q, p, c, why });
  const ligne = (q, l, faux, bon, why, mono = true) => ({ f: 'ligne', q, l, faux, bon, why, mono });

  SR.defisDuCours = {
    processus: [
      piles('Quel modèle de cycle de vie ?', ['Cascade', 'Cycle en V', 'Agile'], [['Royce, 1970', 0], ['Les étapes en ligne, un livrable à chaque étape', 0], ['Chaque étape de conception a son niveau de test', 1], ['Petites livraisons, client impliqué', 2], ['Répondre au changement plutôt que suivre un plan', 2]],
        "La cascade et le V misent sur le plan, l'agile sur l'adaptation. Aucun n'est bon partout."),
      piles('Complexité essentielle ou accidentelle ? (Brooks)', ['Essentielle : le problème', 'Accidentelle : nos outils'], [['Les règles de sécurité d\'un téléphérique', 0], ['Trente passagers à répartir selon le poids', 0], ['Un outil de compilation capricieux', 1], ['Un framework mal choisi', 1], ['Deux formats de fichiers pour la même donnée', 1]],
        "On ne supprime pas la complexité du problème. On peut toujours réduire celle qu'on ajoute soi-même."),
    ],
    exigences: [
      piles('Exigence fonctionnelle ou non fonctionnelle ?', ['Fonctionnelle : quoi', 'Non fonctionnelle : avec quelle qualité'], [['Exporter un examen au format GIFT', 0], ['Rechercher une question par mot-clé', 0], ['Afficher le coût mensuel par clinique', 0], ['Répondre en moins de 2 secondes', 1], ['Fonctionner sur un téléphone de sept ans', 1], ['Respecter le RGAA', 1]],
        "Fonctionnelle : un test dit si la fonction existe. Non fonctionnelle : il faut une mesure."),
      ligne('Une de ces exigences ne peut pas être vérifiée. Laquelle ?', ["La page d'accueil pèse moins de 500 ko.", 'Le rapport est produit en moins de 10 secondes.', 'Le site est rapide et agréable à utiliser.', 'Les données sont supprimées après deux ans.'], 2, "« la page s'affiche en moins de 2 secondes sur un réseau mobile »",
        "Sans chiffre, personne ne peut dire si l'exigence est tenue. À l'examen, mets toujours une mesure dans ton exemple.", false),
    ],
    expressivite: [
      ordre('Classe ces spécifications, de la plus ambiguë à la plus précise.', ['Langage naturel', 'Langage naturel structuré', 'Modèle UML', 'Spécification formelle'],
        "Plus on contraint le langage, plus on perd en liberté et plus on gagne en précision."),
      piles('Quel moyen de spécifier pour ce besoin ?', ['Langage naturel structuré', 'UML', 'ABNF'], [['Un cahier des charges lu par le client', 0], ['Une fonction avec pré et postconditions', 0], ['Les classes du système et leurs liens', 1], ["Le format exact d'une date", 2], ["La syntaxe d'un fichier de données", 2]],
        "L'ABNF dit la forme, sans ambiguïté, mais jamais pourquoi on demande la donnée."),
    ],
    langages: [
      ordre('Remets la hiérarchie de Chomsky dans l\'ordre, du type 0 au type 3.', ['Récursivement énumérable', 'Contextuelle', 'Hors contexte', 'Régulière'],
        "L'expressivité décroît de 0 à 3, et chaque type contient le suivant."),
      piles('Un automate fini suffit-il, ou faut-il une pile ?', ['Automate fini : régulier', 'Automate à pile : hors contexte'], [['Une heure `HH:MM`', 0], ['`a*b*`', 0], ['Un numéro de téléphone', 0], ['`aⁿbⁿ`', 1], ['Des parenthèses bien fermées', 1], ['Des blocs imbriqués', 1]],
        "Dès qu'il faut compter ou imbriquer sans limite, une expression régulière ne suffit plus."),
    ],
    abnf: [
      ligne('Cette grammaire doit accepter `12/01/2027`. Quelle ligne l\'en empêche ?', ['date  = jour "/" mois "/" annee', 'jour  = 2DIGIT', 'mois  = 2DIGIT', 'annee = 1*3DIGIT'], 3, '`annee = 4DIGIT`',
        "`1*3DIGIT` veut dire de un à trois chiffres : `2027` en compte quatre."),
      ligne('Au moins un produit, séparés par des virgules, sans virgule à la fin. Quelle ligne est fausse ?', ['commande = "[" liste "]"', 'liste    = *(produit ",")', 'produit  = 1*ALPHA SP prix', 'prix     = 1*DIGIT "." 2DIGIT'], 1, '`liste = produit *("," produit)`',
        "La version fausse accepte une liste vide et exige une virgule finale. Le bon motif : un élément, puis la suite avec son séparateur."),
    ],
    algebre: [
      ligne('`Keep` garde les nombres plus petits que n. Quelle ligne perd des éléments ?', ['Keep : L x Integer → L', 'Keep(Create, n) = Create', 'Keep(Cons(L, v), n) =', '  if v < n then Keep(L, n)', '  else Keep(L, n)'], 3, '`if v < n then Cons(Keep(L, n), v)`',
        "L'élément gardé doit être reconstruit avec `Cons`. C'est l'oubli le plus fréquent dans un filtre."),
      ordre('Déroule `Length([3, 7])`, un axiome par ligne.', ['`Length(Cons(Cons(Create, 3), 7))`', '`Length(Cons(Create, 3)) + 1`', '`Length(Create) + 1 + 1`', '`0 + 1 + 1`', '`2`'],
        "On réécrit d'abord la liste avec ses constructeurs, puis on applique un seul axiome à la fois."),
    ],
    git: [
      ordre('Tu pars de rien, et tu veux publier une correction.', ['`git clone`', 'Modifier le fichier', '`git add`', '`git commit`', '`git push`'],
        "`commit` enregistre en local. Seul `push` envoie au dépôt distant."),
      piles('Que fait cette commande au dépôt distant ?', ['Elle ne lui parle pas', 'Elle le lit', 'Elle le modifie'], [['`git commit`', 0], ['`git merge`', 0], ['`git status`', 0], ['`git clone`', 1], ['`git pull`', 1], ['`git push`', 2]],
        "`git pull` récupère puis fusionne en local : il n'a aucun effet sur le dépôt distant."),
    ],
    modules: [
      ligne('`require("./engine").check()` plante : `check` n\'est pas une fonction. Quelle ligne de `engine.js` corriger ?', ['const secret = 42;', 'const Engine = {', '  check: function () { return true; }', '};', 'module.export = Engine;'], 4, '`module.exports = Engine;`',
        "Avec un `s`. Sinon on crée une propriété que personne ne lit, et `require` rend un objet vide."),
      ligne('`productInventory.js` n\'exporte que `getProduct`. Quelle ligne de `program.js` plante ?', ['const inventory = require("./productInventory");', 'const p = inventory.getProduct("A1");', 'console.log(p.price);', 'console.log(inventory.products["A1"].price);'], 3, '`console.log(inventory.getProduct("A1").price);`',
        "`products` est resté privé dans son module : `inventory.products` vaut `undefined`."),
    ],
    fonctions: [
      ligne('`fiches` devrait contenir des objets, mais ne contient que des `undefined`. Quelle ligne corriger ?', ['const noms = ["Ada", "Alan"];', 'const longs = noms.filter(n => n.length > 3);', 'const fiches = noms.map(n => { name: n });', 'console.log(fiches, longs.length);'], 2, '`noms.map(n => ({ name: n }))`',
        "Sans parenthèses, les accolades ouvrent le corps de la fonction, qui ne rend rien."),
      piles('Fonction pure ou impure ?', ['Pure', 'Impure'], [['`(a, b) => a + b`', 0], ['`liste.slice(0, 3)`', 0], ['`liste.map(x => x * 2)`', 0], ['`liste.splice(0, 3)`', 1], ['`Math.random()`', 1], ['`new Date()`', 1]],
        "Pure : sans état et déterministe. `slice` copie, `splice` retire des éléments du tableau d'origine."),
    ],
    reutilisation: [
      piles('Bibliothèque ou framework ?', ['Bibliothèque', 'Framework'], [['Ton code l\'appelle', 0], ['Le paquet `colors`', 0], ['Il appelle ton code', 1], ['Symfony', 1], ['Inversion de contrôle', 1], ['Convention over configuration', 1]],
        "Demande-toi qui appelle qui. Le framework impose aussi une organisation : c'est son avantage et sa limite."),
      piles('Quelle norme ?', ['ISO 3166', 'IEEE 754', 'RFC de l\'IETF'], [['`FR`, `DE`', 0], ['Les codes de pays', 0], ['Les nombres à virgule flottante', 1], ['`0.1 + 0.2` ne vaut pas `0.3`', 1], ["Les protocoles d'Internet", 2], ['Écrites avec de l\'ABNF', 2]],
        "Une norme rend interopérable. L'erreur de `0.1 + 0.2` est la même partout : c'est le but."),
    ],
    licences: [
      ordre('Classe ces licences, de la moins à la plus contraignante pour ton logiciel.', ['MIT', 'LGPL', 'GPL', 'AGPL'],
        "MIT : garder la mention. LGPL : publier les modifications de la bibliothèque. GPL : tout publier. AGPL : même pour un service en ligne."),
      piles('Ton logiciel Y est distribué. Peut-il rester fermé ?', ['Oui', 'Non'], [['Y inclut du code MIT', 0], ['Y inclut du code BSD', 0], ['Y est lié à une bibliothèque LGPL', 0], ['Y est lié à du code GPL', 1], ['Y est un service en ligne bâti sur du code AGPL', 1]],
        "La LGPL a une exception de lien : Y reste fermé, mais les modifications de la bibliothèque sont publiées."),
    ],
    tests: [
      ligne('`terminus` rend bien les deux noms, et pourtant ce test échoue. Quelle ligne corriger ?', ['describe("Le métro", function () {', '  it("donne les deux terminus", function () {', '    expect(terminus("A")).toBe(["Nord", "Sud"]);', '    expect(nbLignes()).toBe(3);', '  });', '});'], 2, '`.toEqual(["Nord", "Sud"])`',
        "`toBe` compare l'identité : deux tableaux différents ne sont jamais le même. `toEqual` compare le contenu."),
      piles('Quel niveau de test ?', ['Unitaire', 'Intégration', 'Fonctionnel', 'Recette'], [['Une seule fonction', 0], ['La conception détaillée', 0], ['Les modules ensemble', 1], ['Les exigences système', 2], ['Le logiciel livré', 3], ['Le cahier des charges', 3]],
        "Chaque niveau de test se compare à un document de conception : c'est le cycle en V."),
    ],
    recette: [
      ordre('Remets la fin du projet dans l\'ordre.', ['Recette usine, chez le prestataire', 'Livraison', 'Recette utilisateur, chez le client', 'Procès-verbal', 'Contrat de maintenance'],
        "Le procès-verbal accepte, accepte avec réserves ou refuse. Il a une portée juridique."),
      piles('Recette usine ou recette utilisateur ?', ['Recette usine (OAT)', 'Recette utilisateur (UAT)'], [['Menée par le prestataire', 0], ['Avant la livraison', 0], ['VABF', 0], ['Menée par le client', 1], ['VSR', 1], ['En production', 1]],
        "VABF : aptitude au bon fonctionnement. VSR : service régulier, en conditions réelles."),
    ],
    documentation: [
      piles('Quelle documentation ?', ['De processus', 'De produit, pour l\'équipe', 'De produit, pour l\'utilisateur'], [['Un compte rendu de réunion', 0], ['Le planning', 0], ["Le document d'architecture", 1], ['Le guide de maintenance', 1], ['Le guide de démarrage', 2], ['Le manuel de référence', 2]],
        "La documentation de processus parle du projet et se périme vite. Celle de produit parle du logiciel."),
      ligne('Ce ticket risque d\'être fermé sans réponse. Quelle ligne corriger ?', ['Titre : Ça plante !!!', 'Environnement : version 2.1, Windows 11', 'Étapes : copier un gros dossier, puis annuler', "Attendu : la copie s'arrête", "Obtenu : l'explorateur se fige"], 0, "« Annuler une copie fige l'explorateur »",
        "Un titre court et précis se retrouve dans une recherche et évite les doublons.", false),
    ],
    dette: [
      ordre('Le vieillissement d\'un logiciel, selon Rajlich et Bennett.', ['Développement initial', 'Évolution', 'Servicing', 'Phaseout'],
        "Les grands changements ne sont possibles que pendant l'évolution. Ensuite, on ne fait plus que l'indispensable."),
      piles('Quel remède pour ce « code smell » ?', ['Extraire une fonction', 'Créer un objet', 'Fichier de configuration'], [['Le même code à trois endroits', 0], ['Une méthode de 200 lignes', 0], ['Des données toujours ensemble', 1], ['Une fonction à sept paramètres', 1], ['Un chemin écrit en dur', 2], ["L'adresse du serveur dans le code", 2]],
        "Le refactoring change la forme, jamais le comportement. Ce sont les tests qui le prouvent."),
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
