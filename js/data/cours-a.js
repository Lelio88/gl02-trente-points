/**
 * cours-a.js — Chapitres de la partie A du final, « Spécifier ».
 *
 * Un chapitre : { id, part, title, src, lead, blocks, qcm }.
 * Blocs : { t: 'p'|'h'|'list'|'code'|'table'|'trap'|'copy'|'link', … } (rendu : js/core/ui.js).
 * QCM : { q, c: [choix], a: index juste, why, code? }.
 * Les trois fichiers cours-*.js alimentent la même liste SRASA.data.cours, dans
 * l'ordre du final ; ce fichier doit être chargé en premier.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');

  SR.data.cours = (SR.data.cours || []).concat([
    {
      id: 'processus', part: 'A', title: 'Crise du logiciel et cycles de vie', src: 'Cours 1-2',
      lead: 'Pourquoi le génie logiciel existe, et comment on organise un projet.',
      blocks: [
        { t: 'p', s: 'Un **logiciel** est un ensemble de programmes **et** la documentation qui permet de l\'utiliser, de le maintenir et de le faire évoluer.' },
        { t: 'h', s: 'La crise du logiciel' },
        { t: 'p', s: 'À la fin des années 1960, le matériel devient fiable mais les projets logiciels échouent : retards, budgets dépassés, produits inadaptés. Les conférences de l\'OTAN (1968-1969) lancent le terme « génie logiciel ».' },
        { t: 'list', items: ['**Complexité essentielle** (Brooks) : celle du problème lui-même. On ne peut pas la supprimer.', '**Complexité accidentelle** : celle de nos outils et de nos méthodes. On peut la réduire.'] },
        { t: 'h', s: 'Les activités, quel que soit le modèle' },
        { t: 'list', items: ['**Spécification** : quoi faire, et avec quelles contraintes.', '**Implémentation** : conception détaillée et développement.', '**Test** : vérifier la conformité aux spécifications.', '**Évolution** : corriger, adapter, ajouter.'] },
        { t: 'h', s: 'Les modèles' },
        { t: 'table', head: ['Modèle', 'Principe', 'Forces', 'Limites'], rows: [
          ['Cascade (Royce, 1970)', 'Étapes en ligne, un livrable par étape', 'Gestion simple, planning long terme, bien si le besoin est clair', 'Peu souple ; les étapes débordent en pratique'],
          ['Cycle en V', 'Chaque étape de conception a son niveau de test', 'Qualité, évaluation structurée', 'Itérations longues, coût et expertise'],
          ['Incrémental', 'Livraisons successives', 'Suit l\'évolution du besoin, livraisons tôt', 'Coûts et planning plus difficiles à prévoir'],
          ['Agile (2001)', 'Client impliqué, petites livraisons qui marchent', 'S\'adapte au changement, pragmatique', 'Passage à l\'échelle, forte implication demandée'],
        ] },
        { t: 'copy', s: 'Les modèles se placent sur un axe **contrôle ↔ adaptation** : la cascade et le V misent sur le plan, l\'agile sur la réponse au changement.' },
      ],
      qcm: [
        { q: 'La complexité essentielle d\'un logiciel, c\'est…', c: ['celle du problème à résoudre, qu\'on ne peut pas supprimer', 'celle du langage choisi, qu\'on réduit en changeant d\'outil', 'celle qui vient d\'une mauvaise organisation de l\'équipe', 'le nombre de lignes de code et de fichiers du projet'], a: 0, why: 'Brooks l\'oppose à la complexité accidentelle, qui vient des outils et des méthodes et qu\'on peut réduire.' },
        { q: 'Quel modèle associe à chaque étape de conception un niveau de test ?', c: ['La cascade', 'Le cycle en V', 'L\'agile', 'L\'incrémental'], a: 1, why: 'La branche montante du V fait correspondre tests unitaires, d\'intégration, fonctionnels et recette aux étapes de la branche descendante.' },
        { q: 'Quand la cascade est-elle un bon choix ?', c: ['Quand le besoin est clair et stable', 'Quand le client change souvent d\'avis', 'Quand on veut livrer chaque semaine', 'Jamais'], a: 0, why: 'Elle permet un plan à long terme et une gestion simple, mais supporte mal les retours en arrière.' },
        { q: 'Un logiciel, au sens du cours, c\'est…', c: ['le code source et ses tests', 'les programmes et leur documentation', 'l\'exécutable livré et installé chez le client', 'le cahier des charges et le contrat'], a: 1, why: 'La documentation en fait partie : elle permet l\'usage, la maintenance et l\'évolution.' },
      ],
    },
    {
      id: 'exigences', part: 'A', title: 'Exigences et cahier des charges', src: 'Cours 1-2, TD2',
      lead: 'La question 1 du final A23. Deux définitions, deux exemples, un argument.',
      blocks: [
        { t: 'table', head: ['', 'Exigence fonctionnelle', 'Exigence non fonctionnelle'], rows: [
          ['Répond à', '**Quoi ?** Ce que le système fait', '**Comment ?** La qualité avec laquelle il le fait'],
          ['Exemple', 'Le système génère chaque mois un rapport du coût des prescriptions par clinique', 'Le rapport est produit en moins de 10 s et n\'est lisible que par les personnes autorisées'],
          ['Se vérifie par', 'Un test : la fonction existe ou non', 'Une **mesure** : temps, disponibilité, mémoire, accessibilité'],
        ] },
        { t: 'p', s: 'Familles de non-fonctionnel : performance, sécurité, fiabilité, ergonomie, accessibilité, portabilité, maintenabilité, consommation d\'énergie, licence.' },
        { t: 'h', s: 'Le lien avec le développement durable' },
        { t: 'copy', s: 'La sobriété n\'est presque jamais une fonction du logiciel : c\'est une **qualité** de sa réalisation. L\'écrire comme exigence non fonctionnelle la rend visible, mesurable et contractuelle.' },
        { t: 'list', items: ['Une page d\'accueil pèse moins de 500 ko et fait moins de 20 requêtes.', 'L\'application fonctionne sur un téléphone de sept ans, pour ne pas forcer à en changer.', 'Les données sont supprimées après deux ans.', 'Durable aussi au sens social : accessibilité (RGAA), usage avec un réseau faible.'] },
        { t: 'h', s: 'Deux niveaux, deux publics' },
        { t: 'list', items: ['**Exigences utilisateur** : pour le client et les utilisateurs finaux. Vue d\'ensemble, compréhensible par tous, avec maquettes et scénarios.', '**Exigences système** : pour les développeurs. Détail des fonctions, des données, des contraintes, des algorithmes.'] },
        { t: 'h', s: 'Le cahier des charges (SRS)' },
        { t: 'p', s: 'Plan IEEE-830 : préface, introduction, glossaire, exigences utilisateur, architecture, exigences système, modèles, évolution, annexes, index. En GL02 : préface, introduction, glossaire, langage naturel structuré avec maquettes, format ABNF, types abstraits, conclusion.' },
        { t: 'p', s: 'Il a une **valeur contractuelle** : il fonde les coûts, la licence et le planning. C\'est aussi lui qu\'on relit pour la recette.' },
        { t: 'trap', s: 'Une exigence non fonctionnelle vague (« le site est rapide ») est invérifiable. Mets un chiffre dans ton exemple.' },
      ],
      qcm: [
        { q: '« Le rapport n\'est accessible qu\'aux utilisateurs autorisés, en moins de 2 secondes. » C\'est une exigence…', c: ['fonctionnelle', 'non fonctionnelle', 'système uniquement', 'contractuelle'], a: 1, why: 'Sécurité et performance décrivent la qualité de la fonction, pas la fonction.' },
        { q: 'Quelle exigence fait le mieux avancer un projet numérique durable ?', c: ['« Le site respecte la planète et ses ressources »', '« Chaque page pèse moins de 500 ko »', '« Le site affiche la météo du jour en page d\'accueil »', '« Le site est moderne et agréable à parcourir »'], a: 1, why: 'Elle est non fonctionnelle, chiffrée et vérifiable à la recette.' },
        { q: 'À qui s\'adressent d\'abord les exigences utilisateur ?', c: ['Aux développeurs qui vont écrire le code', 'Au client et aux utilisateurs finaux', 'Aux testeurs chargés de la recette', 'À l\'hébergeur et à l\'administrateur système'], a: 1, why: 'Elles doivent être comprises par toutes les parties prenantes. Le détail technique va dans les exigences système.' },
        { q: 'Que veut dire « le cahier des charges a une valeur contractuelle » ?', c: ['Il doit être signé par un avocat avant le premier commit', 'Il sert de référence pour les coûts, le planning et la recette', 'Il ne peut plus jamais être modifié une fois le projet lancé', 'Il est rédigé par le prestataire, qui en choisit le contenu'], a: 1, why: 'Il peut évoluer, mais d\'un commun accord. C\'est par rapport à lui qu\'on juge le produit livré.' },
        { q: 'Dans le format structuré de GL02, à quoi sert surtout la postcondition ?', c: ['À décrire les écrans et l\'interface utilisateur', 'À dire ce qui est vrai après, donc à préparer les tests', 'À nommer l\'acteur et les droits dont il a besoin', 'À justifier le besoin auprès du client qui paie le projet'], a: 1, why: 'Pré et postconditions disent d\'où l\'on part et où l\'on doit arriver : c\'est un cas de test presque écrit.' },
      ],
    },
    {
      id: 'expressivite', part: 'A', title: 'Expressivité et ambiguïté', src: 'Cours 1-2 et 3',
      lead: 'La question 1 du final A17. Plus on peut tout dire, plus on risque d\'être mal compris.',
      blocks: [
        { t: 'copy', s: 'Plus un moyen de spécifier est **expressif**, plus il est **ambigu**. En contraignant le langage, on perd en liberté et on gagne en précision.' },
        { t: 'table', head: ['Spécification', 'Expressivité', 'Ambiguïté', 'Quand l\'utiliser'], rows: [
          ['Langage naturel', 'Totale, compris par tous', 'Forte', 'Premiers échanges, exigences utilisateur'],
          ['Langage naturel structuré', 'Bonne', 'Réduite par le format (identifiant, pré et postconditions)', 'Cahier des charges'],
          ['Scénarios et maquettes', 'Bonne sur l\'usage', 'Moyenne : ne suffisent pas seuls', 'Dialogue avec les utilisateurs'],
          ['Modèles (UML)', 'Limitée à ce que la notation prévoit', 'Faible', 'Passage du besoin au système'],
          ['Formel (ABNF, algébrique)', 'Étroite : un format, un type', 'Nulle, vérifiable par une machine', 'Formats de données, parties critiques'],
        ] },
        { t: 'h', s: 'Un exemple à garder en tête' },
        { t: 'p', s: '« L\'utilisateur saisit la date de naissance. » En langage naturel, tout le monde comprend, mais personne ne sait si `1/2/99` est permis, ni si c\'est février ou janvier.' },
        { t: 'code', s: 'date = 2DIGIT "/" 2DIGIT "/" 4DIGIT ; jour, mois, année' },
        { t: 'p', s: 'En ABNF, la réponse est unique. En revanche, l\'ABNF ne peut pas dire **pourquoi** on demande cette date, ni que le 45/99 n\'existe pas.' },
        { t: 'h', s: 'Un bon prototype' },
        { t: 'p', s: 'Erickson : il doit être facile à commenter et à modifier, et ne **pas** ressembler à un produit fini. Sinon, on discute des couleurs au lieu du besoin.' },
      ],
      qcm: [
        { q: 'Quelle spécification est la plus expressive et la plus ambiguë ?', c: ['ABNF', 'UML', 'Langage naturel', 'Spécification algébrique'], a: 2, why: 'On peut tout y dire, donc chacun peut l\'interpréter à sa façon.' },
        { q: 'Qu\'apporte le langage naturel **structuré** ?', c: ['Une vérification automatique de la cohérence des exigences', 'Un format fixe (acteur, pré et postconditions), moins ambigu', 'Plus de liberté de rédaction pour chaque auteur du document', 'La preuve mathématique que le programme sera juste'], a: 1, why: 'Il reste lisible par tous, tout en forçant à répondre aux mêmes questions pour chaque exigence.' },
        { q: 'Pourquoi une maquette ne doit-elle pas avoir l\'air finie ?', c: ['Pour coûter moins cher à produire que le vrai produit', 'Pour que les gens osent la critiquer', 'Pour cacher les bugs qui ne sont pas encore corrigés', 'Pour respecter la licence des images utilisées'], a: 1, why: 'Une maquette trop belle paraît décidée : on n\'ose plus remettre en cause le fond.' },
        { q: 'Que ne sait **pas** dire une grammaire ABNF ?', c: ['Qu\'un champ du fichier est facultatif', 'Qu\'un bloc se répète de une à dix fois', 'Que la date de fin suit la date de début', 'Qu\'un mot précis est obligatoire à cet endroit'], a: 2, why: 'C\'est une contrainte de sens (sémantique). L\'ABNF ne décrit que la forme.' },
      ],
    },
    {
      id: 'langages', part: 'A', title: 'Langages formels et Chomsky', src: 'Cours 3 et 4, TD3',
      lead: 'Le vocabulaire des grammaires, et la limite des expressions régulières.',
      blocks: [
        { t: 'list', items: ['**Syntaxe** : la forme. `00:03:90` est bien écrit.', '**Sémantique** : le sens. 90 secondes, cela n\'existe pas.'] },
        { t: 'h', s: 'Une grammaire formelle' },
        { t: 'p', s: '`G = (N, Σ, S, R)` : symboles **non terminaux**, symboles **terminaux**, symbole de départ, règles de production. Une grammaire finie décrit un langage infini.' },
        { t: 'code', s: J('S → baS        ; bacc, babacc, bababacc…', 'S → cc') },
        { t: 'h', s: 'La hiérarchie de Chomsky (1959)' },
        { t: 'table', head: ['Type', 'Nom', 'Forme des règles', 'Reconnu par'], rows: [
          ['0', 'Récursivement énumérable', 'sans contrainte', 'Machine de Turing'],
          ['1', 'Contextuelle', 'αAβ → αγβ', 'Automate linéairement borné'],
          ['2', '**Hors contexte** (CFG)', 'A → γ', '**Automate à pile**'],
          ['3', '**Régulière**', 'A → γB ou A → γ', '**Automate fini**, expression régulière'],
        ] },
        { t: 'p', s: 'L\'expressivité **décroît** de 0 à 3. Chaque type contient le suivant.' },
        { t: 'h', s: 'L\'exemple qui sépare 3 et 2' },
        { t: 'copy', s: '`aⁿbⁿ` (autant de a que de b) n\'est pas régulier : il faut **compter**, et un automate fini n\'a pas de mémoire. La règle hors contexte `S → aSb | ab` y suffit. Même chose pour les parenthèses bien fermées.' },
        { t: 'h', s: 'Analyse' },
        { t: 'list', items: ['**Descendante** (top down) : on part de S et on cherche les règles qui mènent au texte.', '**Ascendante** (bottom up) : on part du texte et on remonte vers S.', 'Les deux produisent un **arbre d\'analyse**.', 'Une grammaire est **ambiguë** si un même texte admet deux arbres.'] },
        { t: 'h', s: 'Regex : le minimum utile' },
        { t: 'table', head: ['Motif', 'Sens'], rows: [['`[a-z]` `[^a-z]`', 'un caractère dans / hors de la classe'], ['`*` `+` `?` `{n,m}`', '0 et plus, 1 et plus, 0 ou 1, de n à m'], ['`^` `$`', 'début, fin de ligne'], ['`(a|b)` puis `\\1`', 'alternative, puis rappel de ce qui a été capturé'], ['`\\.`', 'un vrai point']] },
      ],
      qcm: [
        { q: 'Pourquoi une expression régulière ne peut-elle pas vérifier des parenthèses imbriquées ?', c: ['Les parenthèses sont des caractères spéciaux, impossibles à échapper', 'Il faut compter les ouvertures, et un automate fini n\'a pas de mémoire', 'Elle le pourrait, mais le calcul serait trop lent sur un long texte', 'Elle le peut, à condition d\'utiliser la référence arrière `\\1`'], a: 1, why: 'C\'est le même problème que aⁿbⁿ. Il faut une grammaire hors contexte (automate à pile).' },
        { q: 'Dans la hiérarchie de Chomsky, le type le plus expressif est…', c: ['le type 0', 'le type 1', 'le type 2', 'le type 3'], a: 0, why: 'L\'expressivité décroît de 0 à 3. ABNF décrit des langages de type 2.' },
        { q: 'Une grammaire est ambiguë quand…', c: ['un texte admet plusieurs arbres d\'analyse', 'elle contient plusieurs règles pour un même fichier', 'une de ses règles est récursive à gauche ou à droite', 'deux de ses règles commencent par le même mot'], a: 0, why: 'Avec `E → E+E | E*E`, l\'expression a+b*c a deux arbres, donc deux ordres de calcul.' },
        { q: '`S → aSb | ab` engendre…', c: ['ab, aabb, aaabbb…', 'ab, abab, ababab…', 'a, aa, aaa…', 'toutes les suites de a et de b'], a: 0, why: 'Chaque passage ajoute un a à gauche **et** un b à droite.' },
        { q: '`00:03:90,000` respecte la grammaire des temps mais n\'a pas de sens. L\'erreur est…', c: ['lexicale', 'syntaxique', 'sémantique', 'ambiguë'], a: 2, why: 'La forme est bonne, la valeur ne l\'est pas. La spécification algébrique peut l\'exprimer.' },
        { q: 'Que trouve `^[0-9].*$` ?', c: ['Les lignes qui finissent par un chiffre', 'Les lignes qui commencent par un chiffre', 'Les lignes sans chiffre', 'Les lignes d\'un seul chiffre'], a: 1, why: '`^` hors des crochets marque le début de ligne. `[^0-9]`, lui, veut dire « tout sauf un chiffre ».' },
      ],
    },
    {
      id: 'abnf', part: 'A', title: 'Écrire une grammaire ABNF', src: 'Cours 4, TD4',
      lead: 'Environ 4 points sur 30, à chaque sujet. Une méthode en cinq temps.',
      blocks: [
        { t: 'table', head: ['Écriture', 'Sens', 'Exemple'], rows: [
          ['`"texte"`', 'le texte, **sans tenir compte de la casse**', '`"END"` accepte end'],
          ['`%s"texte"`', 'casse respectée (RFC 7405)', '`%s"END"`'],
          ['`a b`', 'a **puis** b', '`jour "/" mois`'],
          ['`a / b`', 'a **ou** b', '`"CB" / "ESP"`'],
          ['`( )`', 'groupe', '`*("," nom)`'],
          ['`[a]`', 'facultatif (= `*1a`)', '`[":" secondes]`'],
          ['`*a`', 'zéro ou plus', '`*ligne`'],
          ['`1*a`', 'un ou plus', '`1*DIGIT`'],
          ['`1*3a`', 'de un à trois', '`1*3DIGIT`'],
          ['`2a`', 'exactement deux', '`2DIGIT`'],
          ['`%x30-39`', 'intervalle de codes ASCII', '`%x30-35` : de 0 à 5'],
          ['`=/`', 'ajoute une alternative à une règle', '`unite =/ "kg"`'],
          ['`;`', 'commentaire', '`; jour puis mois`'],
        ] },
        { t: 'p', s: 'Règles prêtes à l\'emploi : `ALPHA`, `DIGIT`, `SP` (espace), `WSP` (espace ou tabulation), `CRLF` (fin de ligne), `VCHAR` (caractère visible, donc **sans** l\'espace), `DQUOTE`, `HEXDIG`.' },
        { t: 'h', s: 'La méthode' },
        { t: 'list', items: ['**1. Souligne** dans l\'énoncé : « au moins un », « facultatif », « nombre arbitraire », « imbriqué ».', '**2. Une règle par notion** du sujet, de la plus grande à la plus petite.', '**3. Traduis** : au moins un → `1*` ; facultatif → `[ ]` ; arbitraire → `*` ; imbriqué → la règle s\'appelle elle-même.', '**4. Les briques** : date, nom, nombre.', '**5. Relis l\'exemple** caractère par caractère, espaces et retours à la ligne compris.'] },
        { t: 'h', s: 'Trois motifs qui reviennent toujours' },
        { t: 'code', s: J('liste    = element *("," element)       ; séparée par des virgules', 'bloc     = "{" *(bloc / valeur) "}"     ; imbrication', 'fichier  = *autre requis *(autre / requis) ; au moins un requis, où que ce soit') },
        { t: 'trap', s: 'La concaténation est prioritaire sur l\'alternative. `"a" / "b" "c"` se lit `"a" / ("b" "c")`. Mets des parenthèses.' },
        { t: 'trap', s: 'Un espace entre deux éléments de la règle ne représente **pas** une espace dans le texte. Il faut écrire `SP` ou l\'inclure dans la chaîne.' },
        { t: 'link', href: '#abnf', s: 'S\'entraîner à l\'atelier ABNF' },
      ],
      qcm: [
        { q: 'Quelle règle accepte `08:30` et `08:30:15`, et rien d\'autre ?', c: ['`2DIGIT ":" 2DIGIT [":" 2DIGIT]`', '`2DIGIT ":" 2DIGIT [":"] [2DIGIT]`', '`2DIGIT *(":" 2DIGIT)`', '`1*DIGIT ":" 1*DIGIT`'], a: 0, why: '`[":"] [2DIGIT]` accepte `08:30:`, et `*(":" 2DIGIT)` accepte `08` seul ou quatre groupes.' },
        { q: 'En ABNF, `"END"` accepte…', c: ['END seulement', 'END, end, End…', 'END et ses préfixes', 'rien sans %s'], a: 1, why: 'Les chaînes sont insensibles à la casse par défaut. `%s"END"` impose les majuscules.' },
        { q: '`VCHAR` contient-il l\'espace ?', c: ['Oui', 'Non', 'Seulement en fin de ligne', 'Seulement avec %i'], a: 1, why: 'VCHAR va de %x21 à %x7E ; l\'espace est %x20. Pour un texte libre : `1*(WSP / VCHAR)`.' },
        { q: 'Comment dire « au moins un élément, séparés par des virgules » ?', c: ['`1*(element ",") [element]`', '`element *("," element)`', '`*element ","`', '`[element ","] *element`'], a: 1, why: '`1*(element ",")` impose une virgule après le dernier élément.' },
        { q: '`a = "x" / "y" "z"` accepte…', c: ['xz et yz', 'x et yz', 'xy et xz', 'x, y et z'], a: 1, why: 'La concaténation lie plus fort que l\'alternative. Pour xz et yz : `("x" / "y") "z"`.' },
        { q: 'Dans le sujet zOrga, « un nombre arbitraire de SubAxis dans un SubAxis » se traduit par…', c: ['une répétition `*SubAxis` au niveau de l\'Axis', 'une règle `subaxis` qui s\'utilise elle-même', 'dix niveaux écrits à la main', 'une expression régulière'], a: 1, why: 'L\'imbrication sans limite demande la récursion. C\'est le point que le correcteur cherche.' },
      ],
    },
    {
      id: 'algebre', part: 'A', title: 'Spécifications algébriques', src: 'Cours 5, TD5',
      lead: 'Environ 4 points sur 30, à chaque sujet. Dire ce que font les opérations, sans dire comment.',
      blocks: [
        { t: 'p', s: 'Un **type abstrait** (une « sorte ») est défini par les relations entre ses opérations, sans parler de leur programmation. C\'est complet et sans ambiguïté, donc adapté aux parties critiques. C\'est aussi long à écrire.' },
        { t: 'h', s: 'Les cinq parties' },
        { t: 'table', head: ['Partie', 'Contenu'], rows: [
          ['Titre et sorte', 'Le nom, et le symbole du type : `S`, `P`, `MR`'],
          ['Références', 'Les **autres** sortes utilisées : Float, String, Boolean, Integer, et aussi `Payload`'],
          ['Description', 'Phrase claire, préconditions, valeurs spéciales'],
          ['Signatures', '`Put : S x P → S` : arguments, puis type rendu'],
          ['Axiomes', 'Ce que rend chaque opération'],
        ] },
        { t: 'h', s: 'Trois sortes d\'opérations' },
        { t: 'list', items: ['**Constructeur primaire** : fabrique le type (`Create`, `Cons`, `Put`). On ne le définit **pas** par un axiome.', '**Constructeur secondaire** : rend aussi le type, mais s\'exprime avec les primaires (`Tail`, `ONT`).', '**Inspection** : rend autre chose (`Length`, `IsInSilo`).'] },
        { t: 'copy', s: 'Pour être complet : un axiome par opération (m) et par constructeur primaire (n), soit **m × n** axiomes. Consistance : aucun axiome n\'en contredit un autre.' },
        { t: 'h', s: 'Trois formes d\'axiomes à savoir par cœur' },
        { t: 'code', s: J('// Compter', 'Length(Create) = 0', 'Length(Cons(L, v)) = Length(L) + 1', '', '// Chercher', 'IsIn(Create, x) = false', 'IsIn(Cons(L, v), x) = if v = x then true else IsIn(L, x)', '', '// Filtrer (constructeur secondaire)', 'Keep(Create, n) = Create', 'Keep(Cons(L, v), n) = if v < n then Cons(Keep(L, n), v) else Keep(L, n)') },
        { t: 'h', s: 'Dérouler' },
        { t: 'p', s: 'La question c) demande de montrer que les axiomes marchent. Réécris la liste avec le constructeur, applique **un** axiome par ligne, justifie la condition.' },
        { t: 'code', s: J('Length([3,7]) = Length(Cons([3], 7))', '             = Length([3]) + 1', '             = Length(Cons(Create, 3)) + 1', '             = Length(Create) + 1 + 1', '             = 0 + 1 + 1 = 2') },
        { t: 'trap', s: 'Oublier de reconstruire. Dans un filtre, si l\'élément est gardé, il faut `Cons(Keep(L, n), v)`. Écrire `Keep(L, n)` seul perd l\'élément.' },
        { t: 'link', href: '#algebre', s: 'S\'entraîner à l\'atelier algébrique' },
      ],
      qcm: [
        { q: 'Une sorte a 2 constructeurs primaires et 3 opérations à définir. Combien d\'axiomes pour être complet ?', c: ['3', '5', '6', '8'], a: 2, why: 'm × n = 3 × 2. On en écrit parfois moins quand un axiome couvre plusieurs cas.' },
        { q: '`Tail : List → List` est…', c: ['un constructeur primaire', 'un constructeur secondaire', 'une inspection', 'une précondition'], a: 1, why: 'Elle rend une List, mais se définit avec Create et Cons.' },
        { q: 'Dans la spécification de Silo (A23), quelle référence oublie-t-on souvent ?', c: ['Float', 'String', 'Boolean', 'Payload'], a: 3, why: 'Put reçoit une Payload : la sorte P doit figurer dans les références.' },
        { q: 'La **consistance**, c\'est…', c: ['définir assez d\'axiomes pour décrire tous les cas', 'ne pas avoir d\'axiomes contradictoires', 'donner une description en langue naturelle du type', 'tester toutes les opérations sur tous les constructeurs'], a: 1, why: 'Assez d\'axiomes, c\'est la complétude.' },
        { q: 'Quelle est la signature de `IsInSilo`, sachant qu\'on cherche par le nom ?', c: ['S x P → Boolean', 'S x String → Boolean', 'String → Boolean', 'S x String → P'], a: 1, why: 'Le sujet dit « with its unique name » : l\'argument est une String.' },
        { q: 'Quel est le lien avec les tests unitaires ?', c: ['Aucun : l\'un est théorique, l\'autre est pratique', 'Chaque axiome est un cas de test presque écrit', 'Les tests unitaires remplacent les axiomes une fois le code écrit', 'Les axiomes servent à mesurer la performance des opérations'], a: 1, why: 'La signature donne l\'interface, l\'axiome donne le résultat attendu.' },
      ],
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
