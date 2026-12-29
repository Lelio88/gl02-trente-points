/**
 * abnf-exos.js — Exercices de grammaires ABNF, du plus simple au niveau examen.
 *
 * Chaque exercice : { id, title, src, level (1 à 3), brief, ok, ko, starter, hints, solution, notes }.
 * ok / ko : textes que la grammaire doit accepter ou refuser. Le corrigé de
 * chaque exercice est rejoué sur ces textes par tests/data.test.js.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.data = SR.data || {};
  const J = (...l) => l.join('\n');

  const EXPR_KO = [{ name: 'opérateur sans second terme', t: 'a+' }, { name: 'parenthèse non fermée', t: '(a+b' }, { name: 'deux termes sans opérateur', t: 'ab' }];

  SR.data.abnf = [
    {
      id: 'date', title: 'Une date JJ/MM/AAAA', src: 'Échauffement', level: 1,
      brief: ['Écris la règle `date` pour des dates comme `12/01/2027`. Deux chiffres, deux chiffres, quatre chiffres.', 'On ne demande que la **syntaxe** : `45/99/2027` est accepté, c\'est la sémantique qui le refuserait.'],
      ok: [{ name: '12/01/2027', t: '12/01/2027' }, { name: '45/99/2027 (syntaxe seule)', t: '45/99/2027' }],
      ko: [{ name: 'un seul chiffre pour le jour', t: '1/01/2027' }, { name: 'année sur deux chiffres', t: '12/01/27' }, { name: 'tirets', t: '12-01-2027' }],
      starter: 'date = ', hints: ['`2DIGIT` veut dire « exactement deux chiffres ».', 'Un caractère fixe s\'écrit entre guillemets : `"/"`.'],
      solution: 'date = 2DIGIT "/" 2DIGIT "/" 4DIGIT',
      notes: ['`nRègle` répète exactement n fois. `n*mRègle` donne un minimum et un maximum.'],
    },
    {
      id: 'heure', title: 'Une heure, secondes facultatives', src: 'Échauffement', level: 1,
      brief: ['Accepte `08:30` et `08:30:15`. Les secondes sont **facultatives**.'],
      ok: [{ name: '08:30', t: '08:30' }, { name: '08:30:15', t: '08:30:15' }],
      ko: [{ name: 'deux-points final', t: '08:30:' }, { name: 'heure seule', t: '08' }, { name: 'quatre groupes', t: '08:30:15:20' }],
      starter: 'heure = ', hints: ['Les crochets `[ ]` rendent leur contenu facultatif.', 'Le `:` doit être facultatif **avec** les secondes, pas à part.'],
      solution: 'heure = 2DIGIT ":" 2DIGIT [":" 2DIGIT]',
      notes: ['`[x]` équivaut à `*1x`. L\'erreur classique est `[":"] [2DIGIT]`, qui accepterait `08:30:`.'],
    },
    {
      id: 'ident', title: 'Un identifiant', src: 'Échauffement', level: 1,
      brief: ['Un identifiant commence par une lettre, puis contient autant de lettres, chiffres ou tirets qu\'on veut : `a`, `poste-12`, `XJR88`.'],
      ok: [{ name: 'a', t: 'a' }, { name: 'poste-12', t: 'poste-12' }, { name: 'XJR88', t: 'XJR88' }],
      ko: [{ name: 'commence par un chiffre', t: '1poste' }, { name: 'contient une espace', t: 'poste 12' }, { name: 'vide', t: '' }],
      starter: 'identifiant = ', hints: ['`*( … )` répète un groupe de zéro à l\'infini.', 'Sans parenthèses, `*ALPHA / DIGIT` se lit `(*ALPHA) / DIGIT` : l\'alternative est l\'opérateur le moins prioritaire.'],
      solution: 'identifiant = ALPHA *(ALPHA / DIGIT / "-")',
      notes: ['Priorité, de la plus forte à la plus faible : nom et valeur, répétition, groupe, concaténation, alternative.'],
    },
    {
      id: 'poi', title: 'Liste de points d\'intérêt (VPF)', src: 'TP8', level: 2,
      brief: ['Le format VPF du TP décrit des lieux. Chaque bloc va de `START_POI` à `END_POI`, avec un nom, des coordonnées et **zéro ou plusieurs** notes de 0 à 5. Le fichier se termine par `$$`.', 'Un fichier sans aucun lieu (juste `$$`) est valide.'],
      ok: [
        { name: 'deux lieux', t: J('START_POI', "name: Café d'Albert", 'latlng: 48.857735;2.394987', 'note: 3', 'note: 5', 'END_POI', 'START_POI', 'name: Le Sud', 'latlng: -48.8;-2.3', 'END_POI', '$$') },
        { name: 'fichier vide', t: '$$' },
      ],
      ko: [
        { name: 'note à 7', t: J('START_POI', 'name: Le Sud', 'latlng: 48.8;2.3', 'note: 7', 'END_POI', '$$') },
        { name: 'pas de coordonnées', t: J('START_POI', 'name: Le Sud', 'END_POI', '$$') },
        { name: 'pas de $$ final', t: J('START_POI', 'name: Le Sud', 'latlng: 48.8;2.3', 'END_POI') },
      ],
      starter: J('liste-poi = ', 'poi       = '),
      hints: ['Commence par la règle la plus grande, puis nomme chaque morceau : liste, poi, name, latlng, note.', '« De 0 à 5 » s\'écrit avec un intervalle : `%x30-35`.', 'Le signe moins est facultatif : `["-"]`.'],
      solution: J('liste-poi  = *(poi CRLF) "$$"', 'poi        = "START_POI" CRLF nom CRLF latlng CRLF *(note CRLF) "END_POI"', 'nom        = "name: " 1*(VCHAR / WSP)', 'latlng     = "latlng: " coordonnee ";" coordonnee', 'coordonnee = ["-"] 1*3DIGIT "." 1*DIGIT', 'note       = "note: " %x30-35'),
      notes: ['`%x30-35` : les codes ASCII des chiffres 0 à 5. `("0" / "1" / "2" / "3" / "4" / "5")` marche aussi.'],
    },
    {
      id: 'expr', title: 'Expressions arithmétiques', src: 'TD4', level: 2,
      brief: ['Traduis en ABNF la grammaire non ambiguë du TD : `E → E+T | T`, `T → T*F | F`, `F → (E) | a | b | c`.', 'Sans espaces dans les expressions : `a+b*c`, `(a+b)*c`.'],
      ok: [{ name: 'a+b*c', t: 'a+b*c' }, { name: '(a+b)*c', t: '(a+b)*c' }, { name: 'a', t: 'a' }, { name: '((a))*b+c', t: '((a))*b+c' }],
      ko: EXPR_KO,
      starter: J('expr    = ', 'terme   = ', 'facteur = '),
      hints: ['« Un terme, puis zéro ou plusieurs fois + et un terme » s\'écrit `terme *("+" terme)`.', 'La récursion passe par le facteur : `"(" expr ")"`.'],
      solution: J('expr    = terme *("+" terme)', 'terme   = facteur *("*" facteur)', 'facteur = "(" expr ")" / "a" / "b" / "c"'),
      notes: ['Un étage par niveau de priorité : `+` en haut, `*` en dessous. C\'est ce qui rend la grammaire non ambiguë et respecte l\'ordre de calcul.', 'La version récursive `expr = expr "+" terme / terme` est aussi acceptée ici.'],
    },
    {
      id: 'recette', title: 'Répare la fiche recette', src: 'TD4', level: 2,
      brief: ['Cette grammaire proposée en TD ne reconnaît pas la fiche d\'exemple. Le TD annonce 6 erreurs. Trouve-les et corrige-les.', 'Regarde la fiche à accepter caractère par caractère : les espaces comptent.'],
      ok: [{ name: 'pâte à crêpes', t: J('Pâte à crêpes, pour 8 personnes', 'Par Cuistot12', 'Ingrédients :', 'farine : 250 g', 'lait : 1/2 l', 'oeufs : 3', 'huile : 1 c.s.', 'Préparation', "* Versez la farine dans un bol.", "* Ajouter l'huile et un peu de lait.") }],
      ko: [
        { name: 'sans ingrédients', t: J('Pâte à crêpes, pour 8 personnes', 'Par Cuistot12', 'Préparation', '* Versez la farine.') },
        { name: 'sans auteur', t: J('Pâte à crêpes, pour 8 personnes', 'Ingrédients :', 'oeufs : 3', 'Préparation', '* Versez.') },
      ],
      starter: J('Recette     = Titre CRLF Auteur CRLF Préparation', 'Titre       = TEXT "," WSP "pour" WSP 1*DIGIT "personnes"', 'Auteur      = "Par" WSP 1*ALPHA', 'Ingrédients = "Ingrédients :" CRLF 1*Item CRLF', 'Item        = TEXT WSP ":" WSP Quantité Unité', 'Quantité    = 1*DIGIT', 'Unité       = "c.s." / "c.c." / "l" / "g"', 'Préparation = "Préparation :" CRLF 1*Etape', 'Etape       = "*" TEXT CRLF', 'TEXT        = 1*(WSP / VCHAR)'),
      hints: ['La règle Ingrédients existe : est-elle utilisée ?', '« Cuistot12 » contient des chiffres, « 1/2 » une barre, « oeufs : 3 » n\'a pas d\'unité.', 'Les ingrédients sont chacun sur leur ligne : où doit être le CRLF ?', 'Entre « 8 » et « personnes », entre « 250 » et « g » : il y a une espace.'],
      solution: J('Recette     = Titre CRLF Auteur CRLF Ingrédients Préparation', 'Titre       = TEXT "," WSP "pour" WSP 1*DIGIT WSP "personnes"', 'Auteur      = "Par" WSP NOM', 'Ingrédients = "Ingrédients :" CRLF 1*(Item CRLF)', 'Item        = TEXT WSP ":" WSP Quantité [WSP Unité]', 'Quantité    = 1*DIGIT ["/" 1*DIGIT]', 'Unité       = "c.s." / "c.c." / "l" / "g"', 'Préparation = "Préparation" CRLF 1*Etape', 'Etape       = "*" TEXT CRLF', 'TEXT        = 1*(WSP / VCHAR)', 'NOM         = ALPHA *(ALPHA / "-" / DIGIT)'),
      notes: ['Les 6 erreurs du corrigé : Ingrédients oublié dans Recette ; auteur sans chiffres ; CRLF mal placé ; unité obligatoire ; fraction impossible ; « : » en trop après Préparation.', 'Le vérificateur en trouve deux de plus, absentes du corrigé du TD : l\'espace avant « personnes » et celle avant l\'unité.'],
    },
    {
      id: 'srt', title: 'Sous-titres .srt', src: 'TD4', level: 2,
      brief: ['Un sous-titre : un numéro, une ligne `début --> fin`, une ou deux lignes de texte, puis au moins une ligne vide. Un fichier en contient au moins un.', 'Un temps s\'écrit `00:00:20,000`.'],
      ok: [
        { name: 'deux sous-titres', t: J('1', '00:00:20,000 --> 00:00:24,400', "En réponse à l'augmentation de la criminalité", 'dans certains quartiers,', '', '2', '00:00:24,600 --> 00:00:27,800', 'Le gouvernement se félicite', '', '') },
        { name: 'un sous-titre d\'une ligne', t: J('12', '00:00:20,000 --> 00:00:24,400', 'Bonjour', '', '') },
      ],
      ko: [
        { name: 'point au lieu de la virgule', t: J('1', '00:00:20.000 --> 00:00:24.400', 'Bonjour', '', '') },
        { name: 'pas de texte', t: J('1', '00:00:20,000 --> 00:00:24,400', '', '') },
        { name: 'trois lignes de texte', t: J('1', '00:00:20,000 --> 00:00:24,400', 'Un', 'deux', 'trois', '', '') },
      ],
      starter: J('srt        = ', 'sous-titre = ', 'temps      = '),
      hints: ['« Une ou deux lignes » : `1*2( … )`.', 'Une ligne vide, c\'est un CRLF tout seul. La ligne de texte se termine déjà par le sien.'],
      solution: J('srt        = 1*sous-titre', 'sous-titre = 1*DIGIT CRLF temps WSP "-->" WSP temps CRLF contenu 1*CRLF', 'temps      = 2DIGIT ":" 2DIGIT ":" 2DIGIT "," 3DIGIT', 'contenu    = 1*2(texte CRLF)', 'texte      = 1*(WSP / VCHAR)'),
      notes: ['Avec `texte`, un temps faux comme `00:03:90,000` reste accepté : c\'est la limite entre syntaxe (ABNF) et sémantique (spécification algébrique).'],
    },
    {
      id: 'json', title: 'Un mini JSON', src: 'Cours 4', level: 2,
      brief: ['Un tableau entre crochets contenant des nombres, des chaînes ou d\'autres tableaux, séparés par `, ` (virgule et espace). Le tableau vide `[]` est valide.', 'Exemple : `[116, "abc", [943, 234], []]`.'],
      ok: [{ name: 'imbriqué', t: '[116, "abc", [943, 234], []]' }, { name: 'vide', t: '[]' }, { name: 'un seul élément', t: '["a"]' }],
      ko: [{ name: 'virgule finale', t: '[1, 2, ]' }, { name: 'crochet manquant', t: '[1, [2]' }, { name: 'chaîne non fermée', t: '["abc]' }],
      starter: J('tableau = ', 'valeur  = '),
      hints: ['Le motif « liste séparée » : `valeur *(", " valeur)`.', 'Toute la liste est facultative : mets-la entre crochets ABNF.', 'Le guillemet s\'écrit `DQUOTE` : impossible de l\'écrire entre guillemets.'],
      solution: J('tableau = "[" [valeur *(", " valeur)] "]"', 'valeur  = nombre / chaine / tableau', 'nombre  = 1*DIGIT', 'chaine  = DQUOTE *(ALPHA / DIGIT / SP) DQUOTE'),
      notes: ['Le motif `x *("," x)` revient à chaque examen. La virgule finale est interdite **par construction**.', '`valeur` et `tableau` s\'appellent l\'une l\'autre : cette récursion centrale est impossible avec une expression régulière.'],
    },
    {
      id: 'zorga', title: 'Le format zOrga', src: 'Final A23, A.2', level: 3,
      brief: [
        'Le format zOrga décrit une organisation : au moins un `Department`, qui contient des `Axis`, qui contiennent des `SubAxis`. Un SubAxis peut contenir d\'autres SubAxis, sans limite de profondeur.',
        'La date de création d\'un département est facultative. Un département peut être vide, un Axis peut n\'avoir aucun SubAxis.',
        'Propose la grammaire ABNF. L\'exemple 2 du sujet contient une coquille (`]:` au lieu de `];`), corrigée ici.',
      ],
      ok: [
        { name: 'COGIP_2023.zrg', t: J('zOrga[', 'Department(`Order`, creation: 20/09/23-16:19:27){', 'Axis(name: Accounting,', 'SubAxis[internal];', 'SubAxis[external#', 'SubAxis[EMEA];', 'SubAxis[America#', 'SubAxis[NorthAmerica];', 'SubAxis[SouthAmerica];', '];', '];', ')', 'Axis(name: Expertize)', 'Axis(name: Law,', 'SubAxis[Foreign Policy];', ')', '}', 'Department(`Sales`){', 'Axis(name: Marketing,', 'SubAxis[Innovation];', 'SubAxis[Digital];', ')', 'Axis(name: Law)', '}', 'Department(`Classified Affairs`){}', ']zOrga') },
        { name: 'COGIP_2024.zrg', t: J('zOrga[Department(`Sales`){', 'Axis(name: Marketing,', 'SubAxis[Innovation];', ')', '}', 'Department(`Order`, creation: 05/01/24-23:17:15){', 'Axis(name: Accounting,', 'SubAxis[internal];', 'SubAxis[EMEA];', 'SubAxis[America];', ')', '}', 'Department(`Law and Policies`){', 'Axis(name: Financial Law,', 'SubAxis[national];', 'SubAxis[international];', ')', 'Axis(name: Sales Law,', 'SubAxis[Commercial#', 'SubAxis[National Policy];', 'SubAxis[International#', 'SubAxis[Foreign Policy#', 'SubAxis[classified affairs];', '];', '];', '];', ')', '}]zOrga') },
        { name: 'un seul département vide', t: J('zOrga[', 'Department(`Sales`){}', ']zOrga') },
      ],
      ko: [
        { name: 'aucun département', t: J('zOrga[', ']zOrga') },
        { name: 'Axis hors d\'un département', t: J('zOrga[', 'Axis(name: Law)', ']zOrga') },
        { name: 'SubAxis directement dans un département', t: J('zOrga[', 'Department(`Sales`){', 'SubAxis[Digital];', '}', ']zOrga') },
        { name: 'date sans l\'heure', t: J('zOrga[', 'Department(`Sales`, creation: 20/09/23){}', ']zOrga') },
        { name: 'point-virgule oublié', t: J('zOrga[', 'Department(`Sales`){', 'Axis(name: Law,', 'SubAxis[Digital]', ')', '}', ']zOrga') },
      ],
      starter: J('zorga      = ', 'department = ', 'axis       = ', 'subaxis    = ', 'date       = '),
      hints: ['Une règle par unité du sujet, plus `date` et `nom`. Écris-les de la plus grande à la plus petite.', 'La récursion est dans `subaxis` : après le `#`, au moins un `subaxis`.', 'Les deux exemples ne mettent pas les retours à la ligne au même endroit (`zOrga[Department` et `}]zOrga`). Une règle `sep = *(WSP / CRLF)` règle le problème.', 'Attention à la virgule d\'Axis : elle n\'existe que s\'il y a des SubAxis.'],
      solution: J('zorga      = "zOrga[" sep 1*(department sep) "]zOrga"', 'department = "Department(`" nom "`" [", creation: " date] "){" sep *(axis sep) "}"', 'axis       = "Axis(name: " nom ["," sep 1*(subaxis sep)] ")"', 'subaxis    = "SubAxis[" nom ["#" sep 1*(subaxis sep)] "];"', 'date       = 2DIGIT "/" 2DIGIT "/" 2DIGIT "-" 2DIGIT ":" 2DIGIT ":" 2DIGIT', 'nom        = ALPHA *(ALPHA / DIGIT / SP)', 'sep        = *(WSP / CRLF)'),
      notes: ['Ce que le correcteur cherche : `1*` pour les départements, `[ ]` pour la date, la **récursion** de SubAxis, et la virgule d\'Axis liée à la présence de SubAxis.', 'Signale la coquille du sujet (`classified affairs]:`) en une phrase sur ta copie.'],
    },
    {
      id: 'fdff', title: 'Le format FDFF', src: 'Final A17, A.2', level: 3,
      brief: [
        'FDFF décrit qui peut ouvrir une porte. Un fichier contient des blocs `#GROUP:nom` (liste de membres) et `#ACCESS:nom` (règles), chacun fermé par `#`. Il faut **au moins un** bloc ACCESS.',
        'Règle d\'accès : `+personne:` ou `*groupe:` suivi d\'une période `début>>`, `>>fin` ou `début>>fin`.',
        'Exceptions : `IF condition [AND condition]`, puis `CLOSE` ou un autre IF, puis `ENDIF`. Variables : `%USER%`, `%TIME%`, `%TODAY%`, `%TODAY+1%`. La casse est ignorée.',
        'Attention : l\'exemple mélange deux formats de date, `2015-10-31` et `28-12-2018`.',
      ],
      ok: [
        { name: 'basement.fdff', t: J('#GROUP:g001', 'employee1', 'employee2', '#', '#ACCESS:1stdoor', '+accessManager2:2015-10-31=23h59s00UTC>>', '+staff01:>>2018-12-31=23h59s00UTC', '+visitor1:28-12-2018=11h59s0UTC>>2018-12-31=23h59s00UTC', '*g001:>>2018-07-31=11h59s00UTC', 'IF %USER% = g001', 'IF %TIME% > %TODAY%=20h30s00UTC AND %TIME% < %TODAY+1%08h30s00UTC', 'CLOSE', 'ENDIF', 'ENDIF', '#') },
        { name: 'parking.fdff', t: J('#ACCESS:mainEntrance', '+accessManager2:2015-10-31=23h59s00UTC>>', '*employeeWithCar:>>2018-12-31=23h59s00UTC', 'IF %TIME% > %TODAY%=21h00s00UTC AND %TIME% < %TODAY+1%08h00s00UTC', 'CLOSE', 'ENDIF', '#', '#ACCESS:emergencyEntrance', '+accessManager1:2015-10-31=23h59s00UTC>>', '#', '#GROUP:employeeWithCar', 'employee2', 'employee3', 'staff5', '#') },
        { name: 'période avec des variables', t: J('#ACCESS:lab', '+bob:%TODAY%>>%TODAY+1%', '#') },
      ],
      ko: [
        { name: 'aucun bloc ACCESS', t: J('#GROUP:g001', 'employee1', '#') },
        { name: 'IF sans ENDIF', t: J('#ACCESS:lab', '+bob:%TODAY%>>', 'IF %USER% = bob', 'CLOSE', '#') },
        { name: 'règle sans période', t: J('#ACCESS:lab', '+bob:', '#') },
        { name: 'bloc non fermé', t: J('#ACCESS:lab', '+bob:%TODAY%>>') },
      ],
      starter: J('fdff   = ', 'groupe = ', 'acces  = '),
      hints: ['« Au moins un ACCESS, à n\'importe quelle place » : `*groupe acces *(groupe / acces)`.', 'Pour la période, deux alternatives suffisent : `moment ">>" [moment] / ">>" moment`. Ainsi `>>` seul est refusé.', 'La règle `condition` s\'appelle elle-même : IF … puis `1*(condition / "CLOSE" CRLF)` puis ENDIF.', 'Le `=` entre `%TODAY%` et l\'heure est présent dans un exemple et absent dans l\'autre : il est facultatif.'],
      solution: J('fdff        = *groupe acces *(groupe / acces)', 'groupe      = "#GROUP:" nom CRLF 1*(nom CRLF) "#" [CRLF]', 'acces       = "#ACCESS:" nom CRLF 1*(regle CRLF / condition) "#" [CRLF]', 'regle       = ("+" / "*") nom ":" periode', 'periode     = moment ">>" [moment] / ">>" moment', 'moment      = date "=" heure / jour [["="] heure]', 'jour        = "%TODAY%" / "%TODAY+1%"', 'date        = 4DIGIT "-" 2DIGIT "-" 2DIGIT / 2DIGIT "-" 2DIGIT "-" 4DIGIT', 'heure       = 1*2DIGIT "h" 1*2DIGIT "s" 1*2DIGIT "UTC"', 'condition   = "IF " comparaison *(" AND " comparaison) CRLF 1*(condition / "CLOSE" CRLF) "ENDIF" CRLF', 'comparaison = "%USER% = " nom / "%TIME% " (">" / "<") SP moment', 'nom         = 1*(ALPHA / DIGIT)'),
      notes: ['La casse ignorée ne demande rien : en ABNF, une chaîne entre guillemets est déjà insensible à la casse. Dis-le sur la copie, cela montre que tu connais la règle.', 'Le format de l\'heure est étrange (`23h59s00`), mais une grammaire décrit ce que l\'exemple montre, pas ce qu\'on aurait préféré.'],
    },
    {
      id: 'manifeste', title: 'Le format Manifeste', src: 'Sujet blanc 1', level: 3,
      brief: [
        'La SRASA décrit le contenu de ses fusées. Un manifeste commence par `MANIFEST identifiant` et se termine par `END`. Il contient **au moins un** étage.',
        'Étage : `STAGE nom {` … `}`. Il contient des caisses, éventuellement aucune. Une caisse s\'écrit `BOX nom (masse kg)` ; la masse peut avoir une partie décimale. Une caisse peut contenir d\'autres caisses entre `[` et `]`.',
        'Une étiquette facultative suit la masse : `fragile` ou `froid:` avec une température, parfois négative.',
      ],
      ok: [
        { name: 'manifeste complet', t: J('MANIFEST MADRE-2', 'STAGE bas {', 'BOX outils (12.5 kg)', 'BOX labo (80 kg) fragile [', 'BOX echantillons (3 kg) froid:-18', 'BOX verrerie (4.25 kg) fragile', ']', '}', 'STAGE haut {', '}', 'END') },
        { name: 'caisses imbriquées deux fois', t: J('MANIFEST M1', 'STAGE bas {', 'BOX a (3 kg) [', 'BOX b (2 kg) [', 'BOX c (1 kg) froid:4', ']', ']', '}', 'END') },
      ],
      ko: [
        { name: 'aucun étage', t: J('MANIFEST M1', 'END') },
        { name: 'caisse hors d\'un étage', t: J('MANIFEST M1', 'BOX a (3 kg)', 'END') },
        { name: 'froid sans température', t: J('MANIFEST M1', 'STAGE bas {', 'BOX a (3 kg) froid', '}', 'END') },
        { name: 'crochet non fermé', t: J('MANIFEST M1', 'STAGE bas {', 'BOX a (3 kg) [', 'BOX b (1 kg)', '}', 'END') },
        { name: 'masse avec un point final', t: J('MANIFEST M1', 'STAGE bas {', 'BOX a (3. kg)', '}', 'END') },
      ],
      starter: J('manifeste = ', 'etage     = ', 'caisse    = '),
      hints: ['La caisse est récursive, comme le SubAxis de zOrga.', 'La partie décimale est facultative **avec** son point : `["." 1*DIGIT]`.', 'Les espaces devant l\'étiquette et devant `[` font partie du bloc facultatif.'],
      solution: J('manifeste = "MANIFEST " nom CRLF 1*etage "END"', 'etage     = "STAGE " nom " {" CRLF *caisse "}" CRLF', 'caisse    = "BOX " nom " (" masse " kg)" [SP etiquette] [contenu] CRLF', 'contenu   = " [" CRLF 1*caisse "]"', 'masse     = 1*DIGIT ["." 1*DIGIT]', 'etiquette = "fragile" / "froid:" ["-"] 1*DIGIT', 'nom       = ALPHA *(ALPHA / DIGIT / "-")'),
      notes: ['Même squelette que zOrga et FDFF : un fichier, une liste avec un minimum, un élément facultatif, une récursion.'],
    },
    {
      id: 'journal', title: 'Le journal de caisse', src: 'Sujet blanc 2', level: 3,
      brief: [
        'Une boutique exporte ses ventes. Chaque journée commence par `@` et une date `AAAA-MM-JJ`, suivie d\'au moins un ticket. Un fichier contient au moins une journée.',
        'Ticket : `T` et un numéro à 4 chiffres, `|`, une heure `HH:MM`, `|`, une liste d\'articles séparés par `; `, `|`, un moyen de paiement (`CB`, `ESP` ou `CHQ`).',
        'Article : une quantité, `x`, un nom, `@`, un prix avec exactement deux décimales. Une remise en pourcentage peut suivre, entre parenthèses : `(-10%)`.',
      ],
      ok: [
        { name: 'deux journées', t: J('@2027-01-08', 'T0001|09:05|2xCafé@1.20; 1xCroissant@1.10|CB', 'T0002|09:12|1xThé vert@3.50(-10%)|ESP', '@2027-01-09', 'T0003|10:00|3xCafé@1.20|CHQ') },
        { name: 'un seul ticket', t: J('@2027-01-08', 'T0001|09:05|1xCafé@1.20|CB') },
      ],
      ko: [
        { name: 'journée sans ticket', t: '@2027-01-08' },
        { name: 'prix à une décimale', t: J('@2027-01-08', 'T0001|09:05|1xCafé@1.2|CB') },
        { name: 'point-virgule final', t: J('@2027-01-08', 'T0001|09:05|1xCafé@1.20; |CB') },
        { name: 'paiement inconnu', t: J('@2027-01-08', 'T0001|09:05|1xCafé@1.20|BTC') },
        { name: 'ticket sans article', t: J('@2027-01-08', 'T0001|09:05||CB') },
      ],
      starter: J('journal = ', 'journee = ', 'ticket  = ', 'article = '),
      hints: ['La barre verticale est un caractère du format : elle s\'écrit `"|"`. L\'alternative ABNF, elle, s\'écrit `/`.', 'Liste séparée : `article *("; " article)`.', 'Si `nom` accepte tous les caractères visibles, il avale le `@` : limite-le aux lettres, chiffres et espaces.'],
      solution: J('journal  = 1*journee', 'journee  = "@" date CRLF 1*(ticket CRLF)', 'date     = 4DIGIT "-" 2DIGIT "-" 2DIGIT', 'ticket   = "T" 4DIGIT "|" 2DIGIT ":" 2DIGIT "|" article *("; " article) "|" paiement', 'article  = 1*DIGIT "x" nom "@" prix [remise]', 'prix     = 1*DIGIT "." 2DIGIT', 'remise   = "(-" 1*3DIGIT "%)"', 'paiement = "CB" / "ESP" / "CHQ"', 'nom      = lettre *(lettre / DIGIT / SP)', 'lettre   = ALPHA / %xC0-FF ; lettres accentuées'),
      notes: ['`ALPHA` ne couvre que A-Z et a-z. Pour « Café », il faut ajouter les lettres accentuées (`%xC0-FF`) ou prévenir que tu acceptes les accents, comme le cours l\'autorise pour VCHAR.'],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
