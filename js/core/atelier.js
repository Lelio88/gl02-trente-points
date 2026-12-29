/**
 * atelier.js — Squelette commun aux quatre ateliers (ABNF, algèbre, code, tests).
 *
 * define({ kind, route, title, lead, part, tip, side, fields, check, solution, extra })
 *   side(exo)                → nœuds de l'énoncé (exemples, code fourni)
 *   fields(exo, value, on)   → { el, get value, focus } : la copie à remplir
 *   check(exo, value)        → résultat de check.js, ou une promesse
 *   solution(exo)            → nœuds du corrigé
 *   extra(exo, value)        → nœud facultatif affiché après une vérification
 * L'examen réutilise fields, side, check et solution : un exercice se corrige
 * donc exactement de la même façon à l'entraînement et le jour du sujet blanc.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const { h, p, append } = SR.util;
  const LEVEL = { 1: 'Départ', 2: 'Intermédiaire', 3: 'Niveau examen' };
  SR.ateliers = {};
  SR.modes = SR.modes || {};

  function listView(view, a) {
    const st = SR.store.state[a.kind];
    append(view, [
      SR.ui.head(a.title, a.lead), a.tip ? SR.ui.note('info', 'Conseil', a.tip) : null,
      [1, 2, 3].map((lv) => {
        const exos = SR.data[a.kind].filter((x) => x.level === lv);
        return exos.length ? h('section', { class: 'level' }, h('h2', null, LEVEL[lv]),
          h('ul', { class: 'exo-list part-' + a.part }, exos.map((x) => {
            const best = (st[x.id] || {}).best || 0;
            return h('li', null, h('a', { href: '#' + a.route + '--' + x.id },
              h('span', { class: 'exo-title' }, x.title), h('span', { class: 'exo-src' }, x.src),
              h('span', { class: 'exo-score' + (best >= 1 ? ' is-ok' : '') }, best >= 1 ? 'Réussi' : best > 0 ? SR.util.pct(best) + ' %' : 'À faire')));
          }))) : null;
      }),
    ]);
  }

  function exoView(view, a, exo) {
    const list = SR.data[a.kind];
    const saved = (SR.store.state[a.kind][exo.id] || {}).value;
    const out = h('div', { class: 'out', 'aria-live': 'polite' });
    const hintBox = h('div', { class: 'stack' });
    const answer = h('div', { class: 'stack' });
    let hints = 0;
    let running = false;
    const fields = a.fields(exo, saved, (v) => SR.store.draft(a.kind, exo.id, v), verify);

    async function verify() {
      if (running) return;
      running = true;
      run.disabled = true;
      const value = fields.value;
      try {
        const r = await a.check(exo, value);
        SR.store.record(a.kind, exo.id, r.score, value);
        out.replaceChildren(SR.ui.results(r));
        const more = a.extra && a.extra(exo, value, r);
        if (more) out.appendChild(more);
      } catch (e) {
        out.replaceChildren(SR.ui.note('trap', 'La vérification a échoué', String((e && e.message) || e)));
      } finally { running = false; run.disabled = false; }
    }

    const run = h('button', { type: 'button', class: 'btn primary', onclick: verify, title: 'Ctrl + Entrée' }, 'Vérifier');
    const hint = h('button', { type: 'button', class: 'btn', onclick: () => {
      hintBox.appendChild(p(exo.hints[hints++], 'hint'));
      label();
    } });
    const label = () => { hint.textContent = hints < exo.hints.length ? 'Indice ' + (hints + 1) + ' sur ' + exo.hints.length : 'Plus d\'indice'; hint.disabled = hints >= exo.hints.length; };
    label();
    const show = h('button', { type: 'button', class: 'btn', 'aria-expanded': 'false', onclick: () => {
      const open = !answer.childNodes.length;
      answer.replaceChildren(...(open ? [h('h2', null, 'Corrigé'), ...[a.solution(exo)].flat(), SR.ui.list(exo.notes)] : []));
      if (open && !((SR.store.state[a.kind][exo.id] || {}).best >= 1)) corrige(true);
      show.textContent = open ? 'Cacher le corrigé' : 'Voir le corrigé';
      show.setAttribute('aria-expanded', String(open));
    } }, 'Voir le corrigé');
    /* La campagne plafonne à deux étoiles un exercice réussi corrigé ouvert ; recommencer efface la trace. */
    const corrige = (vu) => SR.store.update((s) => { s.camp = { ...s.camp, corriges: { ...(s.camp.corriges || {}), [a.kind + '-' + exo.id]: vu } }; });
    const again = h('button', { type: 'button', class: 'btn quiet', onclick: () => { fields.reset(); corrige(false); out.replaceChildren(); } }, 'Recommencer');
    const next = list[list.indexOf(exo) + 1];

    append(view, [
      SR.ui.head(exo.title, null, { href: '#' + a.route, label: a.title }),
      h('div', { class: 'bench' },
        h('section', { class: 'sheet brief', 'aria-label': 'Énoncé' }, h('p', { class: 'src' }, exo.src), a.brief ? a.brief(exo) : exo.brief.map((s) => p(s)), a.side ? a.side(exo) : null),
        h('section', { class: 'sheet work', 'aria-label': 'Ta réponse' }, fields.el, h('div', { class: 'row' }, run, hint, show, again), hintBox, out, answer)),
      next ? h('p', { class: 'next' }, h('a', { class: 'btn', href: '#' + a.route + '--' + next.id }, 'Exercice suivant : ' + next.title)) : null,
    ]);
  }

  function define(a) {
    SR.ateliers[a.kind] = a;
    SR.modes[a.route] = (view, id) => {
      const exo = id && SR.data[a.kind].find((x) => x.id === id);
      if (exo) exoView(view, a, exo);
      else listView(view, a);
    };
  }

  /** Copie faite d'une seule zone de code. */
  function single(label, opts) {
    return (exo, value, onInput, onRun) => {
      const ed = SR.ui.editor(label, typeof value === 'string' ? value : exo.starter, onInput, { ...opts, onRun });
      return { el: ed.el, get value() { return ed.value; }, reset() { ed.value = exo.starter; if (onInput) onInput(exo.starter); } };
    };
  }

  SR.atelier = { define, single };
})(window);
