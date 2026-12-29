/**
 * examen.js — Sujets en temps réel : passation (2 h), correction, note sur 30.
 *
 * La copie en cours est gardée dans le stockage (state.draft) avec son heure de
 * début : recharger la page ne fait rien perdre et n'arrête pas le chronomètre.
 * À 0, le sujet reste ouvert et signale le dépassement ; il ne rend jamais la
 * copie tout seul. Les questions pratiques sont corrigées par les ateliers, les
 * questions de cours par l'élève avec les points de barème ; chaque note reste
 * modifiable, car aucun correcteur automatique ne lit une justification.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const { h, p, append, points } = SR.util;
  SR.modes = SR.modes || {};
  let ticking = null;

  const exo = (kind, id) => SR.data[kind].find((x) => x.id === id);
  const parts = (q) => (q.kind === 'texte' ? [] : [q.aussi, q.exo].filter(Boolean).map((id) => exo(q.kind, id)));
  const key = (part, q) => part.part + q.n;

  function choose(view) {
    const { exams, draft } = SR.store.state;
    append(view, [
      SR.ui.head('Sujets de 2 heures', 'Aucun document, 30 points, trois parties de 10. Fais les sujets sur papier si tu peux, puis recopie ici ce qui se vérifie tout seul.'),
      h('ul', { class: 'exam-list' }, SR.data.examens.map((e) => {
        const runs = exams[e.id] || [];
        const best = runs.reduce((m, r) => Math.max(m, r.score), 0);
        const open = draft && draft.id === e.id;
        return h('li', { class: 'sheet' }, h('h2', null, e.title), p(e.note),
          runs.length ? p('Meilleure note : **' + points(best) + ' sur 30**, en ' + runs.length + ' passage' + (runs.length > 1 ? 's' : '') + '.') : null,
          h('a', { class: 'btn primary', href: '#examen--' + e.id }, open ? 'Reprendre la copie' : 'Voir le sujet'));
      })),
      SR.ui.note('info', 'Barème', 'Les vrais sujets indiquent seulement 10 points par partie. Le détail par question est une estimation.'),
    ]);
  }

  // ---------- Énoncé et champs de réponse ----------
  function question(part, q, answers, save) {
    const k = key(part, q);
    const mine = answers[k] || {};
    const put = (field, value) => { mine[field] = value; save(k, mine); };
    const body = q.kind === 'texte'
      ? [q.code ? SR.util.code(q.code, 'js') : null, q.choices ? SR.ui.list(q.choices.map((c) => '`' + c + '`')) : null, SR.ui.editor('Ta réponse', mine.texte, (v) => put('texte', v), { prose: true, rows: 5 }).el]
      : parts(q).map((x) => {
        const a = SR.ateliers[q.kind];
        const f = a.fields(q.kind === 'adt' ? { ...x, starter: '' } : x, mine[x.id], (v) => put(x.id, v));
        return h('div', { class: 'bench' }, h('div', { class: 'brief' }, parts(q).length > 1 ? h('h3', null, x.title) : null, a.brief ? a.brief(x) : x.brief.map((s) => p(s)), examSide(q.kind, x)), h('div', { class: 'work' }, f.el));
      });
    const derive = q.kind === 'adt' ? SR.ui.editor('c) Ton déroulé', mine.texte, (v) => put('texte', v), { rows: 5 }).el : null;
    return h('section', { class: 'sheet question-box' }, h('header', { class: 'q-head' }, h('h3', null, part.part + '.' + q.n), h('span', null, q.pts + ' points, environ ' + q.minutes + ' min')), q.q.map((s) => p(s)), body, derive);
  }

  /** Côté énoncé pendant l'épreuve : on cache ce qui donnerait la réponse. */
  function examSide(kind, x) {
    if (kind === 'abnf') return x.ok.map((s, i) => h('details', { class: 'sample', open: i === 0 }, h('summary', null, s.name), SR.util.code(s.t, 'texte')));
    if (kind === 'spec') return null;
    if (kind === 'adt') return [h('ul', { class: 'ops' }, x.ops.map((o) => h('li', null, h('code', null, o.given ? o.op + ' : ' + o.sig : o.op + ' : …')))), x.given ? SR.util.code(x.given, 'spec') : null];
    return SR.ateliers[kind].side(x);
  }

  function clock(start, minutes) {
    const el = h('output', { class: 'clock', 'aria-label': 'Temps restant' });
    const tick = () => {
      const left = Math.round((start + minutes * 60000 - Date.now()) / 1000);
      const s = Math.abs(left);
      const two = (n) => String(n).padStart(2, '0');
      el.textContent = (left < 0 ? 'Dépassé de ' : '') + Math.floor(s / 3600) + ' h ' + two(Math.floor(s / 60) % 60) + ' min ' + two(s % 60) + ' s';
      el.classList.toggle('is-late', left < 600);
    };
    clearInterval(ticking);
    ticking = setInterval(() => (el.isConnected ? tick() : clearInterval(ticking)), 1000);
    tick();
    return el;
  }

  function sit(view, e) {
    const d = SR.store.state.draft;
    const answers = d.answers;
    const save = (k, v) => SR.store.update((s) => { s.draft.answers[k] = v; });
    let sure = false;
    const hand = h('button', { type: 'button', class: 'btn primary', onclick: () => {
      if (!sure) { sure = true; hand.textContent = 'Confirmer : rendre la copie'; return; }
      view.replaceChildren();
      correct(view, e, answers);
    } }, 'Rendre la copie');
    append(view, [
      SR.ui.head(e.title, null, { href: '#examen', label: 'Tous les sujets' }),
      h('div', { class: 'exam-bar' }, clock(d.start, e.minutes), hand),
      e.parts.map((part) => h('section', { class: 'exam-part part-' + part.part }, h('h2', null, part.part + ') ' + part.title + ' (10 points)'), part.questions.map((q) => question(part, q, answers, save)))),
      SR.store.saveFailed ? SR.ui.note('trap', 'Copie non enregistrée', 'Le navigateur refuse le stockage. Ne recharge pas la page.') : null,
    ]);
  }

  function intro(view, e) {
    const other = SR.store.state.draft;
    append(view, [
      SR.ui.head(e.title, e.note, { href: '#examen', label: 'Tous les sujets' }),
      h('section', { class: 'sheet' }, SR.ui.table(['Question', 'Points', 'Temps conseillé'], e.parts.flatMap((pt) => pt.questions.map((q) => [pt.part + '.' + q.n, String(q.pts), q.minutes + ' min']))),
        other ? SR.ui.note('trap', 'Une copie est déjà ouverte', 'Commencer ce sujet efface la copie en cours de « ' + (SR.data.examens.find((x) => x.id === other.id) || {}).title + ' ».') : null,
        h('button', { type: 'button', class: 'btn primary', onclick: () => {
          SR.store.update((s) => { s.draft = { id: e.id, start: Date.now(), answers: {} }; });
          view.replaceChildren();
          sit(view, e);
          root.scrollTo(0, 0);
        } }, 'Commencer, 2 heures')),
    ]);
  }

  // ---------- Correction ----------
  function modelOf(q) {
    if (q.model) return { text: [q.model], pts: q.criteres };
    const cards = q.fiches.map((id) => SR.data.fiches.find((f) => f.id === id));
    return { text: cards.map((c) => c.model), pts: cards.flatMap((c) => c.pts) };
  }

  async function correct(view, e, answers) {
    const scores = {};
    const total = h('output', { class: 'total' });
    const refresh = () => { total.textContent = points(Object.values(scores).reduce((a, b) => a + b, 0)) + ' / 30'; };
    const saveRun = h('button', { type: 'button', class: 'btn primary', onclick: () => {
      const score = Object.values(scores).reduce((a, b) => a + b, 0);
      SR.store.update((s) => { s.exams[e.id] = [...(s.exams[e.id] || []), { date: new Date().toISOString(), score }]; s.draft = null; });
      root.location.hash = '#examen';
    } }, 'Enregistrer ma note et fermer la copie');
    append(view, [SR.ui.head('Correction : ' + e.title, 'Les exercices pratiques sont notés d\'après les vérifications automatiques. Pour le cours, coche les points présents dans ta réponse. Tu peux corriger chaque note.'),
      h('div', { class: 'exam-bar' }, total, saveRun)]);
    for (const part of e.parts) {
      const box = h('section', { class: 'exam-part part-' + part.part }, h('h2', null, part.part + ') ' + part.title));
      view.appendChild(box);
      for (const q of part.questions) box.appendChild(await corrected(part, q, answers[key(part, q)] || {}, scores, refresh));
    }
    refresh();
  }

  async function corrected(part, q, mine, scores, refresh) {
    const k = key(part, q);
    const input = h('input', { type: 'number', min: 0, max: q.pts, step: 0.25, id: 'note-' + k, class: 'field score' });
    const set = (x) => { scores[k] = Math.max(0, Math.min(q.pts, x || 0)); input.value = Math.round(scores[k] * 4) / 4; refresh(); };
    input.addEventListener('input', () => { scores[k] = Math.max(0, Math.min(q.pts, Number(input.value) || 0)); refresh(); });
    const body = [];
    if (q.kind === 'texte') {
      const m = modelOf(q);
      body.push(mine.texte ? h('div', { class: 'mine' }, h('h4', null, 'Ta réponse'), h('p', { class: 'pre' }, mine.texte)) : p('Pas de réponse.', 'small'),
        SR.ui.note('copy', 'Réponse modèle', m.text), SR.ui.rubric(m.pts, (r) => set(r * q.pts)));
      set(0);
    } else {
      const a = SR.ateliers[q.kind];
      const list = parts(q);
      let sum = 0;
      for (const x of list) {
        const value = mine[x.id];
        const r = value === undefined ? null : await a.check(x, value);
        sum += r ? r.score : 0;
        body.push(list.length > 1 ? h('h4', null, x.title) : null, r ? SR.ui.results(r) : p('Pas de réponse.', 'small'),
          h('details', null, h('summary', null, 'Corrigé'), a.solution(x), SR.ui.list(x.notes)));
      }
      if (q.kind === 'adt') body.push(mine.texte ? h('div', { class: 'mine' }, h('h4', null, 'Ton déroulé'), h('p', { class: 'pre mono' }, mine.texte)) : null, p('Le déroulé n\'est pas vérifié : compare-le au corrigé et ajuste la note.', 'small'));
      set((sum / list.length) * q.pts);
    }
    return h('section', { class: 'sheet question-box' }, h('header', { class: 'q-head' }, h('h3', null, part.part + '.' + q.n), h('label', { for: input.id }, 'Note sur ' + q.pts), input), q.q.map((s) => p(s)), body);
  }

  SR.modes.examen = (view, id) => {
    const e = SR.data.examens.find((x) => x.id === id);
    const d = SR.store.state.draft;
    if (!e) choose(view);
    else if (d && d.id === e.id) sit(view, e);
    else intro(view, e);
  };
})(window);
