/**
 * store.js — Progression de l'élève, gardée dans le navigateur (localStorage).
 *
 * state   : { read, quiz, fiches, lire, abnf, adt, code, spec, exams, draft, theme }
 * update  : modifie l'état par une fonction, enregistre, prévient les abonnés
 * points  : note estimée sur 30, d'après la structure du final
 *
 * Choix : l'estimation suit les questions réellement posées (A : 4 points d'ABNF,
 * 4 d'algèbre, 2 de cours ; B : 6 de code, 4 de cours ; C : 5 de tests, 5 de cours).
 * Elle donne une direction de travail, pas une prédiction.
 * Invariant : un stockage absent, plein ou abîmé ne bloque jamais le site.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const KEY = 'gl02-trente-points';
  const defaults = () => ({ version: 1, camp: {}, read: {}, quiz: {}, fiches: {}, lire: {}, abnf: {}, adt: {}, code: {}, spec: {}, exams: {}, draft: null, theme: null });
  const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

  function load() {
    const base = defaults();
    try {
      const raw = JSON.parse(root.localStorage.getItem(KEY));
      if (!isObject(raw) || raw.version !== 1) return base;
      return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, isObject(v) && !isObject(raw[k]) ? v : (k in raw ? raw[k] : v)]));
    } catch (e) { return base; }
  }

  let state = load();
  let saveFailed = false;
  const listeners = [];

  function update(fn) {
    fn(state);
    try { root.localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; } catch (e) { saveFailed = true; }
    listeners.forEach((f) => f());
  }

  /** Garde la meilleure réussite d'un exercice et la dernière copie. */
  function record(kind, id, score, value) {
    update((s) => {
      const old = s[kind][id] || {};
      s[kind][id] = { best: Math.max(old.best || 0, score), value };
    });
  }
  function draft(kind, id, value) {
    update((s) => { s[kind][id] = { best: (s[kind][id] || {}).best || 0, value }; });
  }

  const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const best = (kind) => avg(SR.data[kind].map((x) => (state[kind][x.id] || {}).best || 0));

  /** Maîtrise d'un chapitre : QCM pour 40 %, fiches rédigées pour 60 %. */
  function chapter(c) {
    const cards = SR.data.fiches.filter((f) => f.ch === c.id);
    const quiz = state.quiz[c.id] || 0;
    if (!cards.length) return quiz;
    return 0.4 * quiz + 0.6 * avg(cards.map((f) => Math.min(1, ((state.fiches[f.id] || {}).box || 0) / 3)));
  }
  const course = (part) => avg(SR.data.cours.filter((c) => c.part === part).map(chapter));

  function components() {
    const lire = avg(SR.data.lire.map((x) => (state.lire[x.id] ? 1 : 0)));
    return [
      { part: 'A', id: 'cours', label: 'Cours', max: 2, value: course('A'), href: '#cours' },
      { part: 'A', id: 'abnf', label: 'Grammaires ABNF', max: 4, value: best('abnf'), href: '#abnf' },
      { part: 'A', id: 'adt', label: 'Spécifications algébriques', max: 4, value: best('adt'), href: '#algebre' },
      { part: 'B', id: 'lire', label: 'Lire du code', max: 2, value: lire, href: '#lire' },
      { part: 'B', id: 'code', label: 'Écrire du code', max: 4, value: best('code'), href: '#code' },
      { part: 'B', id: 'cours', label: 'Cours', max: 4, value: course('B'), href: '#cours' },
      { part: 'C', id: 'spec', label: 'Tests Jasmine', max: 5, value: best('spec'), href: '#spec' },
      { part: 'C', id: 'cours', label: 'Cours', max: 5, value: course('C'), href: '#cours' },
    ];
  }

  SR.store = {
    get state() { return state; },
    get saveFailed() { return saveFailed; },
    update, record, draft, chapter, components,
    onChange: (f) => listeners.push(f),
    reset() { state = { ...defaults(), theme: state.theme }; update(() => {}); },
  };
})(window);
