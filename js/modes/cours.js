/**
 * cours.js — Chapitres et QCM (#cours), questions de cours à rédiger (#fiches).
 *
 * Fiches : l'élève rédige, compare au modèle, coche les points présents. Le niveau
 * (boîte 0 à 4) monte à partir de 75 % des points et retombe à 0 sous 40 %.
 * Délais courts (0, 1, 2, 4, 6 jours) car l'examen est proche.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const { h, p, append, pct } = SR.util;
  const PART = { A: 'Spécifier', B: 'Implémenter', C: 'Maintenance et évolution' };
  const DELAY = [0, 1, 2, 4, 6];
  const DAY = 86400000;
  SR.modes = SR.modes || {};

  function chapters(view) {
    append(view, [
      SR.ui.head('Cours', 'Quinze chapitres, rangés comme le final. Chacun se termine par un QCM.'),
      ['A', 'B', 'C'].map((k) => h('section', { class: 'level' }, h('h2', null, k + '. ' + PART[k]),
        h('ul', { class: 'exo-list part-' + k }, SR.data.cours.filter((c) => c.part === k).map((c) => {
          const quiz = SR.store.state.quiz[c.id];
          return h('li', null, h('a', { href: '#cours--' + c.id }, h('span', { class: 'exo-title' }, c.title), h('span', { class: 'exo-src' }, c.src),
            h('span', { class: 'exo-score' + (quiz >= 1 ? ' is-ok' : '') }, quiz === undefined ? (SR.store.state.read[c.id] ? 'Lu' : 'À lire') : 'QCM ' + pct(quiz) + ' %')));
        })))),
    ]);
  }

  function quiz(c) {
    const box = h('section', { class: 'sheet quiz' });
    const start = () => {
      let answered = 0;
      let right = 0;
      const end = h('div', { 'aria-live': 'polite' });
      const onAnswer = (ok) => {
        answered += 1;
        right += ok ? 1 : 0;
        if (answered < c.qcm.length) return;
        const score = right / c.qcm.length;
        SR.store.update((s) => { s.quiz[c.id] = Math.max(s.quiz[c.id] || 0, score); });
        end.replaceChildren(h('p', { class: 'verdict ' + (score === 1 ? 'is-ok' : 'is-todo') }, right + ' sur ' + c.qcm.length + '.'), h('button', { type: 'button', class: 'btn', onclick: start }, 'Refaire le QCM'));
      };
      box.replaceChildren(h('h2', null, 'QCM'), ...SR.util.shuffle(c.qcm).map((q) => SR.ui.mcq({ ...q, onAnswer })), end);
    };
    start();
    return box;
  }

  SR.modes.cours = (view, id) => {
    const i = SR.data.cours.findIndex((c) => c.id === id);
    if (i < 0) { chapters(view); return; }
    const c = SR.data.cours[i];
    const next = SR.data.cours[i + 1];
    const cards = SR.data.fiches.filter((f) => f.ch === c.id);
    if (!SR.store.state.read[c.id]) SR.store.update((s) => { s.read[c.id] = true; });
    append(view, [
      SR.ui.head(c.title, c.lead, { href: '#cours', label: 'Tous les chapitres' }),
      h('article', { class: 'sheet lesson' }, h('p', { class: 'src' }, c.src), SR.ui.blocks(c.blocks, c.part === 'A' ? 'spec' : 'js')),
      quiz(c),
      h('div', { class: 'row next' },
        cards.length ? h('a', { class: 'btn primary', href: '#fiches--' + c.id }, 'Rédiger ' + (cards.length > 1 ? 'les ' + cards.length + ' questions' : 'la question') + ' de ce chapitre') : null,
        next ? h('a', { class: 'btn', href: '#cours--' + next.id }, 'Chapitre suivant : ' + next.title) : null),
    ]);
  };

  // ---------- Fiches ----------
  const card = (id) => SR.store.state.fiches[id] || {};
  const due = (list) => list.filter((f) => (card(f.id).due || 0) <= Date.now())
    .sort((a, b) => (card(a.id).box || 0) - (card(b.id).box || 0) || (b.src.startsWith('Final') ? 1 : 0) - (a.src.startsWith('Final') ? 1 : 0));

  function grade(f, ratio) {
    const box = ratio >= 0.75 ? Math.min(DELAY.length - 1, (card(f.id).box || 0) + 1) : ratio < 0.4 ? 0 : (card(f.id).box || 0);
    SR.store.update((s) => { s.fiches[f.id] = { box, due: Date.now() + DELAY[box] * DAY }; });
  }

  const MOTS_MIN = 12;
  function askCard(mount, f, next) {
    const ed = SR.ui.editor('Ta réponse', '', null, { prose: true, rows: 6, placeholder: 'Des phrases complètes, comme sur la copie' });
    const after = h('div', { class: 'stack', 'aria-live': 'polite' });
    const chapter = SR.data.cours.find((c) => c.id === f.ch);
    const enMission = !!mount.closest('.greffe') || root.location.hash.startsWith('#campagne');
    const show = h('button', { type: 'button', class: 'btn primary', onclick: () => {
      if (enMission && ed.value.trim().split(/\s+/).length < MOTS_MIN) { after.replaceChildren(SR.ui.note('info', 'Écris d\'abord', 'Au moins ' + MOTS_MIN + ' mots : c\'est en rédigeant que tu verras ce qui te manque.')); return; }
      show.disabled = true;
      let ratio = 0;
      after.replaceChildren(SR.ui.note('copy', 'Réponse modèle', f.model), SR.ui.rubric(f.pts, (r) => { ratio = r; }),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { grade(f, ratio); next(); } }, 'Valider et continuer')));
    } }, 'Comparer au modèle');
    mount.replaceChildren(h('p', { class: 'src' }, f.src, ' · ', h('a', { href: '#cours--' + chapter.id }, chapter.title)), h('p', { class: 'question', html: SR.util.rich(f.q) }), ed.el, h('div', { class: 'row' }, show), after);
  }

  SR.modes.fiches = (view, id) => {
    const chapter = SR.data.cours.find((c) => c.id === id);
    const pool = SR.data.fiches.filter((f) => !chapter || f.ch === chapter.id);
    const mount = h('section', { class: 'sheet' });
    const count = h('p', { class: 'small', 'aria-live': 'polite' });
    const queue = due(pool);
    let pos = 0;
    function next() {
      const left = queue.length - pos;
      count.textContent = left > 0 ? left + (left > 1 ? ' questions à rédiger' : ' question à rédiger') : '';
      if (left > 0) { askCard(mount, queue[pos++], next); return; }
      mount.replaceChildren(h('h2', null, 'Rien à revoir maintenant'), p('Chaque question réussie revient quelques jours plus tard. Tu peux aussi en reprendre une tout de suite.'),
        h('ul', { class: 'plain' }, pool.map((f) => h('li', null, h('button', { type: 'button', class: 'linkish', onclick: () => askCard(mount, f, next) }, f.q)))));
    }
    append(view, [
      SR.ui.head(chapter ? 'À rédiger : ' + chapter.title : 'Questions à rédiger', 'Écris ta réponse avant de regarder le modèle. C\'est la rédaction qui rapporte des points. Les questions tombées au final passent en premier.', chapter ? { href: '#cours--' + chapter.id, label: chapter.title } : null),
      count, mount,
    ]);
    next();
  };
})(window);
