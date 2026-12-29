/**
 * adt-exos.js — Exercices de spécifications algébriques, exécutés par adt.js.
 *
 * Chaque exercice : { id, title, src, level, sort, refs, desc, constants, ops, given,
 *   library, cover, tests, solution, traceTerm, derivation, hints, notes }.
 *   ops     : [{ op, sig, given }] — given : signature déjà fournie par l'énoncé
 *   given   : axiomes fournis ; library : axiomes d'une autre sorte (cachés, utilisables)
 *   cover   : { ops, ctors } — couples à couvrir (règle m × n)
 *   tests   : termes réduits avec les axiomes de l'élève, comparés à `expect`
 * Le corrigé de chaque exercice est rejoué par tests/data.test.js.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');

  const PAYLOAD = J('Height(Create(nm, h, w, d)) = h', 'Name(Create(nm, h, w, d)) = nm', 'Volume(Create(nm, h, w, d)) = if w > 300.0 or d > 300.0 then !NotAllowed_ExcessiveLoad else h * w * d');
  const DETECTED = J('Lat(CreateDO(lt, lg)) = lt', 'Lng(CreateDO(lt, lg)) = lg', 'DistanceApprox(o, la, lo) = sqrt((Lat(o) - la)² + (Lng(o) - lo)²)');
  const silo = (...names) => names.reduce((s, n) => 'Put(' + s + ', Create("' + n + '", 10, 2, 2))', 'CreateSilo');
  const radar = (...d) => d.reduce((m, x) => 'Add(' + m + ', CreateDO(0, ' + x + '))', 'Create(0, 0)');

  SR.data.adt = [
    {
      id: 'liste', title: 'La liste du cours', src: 'Cours 5', level: 1,
      sort: 'List', refs: ['Integer'], constants: ['Create', 'Undefined'],
      desc: 'Une liste d\'éléments de type E. On ajoute **à la fin** avec Cons, on retire **au début** avec Tail. Head donne le premier élément, Length la taille. Head d\'une liste vide vaut Undefined.',
      ops: [{ op: 'Create', sig: '-> List', given: true }, { op: 'Cons', sig: 'List x E -> List', given: true }, { op: 'Head', sig: 'List -> E' }, { op: 'Length', sig: 'List -> Integer' }, { op: 'Tail', sig: 'List -> List' }],
      cover: { ops: ['Head', 'Length', 'Tail'], ctors: ['Create', 'Cons'] },
      starter: J('Length(Create) = 0', 'Length(Cons(L, v)) = '),
      tests: [
        { term: 'Length(Create)', expect: '0' }, { term: 'Length(Cons(Cons(Cons(Create, 3), 7), 8))', expect: '3' },
        { term: 'Head(Create)', expect: 'Undefined' }, { term: 'Head(Cons(Cons(Cons(Create, 3), 7), 8))', expect: '3' },
        { term: 'Tail(Create)', expect: 'Create' }, { term: 'Tail(Cons(Cons(Cons(Create, 3), 7), 8))', expect: 'Cons(Cons(Create, 7), 8)' },
      ],
      solution: J('Head(Create) = Undefined', 'Head(Cons(L, v)) = if L = Create then v else Head(L)', 'Length(Create) = 0', 'Length(Cons(L, v)) = Length(L) + 1', 'Tail(Create) = Create', 'Tail(Cons(L, v)) = if L = Create then Create else Cons(Tail(L), v)'),
      traceTerm: 'Tail(Cons(Cons(Cons(Create, 3), 7), 8))',
      derivation: J('Tail([3,7,8])', '= Tail(Cons([3,7], 8))', '= Cons(Tail([3,7]), 8)', '= Cons(Tail(Cons([3], 7)), 8)', '= Cons(Cons(Tail([3]), 7), 8)', '= Cons(Cons(Tail(Cons([], 3)), 7), 8)', '    or L = Create, donc Tail(Cons([], 3)) = Create', '= Cons(Cons(Create, 7), 8)', '= [7,8]'),
      hints: ['Un axiome par couple (opération, constructeur) : 3 × 2 = 6.', 'Le dernier ajouté est `v`. Le premier de la liste est donc au fond : il faut descendre jusqu\'à `Create`.'],
      notes: ['Les éléments sont ajoutés à la fin : Head(Cons(L, v)) ne vaut `v` que si L est vide.'],
    },
    {
      id: 'pile', title: 'Une pile', src: 'Entraînement', level: 1,
      sort: 'Pile', refs: ['Integer', 'Boolean'], constants: ['Vide'],
      desc: 'Une pile d\'éléments E : dernier entré, premier sorti. Sommet et Depiler sur une pile vide lèvent l\'erreur PileVide, qui s\'écrit `!PileVide` à droite du signe =.',
      ops: [{ op: 'Vide', sig: '-> Pile', given: true }, { op: 'Empiler', sig: 'Pile x E -> Pile' }, { op: 'Depiler', sig: 'Pile -> Pile' }, { op: 'Sommet', sig: 'Pile -> E' }, { op: 'EstVide', sig: 'Pile -> Boolean' }],
      cover: { ops: ['Depiler', 'Sommet', 'EstVide'], ctors: ['Vide', 'Empiler'] },
      starter: 'EstVide(Vide) = ',
      tests: [
        { term: 'EstVide(Vide)', expect: 'true' }, { term: 'EstVide(Empiler(Vide, 4))', expect: 'false' },
        { term: 'Sommet(Empiler(Empiler(Vide, 4), 9))', expect: '9' }, { term: 'Sommet(Vide)', expect: '!PileVide' },
        { term: 'Depiler(Empiler(Empiler(Vide, 4), 9))', expect: 'Empiler(Vide, 4)' }, { term: 'Sommet(Depiler(Empiler(Empiler(Vide, 4), 9)))', expect: '4' },
      ],
      solution: J('EstVide(Vide) = true', 'EstVide(Empiler(p, e)) = false', 'Sommet(Vide) = !PileVide', 'Sommet(Empiler(p, e)) = e', 'Depiler(Vide) = !PileVide', 'Depiler(Empiler(p, e)) = p'),
      traceTerm: 'Sommet(Depiler(Empiler(Empiler(Vide, 4), 9)))',
      derivation: J('Sommet(Depiler([4,9]))', '= Sommet(Depiler(Empiler([4], 9)))', '= Sommet([4])', '= Sommet(Empiler([], 4))', '= 4'),
      hints: ['Pas de récursion ici : tout se passe au sommet.', 'Une erreur s\'écrit `!NomDeLErreur`.'],
      notes: ['Compare avec la liste : la pile rend le dernier ajouté, donc aucun axiome n\'est récursif.'],
    },
    {
      id: 'ensemble', title: 'L\'ensemble du TD', src: 'TD5', level: 2,
      sort: 'E', refs: ['Integer', 'Boolean'], constants: ['Creer'],
      desc: 'Un ensemble d\'items I, sans doublon : ajouter deux fois le même élément ne change pas le cardinal.',
      ops: [{ op: 'Creer', sig: '-> E', given: true }, { op: 'Ajouter', sig: 'E x I -> E' }, { op: 'Appartient', sig: 'E x I -> Boolean' }, { op: 'Card', sig: 'E -> Integer' }],
      cover: { ops: ['Appartient', 'Card'], ctors: ['Creer', 'Ajouter'] },
      starter: J('Appartient(Creer, it) = ', 'Card(Creer) = '),
      tests: [
        { term: 'Appartient(Creer, 3)', expect: 'false' }, { term: 'Appartient(Ajouter(Ajouter(Creer, 3), 4), 3)', expect: 'true' },
        { term: 'Appartient(Ajouter(Ajouter(Creer, 3), 4), 8)', expect: 'false' }, { term: 'Card(Creer)', expect: '0' },
        { term: 'Card(Ajouter(Ajouter(Ajouter(Creer, 3), 4), 8))', expect: '3' }, { term: 'Card(Ajouter(Ajouter(Creer, 3), 3))', expect: '1' },
      ],
      solution: J('Appartient(Creer, it) = Faux', 'Appartient(Ajouter(ens, it1), it2) = Vrai ssi it1 = it2 V Appartient(ens, it2)', 'Card(Creer) = 0', 'Card(Ajouter(ens, it)) = if Appartient(ens, it) then Card(ens) else Card(ens) + 1'),
      traceTerm: 'Card(Ajouter(Ajouter(Ajouter(Creer, 4), 3), 8))',
      derivation: J('Card({3,4,8})', '= Card(Ajouter({3,4}, 8))', '= Card({3,4}) + 1', '= Card(Ajouter({4}, 3)) + 1', '= Card({4}) + 1 + 1', '= Card(Ajouter({}, 4)) + 1 + 1', '= Card(Créer) + 1 + 1 + 1', '= 0 + 1 + 1 + 1 = 3'),
      hints: ['Card a besoin d\'Appartient pour ne pas compter deux fois le même élément.', '`Vrai ssi condition` est la notation du TD ; `if … then … else …` marche aussi.'],
      notes: ['Le corrigé du TD écrit `Card(Ajouter(ens, it)) = Card(ens) + 1 ssi Appartient(ens, it) = Faux`. Le cas « déjà présent » y reste implicite : l\'écrire rend la spécification complète.'],
    },
    {
      id: 'poi', title: 'Le point d\'intérêt', src: 'TD5', level: 1,
      sort: 'Poi', refs: ['Float'], constants: [],
      desc: 'Un point construit avec une latitude puis une longitude. DistanceApprox est la distance euclidienne entre deux points. Préconditions : latitude dans [-90 ; 90], longitude dans [-180 ; 180].',
      ops: [{ op: 'CreerPoi', sig: 'Float x Float -> Poi' }, { op: 'Latitude', sig: 'Poi -> Float' }, { op: 'Longitude', sig: 'Poi -> Float' }, { op: 'DistanceApprox', sig: 'Poi x Poi -> Float' }],
      cover: { ops: ['Latitude', 'Longitude', 'DistanceApprox'], ctors: ['CreerPoi'] },
      starter: 'Latitude(CreerPoi(lt, lg)) = ',
      tests: [
        { term: 'Latitude(CreerPoi(48.5, 2.3))', expect: '48.5' }, { term: 'Longitude(CreerPoi(48.5, 2.3))', expect: '2.3' },
        { term: 'DistanceApprox(CreerPoi(0, 0), CreerPoi(3, 4))', expect: '5' }, { term: 'DistanceApprox(CreerPoi(1, 1), CreerPoi(1, 1))', expect: '0' },
      ],
      solution: J('Latitude(CreerPoi(lt, lg)) = lt', 'Longitude(CreerPoi(lt, lg)) = lg', 'DistanceApprox(p1, p2) = sqrt((Latitude(p1) - Latitude(p2))² + (Longitude(p1) - Longitude(p2))²)'),
      traceTerm: 'DistanceApprox(CreerPoi(0, 0), CreerPoi(3, 4))',
      derivation: J('DistanceApprox(CréerPoi(0,0), CréerPoi(3,4))', '= sqrt((0 - 3)² + (0 - 4)²)', '= sqrt(9 + 16)', '= 5'),
      hints: ['`²` et `sqrt( )` sont compris.', 'Un seul constructeur : un axiome par opération suffit.'],
      notes: ['Le corrigé du TD définit deux sous-types : `Lat = { lt ∈ Float | -90 ≤ lt ≤ 90 }` et `Lng` de même. C\'est la façon propre d\'écrire une précondition.'],
    },
    {
      id: 'payload', title: 'Payload', src: 'Final A23, A.3', level: 2,
      sort: 'P', refs: ['Float', 'String'], constants: [],
      desc: 'Une cargaison construite avec un nom unique, une **hauteur**, une largeur et une profondeur. Volume, Height et Name l\'inspectent. Largeur et profondeur ne peuvent pas dépasser 300.0, sinon erreur NotAllowed_ExcessiveLoad.',
      ops: [{ op: 'Create', sig: 'String x Float x Float x Float -> P' }, { op: 'Volume', sig: 'P -> Float', given: true }, { op: 'Height', sig: 'P -> Float', given: true }, { op: 'Name', sig: 'P -> String' }],
      cover: { ops: ['Volume', 'Height', 'Name'], ctors: ['Create'] },
      starter: 'Volume(Create(nm, h, w, d)) = ',
      tests: [
        { term: 'Volume(Create("sat1", 10, 2, 3))', expect: '60' }, { term: 'Volume(Create("sat1", 10, 300, 3))', expect: '9000' },
        { term: 'Volume(Create("gros", 10, 301, 3))', expect: '!NotAllowed_ExcessiveLoad' }, { term: 'Volume(Create("gros", 10, 3, 400))', expect: '!NotAllowed_ExcessiveLoad' },
        { term: 'Height(Create("sat1", 10, 2, 3))', expect: '10' }, { term: 'Name(Create("sat1", 10, 2, 3))', expect: '"sat1"' },
      ],
      solution: PAYLOAD, traceTerm: 'Volume(Create("sat1", 10, 2, 3))',
      derivation: J('Volume(Create("sat1", 10, 2, 3))', '= 10 * 2 * 3      car 2 ≤ 300 et 3 ≤ 300', '= 60'),
      hints: ['La description donne « width, height and depth », mais l\'axiome fourni nomme les arguments `(nm, h, w, d)` : c\'est lui qui fixe l\'ordre.', 'La forme du sujet est acceptée : `h*w*d, if (w || d) > 300.0 !NotAllowed_ExcessiveLoad`.'],
      notes: ['Références : Float et String (les types utilisés dans les signatures, sauf P elle-même).', 'À 300 exactement, c\'est permis : « cannot exceed 300 » veut dire strictement supérieur.'],
    },
    {
      id: 'silo', title: 'Silo', src: 'Final A23, A.3', level: 3,
      sort: 'S', refs: ['Float', 'String', 'Boolean', 'P'], constants: ['CreateSilo'],
      desc: 'Un silo est une liste de cargaisons, créée vide. Put en ajoute une à la fois. TotalHeight donne la hauteur totale. IsInSilo dit si une cargaison est présente, à partir de son **nom**. Les opérations de Payload (Name, Height, Volume) sont utilisables.',
      ops: [{ op: 'CreateSilo', sig: '-> S', given: true }, { op: 'Put', sig: 'S x P -> S', given: true }, { op: 'TotalHeight', sig: 'S -> Float' }, { op: 'IsInSilo', sig: 'S x String -> Boolean' }],
      library: PAYLOAD, cover: { ops: ['TotalHeight', 'IsInSilo'], ctors: ['CreateSilo', 'Put'] },
      starter: J('TotalHeight(CreateSilo) = ', 'IsInSilo(CreateSilo, nm) = '),
      tests: [
        { term: 'TotalHeight(CreateSilo)', expect: '0' }, { term: 'TotalHeight(' + silo('sat1', 'sat2') + ')', expect: '20' },
        { term: 'IsInSilo(CreateSilo, "sat1")', expect: 'false' }, { term: 'IsInSilo(' + silo('sat1', 'sat2', 'sat3', 'sat4') + ', "sat3")', expect: 'true' },
        { term: 'IsInSilo(' + silo('sat1', 'sat2') + ', "sat9")', expect: 'false' },
      ],
      solution: J('TotalHeight(CreateSilo) = 0', 'TotalHeight(Put(s, p)) = TotalHeight(s) + Height(p)', 'IsInSilo(CreateSilo, nm) = false', 'IsInSilo(Put(s, p), nm) = if Name(p) = nm then true else IsInSilo(s, nm)'),
      traceTerm: 'IsInSilo(' + silo('sat1', 'sat2', 'sat3', 'sat4') + ', "sat3")',
      derivation: J('IsInSilo(["sat1","sat2","sat3","sat4"], "sat3")', '= IsInSilo(Put(["sat1","sat2","sat3"], "sat4"), "sat3")', '    "sat4" ≠ "sat3" : on cherche dans le reste', '= IsInSilo(["sat1","sat2","sat3"], "sat3")', '= IsInSilo(Put(["sat1","sat2"], "sat3"), "sat3")', '    "sat3" = "sat3"', '= true'),
      hints: ['Quatre axiomes : 2 opérations × 2 constructeurs.', 'IsInSilo reçoit un nom (String), pas une cargaison : il faut passer par `Name(p)`.'],
      notes: ['Dans les références, n\'oublie pas **Payload** : c\'est le « … » du sujet.', 'Pour la question c, déroule en réécrivant la liste avec Put à chaque étape, et justifie chaque passage par la comparaison des noms. Le cas « absent » descendrait jusqu\'à CreateSilo et donnerait false.'],
    },
    {
      id: 'detected', title: 'Detected Object', src: 'Final A17, A.3', level: 2,
      sort: 'DO', refs: ['Float'], constants: [],
      desc: 'Un objet détecté est construit avec sa latitude et sa longitude. DistanceApprox donne sa distance à un point décrit par **deux nombres** (latitude, longitude) : sqrt([x1-x2]² + [y1-y2]²).',
      ops: [{ op: 'CreateDO', sig: 'Float x Float -> DO' }, { op: 'Lat', sig: 'DO -> Float' }, { op: 'Lng', sig: 'DO -> Float' }, { op: 'DistanceApprox', sig: 'DO x Float x Float -> Float' }],
      cover: { ops: ['Lat', 'Lng', 'DistanceApprox'], ctors: ['CreateDO'] },
      starter: J('Lat(CreateDO(lat, lng)) = lat', 'Lng(CreateDO(lat, lng)) = lng', 'DistanceApprox('),
      tests: [{ term: 'Lat(CreateDO(10, 20))', expect: '10' }, { term: 'Lng(CreateDO(10, 20))', expect: '20' }, { term: 'DistanceApprox(CreateDO(3, 4), 0, 0)', expect: '5' }, { term: 'DistanceApprox(CreateDO(10, 20), 10, 14)', expect: '6' }],
      solution: DETECTED, traceTerm: 'DistanceApprox(CreateDO(3, 4), 0, 0)',
      derivation: J('DistanceApprox(CreateDO(3, 4), 0, 0)', '= sqrt((3 - 0)² + (4 - 0)²)', '= 5'),
      hints: ['Deux arguments de l\'opération sont donnés dans le sujet : `… X … X FLOAT`. Il en manque deux.'],
      notes: ['Le sujet nomme les opérations Lat et Lng dans la signature, mais Latitude et Longitude dans les axiomes. Choisis un nom et garde-le partout.'],
    },
    {
      id: 'radar', title: 'Module Radar', src: 'Final A17, A.3', level: 3,
      sort: 'MR', refs: ['DO', 'Float', 'Integer'], constants: [],
      desc: 'Un radar a une position et un ensemble d\'objets détectés. Il est créé vide, Add ajoute un objet, Size les compte. ONT(m, n) rend un radar qui ne garde que les objets à une distance **strictement inférieure** à n. Les opérations de Detected Object sont utilisables.',
      ops: [{ op: 'Create', sig: 'Float x Float -> MR' }, { op: 'Add', sig: 'MR x DO -> MR' }, { op: 'LatMR', sig: 'MR -> Float', given: true }, { op: 'LngMR', sig: 'MR -> Float', given: true }, { op: 'ONT', sig: 'MR x Float -> MR' }, { op: 'Size', sig: 'MR -> Integer' }],
      given: J('LatMR(Create(lt, lg)) = lt', 'LatMR(Add(m, do)) = LatMR(m)', 'LngMR(Create(lt, lg)) = lg', 'LngMR(Add(m, do)) = LngMR(m)', 'ONT(Create(lt, lg), n) = Create(lt, lg)'),
      library: DETECTED, cover: { ops: ['ONT', 'Size'], ctors: ['Create', 'Add'] },
      starter: J('Size(Create(lt, lg)) = ', 'ONT(Add(m, do), n) = '),
      tests: [
        { term: 'Size(Create(0, 0))', expect: '0' }, { term: 'Size(' + radar(30, 20, 80) + ')', expect: '3' },
        { term: 'ONT(' + radar(30, 20, 80) + ', 40)', expect: radar(30, 20) }, { term: 'ONT(' + radar(40) + ', 40)', expect: 'Create(0, 0)' },
        { term: 'Size(ONT(' + radar(90, 80) + ', 40))', expect: '0' },
      ],
      solution: J('Size(Create(lt, lg)) = 0', 'Size(Add(m, do)) = Size(m) + 1', 'ONT(Add(m, do), n) = if DistanceApprox(do, LatMR(m), LngMR(m)) < n then Add(ONT(m, n), do) else ONT(m, n)'),
      traceTerm: 'ONT(' + radar(30, 20, 80) + ', 40)',
      derivation: J('ONT({obj300, obj200, obj800}, 400)', '= ONT(Add({obj300, obj200}, obj800), 400)', '    800 < 400 est faux : obj800 est écarté', '= ONT({obj300, obj200}, 400)', '= ONT(Add({obj300}, obj200), 400)', '    200 < 400 : obj200 est gardé', '= Add(ONT({obj300}, 400), obj200)', '    300 < 400 : obj300 est gardé', '= Add(Add(ONT(Create(lt, lg), 400), obj300), obj200)', '= Add(Add(Create(lt, lg), obj300), obj200)', '= {obj300, obj200}'),
      hints: ['ONT est un constructeur **secondaire** : il rend un MR, reconstruit avec Create et Add.', 'La distance se calcule depuis la position du radar : `LatMR(m)`, `LngMR(m)`.', 'Même forme que Tail : si l\'objet est gardé, `Add(ONT(m, n), do)` ; sinon on l\'oublie.'],
      notes: ['« Strictement inférieure » : un objet à 400 m pile est écarté.', 'Add ne vérifie pas les doublons ici ; si tu lis « ensemble » au sens strict, dis-le et ajoute la condition.'],
    },
    {
      id: 'secteur', title: 'Le secteur aérien', src: 'Cours 5', level: 3,
      sort: 'Sector', refs: ['Integer', 'Boolean', 'String'], constants: ['Create', 'NoHeight'],
      desc: 'Un secteur contient des avions (indicatif cs, altitude h). Put ajoute sans vérifier. InSpace dit si un avion est là, Occupied si une altitude est à moins de 300 m d\'un avion présent, Lookup donne l\'altitude d\'un avion (NoHeight s\'il est absent).',
      ops: [{ op: 'Create', sig: '-> Sector', given: true }, { op: 'Put', sig: 'Sector x String x Integer -> Sector' }, { op: 'InSpace', sig: 'Sector x String -> Boolean' }, { op: 'Occupied', sig: 'Sector x Integer -> Boolean' }, { op: 'Lookup', sig: 'Sector x String -> Integer' }],
      cover: { ops: ['InSpace', 'Occupied', 'Lookup'], ctors: ['Create', 'Put'] },
      starter: 'InSpace(Create, cs) = ',
      tests: [
        { term: 'InSpace(Create, "AF1")', expect: 'false' }, { term: 'InSpace(Put(Put(Create, "AF1", 9000), "BA2", 8000), "AF1")', expect: 'true' },
        { term: 'Occupied(Create, 9000)', expect: 'false' }, { term: 'Occupied(Put(Create, "AF1", 9000), 9200)', expect: 'true' }, { term: 'Occupied(Put(Create, "AF1", 9000), 8800)', expect: 'true' }, { term: 'Occupied(Put(Create, "AF1", 9000), 9400)', expect: 'false' },
        { term: 'Lookup(Put(Put(Create, "AF1", 9000), "BA2", 8000), "AF1")', expect: '9000' }, { term: 'Lookup(Create, "AF1")', expect: 'NoHeight' },
      ],
      solution: J('InSpace(Create, cs) = false', 'InSpace(Put(s, cs1, h1), cs) = if cs = cs1 then true else InSpace(s, cs)', 'Occupied(Create, h) = false', 'Occupied(Put(s, cs1, h1), h) = if abs(h1 - h) < 300 then true else Occupied(s, h)', 'Lookup(Create, cs) = NoHeight', 'Lookup(Put(s, cs1, h1), cs) = if cs = cs1 then h1 else Lookup(s, cs)'),
      traceTerm: 'Lookup(Put(Put(Create, "AF1", 9000), "BA2", 8000), "AF1")',
      derivation: J('Lookup({AF1:9000, BA2:8000}, "AF1")', '= Lookup(Put({AF1:9000}, "BA2", 8000), "AF1")', '    "BA2" ≠ "AF1"', '= Lookup(Put(Create, "AF1", 9000), "AF1")', '= 9000'),
      hints: ['Trois fois la même forme : cas vide, puis « est-ce le dernier ajouté ? sinon, on cherche dans le reste ».', '`abs( )` est compris.'],
      notes: ['Dans le cours, `Enter` ajoute les vérifications (avion déjà présent, altitude occupée) avant d\'appeler Put : Put est le constructeur primaire, Enter le constructeur secondaire.'],
    },
    {
      id: 'equipage', title: 'L\'équipage d\'une mission', src: 'Sujet blanc 1', level: 3,
      sort: 'Eq', refs: ['String', 'Integer', 'Boolean'], constants: ['CreerEq'],
      desc: 'Un équipage est créé vide. Affecter ajoute un membre (nom, ancienneté en années). Effectif compte les membres, EstAbord dit si un nom est présent, Veterans(eq, n) rend l\'équipage qui ne garde que les membres ayant **au moins** n années.',
      ops: [{ op: 'CreerEq', sig: '-> Eq' }, { op: 'Affecter', sig: 'Eq x String x Integer -> Eq' }, { op: 'Effectif', sig: 'Eq -> Integer' }, { op: 'EstAbord', sig: 'Eq x String -> Boolean' }, { op: 'Veterans', sig: 'Eq x Integer -> Eq' }],
      cover: { ops: ['Effectif', 'EstAbord', 'Veterans'], ctors: ['CreerEq', 'Affecter'] },
      starter: '',
      tests: [
        { term: 'Effectif(CreerEq)', expect: '0' }, { term: 'Effectif(Affecter(Affecter(CreerEq, "Ada", 12), "Lin", 3))', expect: '2' },
        { term: 'EstAbord(Affecter(Affecter(CreerEq, "Ada", 12), "Lin", 3), "Ada")', expect: 'true' }, { term: 'EstAbord(CreerEq, "Ada")', expect: 'false' },
        { term: 'Veterans(Affecter(Affecter(Affecter(CreerEq, "Ada", 12), "Lin", 3), "Zoé", 10), 10)', expect: 'Affecter(Affecter(CreerEq, "Ada", 12), "Zoé", 10)' }, { term: 'Veterans(CreerEq, 5)', expect: 'CreerEq' },
      ],
      solution: J('Effectif(CreerEq) = 0', 'Effectif(Affecter(eq, nom, a)) = Effectif(eq) + 1', 'EstAbord(CreerEq, n) = false', 'EstAbord(Affecter(eq, nom, a), n) = if nom = n then true else EstAbord(eq, n)', 'Veterans(CreerEq, n) = CreerEq', 'Veterans(Affecter(eq, nom, a), n) = if a >= n then Affecter(Veterans(eq, n), nom, a) else Veterans(eq, n)'),
      traceTerm: 'Veterans(Affecter(Affecter(Affecter(CreerEq, "Ada", 12), "Lin", 3), "Zoé", 10), 10)',
      derivation: J('Veterans({Ada:12, Lin:3, Zoé:10}, 10)', '= Veterans(Affecter({Ada:12, Lin:3}, "Zoé", 10), 10)', '    10 ≥ 10 : Zoé est gardée', '= Affecter(Veterans({Ada:12, Lin:3}, 10), "Zoé", 10)', '    3 ≥ 10 est faux : Lin est écarté', '= Affecter(Veterans({Ada:12}, 10), "Zoé", 10)', '    12 ≥ 10 : Ada est gardée', '= Affecter(Affecter(Veterans(CréerEq, 10), "Ada", 12), "Zoé", 10)', '= Affecter(Affecter(CréerEq, "Ada", 12), "Zoé", 10)', '= {Ada:12, Zoé:10}'),
      hints: ['Veterans a exactement la forme d\'ONT.', '« Au moins » : `>=`.'],
      notes: ['Trois formes couvrent tous les sujets vus : compter (+1), chercher (vrai ou continuer), filtrer (garder ou oublier).'],
    },
    {
      id: 'caisse', title: 'Article et Panier', src: 'Sujet blanc 2', level: 3,
      sort: 'Pn', refs: ['Float', 'Integer', 'String', 'Boolean'], constants: ['PanierVide'],
      desc: 'Un panier est créé vide. Ajouter y met un article : un nom, un prix unitaire, une quantité. Total donne le montant, Contient cherche un nom, Retirer enlève l\'article portant ce nom (sans effet s\'il est absent). Ajouter une quantité nulle ou négative rend l\'erreur QuantiteInvalide au calcul du Total.',
      ops: [{ op: 'PanierVide', sig: '-> Pn' }, { op: 'Ajouter', sig: 'Pn x String x Float x Integer -> Pn' }, { op: 'Total', sig: 'Pn -> Float' }, { op: 'Contient', sig: 'Pn x String -> Boolean' }, { op: 'Retirer', sig: 'Pn x String -> Pn' }],
      cover: { ops: ['Total', 'Contient', 'Retirer'], ctors: ['PanierVide', 'Ajouter'] },
      starter: '',
      tests: [
        { term: 'Total(PanierVide)', expect: '0' }, { term: 'Total(Ajouter(Ajouter(PanierVide, "café", 1.5, 2), "thé", 3, 1))', expect: '6' }, { term: 'Total(Ajouter(PanierVide, "café", 1.5, 0))', expect: '!QuantiteInvalide' },
        { term: 'Contient(Ajouter(Ajouter(PanierVide, "café", 1.5, 2), "thé", 3, 1), "café")', expect: 'true' }, { term: 'Contient(PanierVide, "café")', expect: 'false' },
        { term: 'Retirer(Ajouter(Ajouter(PanierVide, "café", 1.5, 2), "thé", 3, 1), "café")', expect: 'Ajouter(PanierVide, "thé", 3, 1)' }, { term: 'Retirer(Ajouter(PanierVide, "thé", 3, 1), "café")', expect: 'Ajouter(PanierVide, "thé", 3, 1)' },
      ],
      solution: J('Total(PanierVide) = 0', 'Total(Ajouter(p, nom, prix, q)) = if q <= 0 then !QuantiteInvalide else Total(p) + prix * q', 'Contient(PanierVide, n) = false', 'Contient(Ajouter(p, nom, prix, q), n) = if nom = n then true else Contient(p, n)', 'Retirer(PanierVide, n) = PanierVide', 'Retirer(Ajouter(p, nom, prix, q), n) = if nom = n then p else Ajouter(Retirer(p, n), nom, prix, q)'),
      traceTerm: 'Retirer(Ajouter(Ajouter(PanierVide, "café", 1.5, 2), "thé", 3, 1), "café")',
      derivation: J('Retirer({café, thé}, "café")', '= Retirer(Ajouter({café}, "thé", 3, 1), "café")', '    "thé" ≠ "café" : on garde le thé et on cherche dans le reste', '= Ajouter(Retirer({café}, "café"), "thé", 3, 1)', '= Ajouter(Retirer(Ajouter(PanierVide, "café", 1.5, 2), "café"), "thé", 3, 1)', '    "café" = "café" : on rend le reste', '= Ajouter(PanierVide, "thé", 3, 1)', '= {thé}'),
      hints: ['Retirer : si c\'est le bon nom, on rend `p` ; sinon on **reconstruit** avec Ajouter autour de l\'appel récursif.'],
      notes: ['Oublier de reconstruire (`else Retirer(p, n)`) vide le panier : c\'est l\'erreur la plus fréquente sur ce type d\'axiome.'],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
