/**
 * accueil.js — Page d'accueil : la copie du jour.
 *
 * Reprend la forme du final (trois parties de 10 points). Chaque ligne montre les
 * points estimés d'après le travail fait ; la suggestion pointe vers la
 * compétence qui a le plus de points à gagner.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const { h, p, append, points } = SR.util;
  const EXAM = new Date(2027, 0, 12, 8);
  const PART = { A: 'Spécifier', B: 'Implémenter', C: 'Maintenance et évolution' };
  const PLAN = [
    ['1er janvier', 'Partie A : cours, puis ABNF jusqu\'à zOrga'],
    ['2 janvier', 'Spécifications algébriques, puis partie B'],
    ['3 janvier', 'Partie C : tests Jasmine, licences, dette technique'],
    ['6 janvier', 'Séance de questions en cours : apporte tes points de blocage'],
    ['8 et 9 janvier', 'Final A23 puis A17 en 2 heures, sujets blancs ensuite'],
    ['11 janvier', 'Relecture des fiches ratées, et rien de nouveau'],
  ];
  SR.modes = SR.modes || {};

  /** Premier exercice non réussi (ou premier chapitre non maîtrisé) d'une compétence. */
  function step(c) {
    const st = SR.store.state;
    if (c.id === 'cours') {
      const ch = SR.data.cours.find((x) => x.part === c.part && !(st.quiz[x.id] >= 0.8));
      if (ch) return { href: '#cours--' + ch.id, label: 'Chapitre : ' + ch.title };
      const card = SR.data.fiches.find((f) => ((st.fiches[f.id] || {}).box || 0) < 3 && SR.data.cours.find((x) => x.id === f.ch).part === c.part);
      return { href: '#fiches' + (card ? '--' + card.ch : ''), label: 'Questions à rédiger' };
    }
    if (c.id === 'lire') return { href: '#lire', label: 'Lire du code' };
    const exo = SR.data[c.id].find((x) => ((st[c.id][x.id] || {}).best || 0) < 1);
    return exo ? { href: c.href + '--' + exo.id, label: c.label + ' : ' + exo.title } : { href: c.href, label: c.label };
  }

  function lane(part, comps) {
    const got = comps.reduce((a, c) => a + c.max * c.value, 0);
    return h('section', { class: 'lane part-' + part, 'aria-labelledby': 'lane-' + part },
      h('h2', { id: 'lane-' + part }, h('span', { class: 'letter', 'aria-hidden': 'true' }, part), PART[part]),
      h('ul', null, comps.map((c) => h('li', null, h('a', { href: c.href }, c.label),
        SR.ui.meter(c.value, points(c.max * c.value) + ' points sur ' + c.max), h('span', { class: 'num' }, points(c.max * c.value) + ' / ' + c.max)))),
      h('p', { class: 'lane-total' }, points(got), h('small', null, ' / 10')));
  }

  SR.modes.accueil = (view) => {
    const comps = SR.store.components();
    const total = comps.reduce((a, c) => a + c.max * c.value, 0);
    const target = comps.slice().sort((a, b) => b.max * (1 - b.value) - a.max * (1 - a.value))[0];
    const next = step(target);
    const days = SR.util.daysUntil(EXAM);
    let sure = false;
    const reset = h('button', { type: 'button', class: 'linkish', onclick: () => {
      if (!sure) { sure = true; reset.textContent = 'Confirmer : effacer toute ma progression'; return; }
      SR.store.reset();
      SR.app.route();
    } }, 'Effacer ma progression');
    append(view, [SR.jeu.banniere(),
      h('header', { class: 'cover' },
        h('div', null, h('h1', null, 'GL02, le final sur trente points'),
          h('p', { class: 'lead' }, 'Mardi 12 janvier 2027, de 8 h à 10 h, sans document. ' + (days > 1 ? 'Dans ' + days + ' jours.' : days === 1 ? 'C\'est demain.' : days === 0 ? 'C\'est aujourd\'hui.' : 'L\'épreuve est passée.')),
          h('p', null, h('a', { class: 'btn primary', href: next.href }, next.label)),
          h('p', { class: 'small' }, 'C\'est là qu\'il te reste le plus de points à gagner.')),
        h('div', { class: 'grade' }, h('span', { class: 'grade-num' }, points(total)), h('span', { class: 'grade-max' }, 'sur 30'), h('span', { class: 'small' }, 'Estimation d\'après ton travail ici'))),
      h('div', { class: 'copy' }, ['A', 'B', 'C'].map((k) => lane(k, comps.filter((c) => c.part === k)))),
      h('div', { class: 'split' },
        h('section', { class: 'sheet' }, h('h2', null, 'Programme conseillé'), h('dl', { class: 'plan' }, PLAN.map(([d, t]) => [h('dt', null, d), h('dd', null, t)]))),
        h('section', { class: 'sheet' }, h('h2', null, 'Le sujet, tel qu\'il tombe'),
          SR.ui.list(['Une grammaire **ABNF** à écrire d\'après deux exemples.', 'Deux **types abstraits** liés : signatures, axiomes, déroulé.', 'Un module Node : que rend `require` ?', '`map`, `filter`, `reduce` sur un petit tableau.', 'Une suite de **tests** à compléter.', 'Une **licence**, git ou SVN, la dette technique, la recette ou les tickets.']),
          p('D\'après les finals A17 et A23, les deux seules annales disponibles.', 'small'),
          h('p', null, h('a', { class: 'btn', href: '#examen' }, 'Voir les sujets')))),
      h('p', { class: 'small foot' }, 'La progression reste dans ce navigateur. ', reset),
    ]);
  };
})(window);
