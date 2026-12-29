/**
 * check.js — Corrige une copie d'exercice en s'appuyant sur les trois moteurs.
 *
 * abnf(exo, source)      grammaire essayée sur les exemples à accepter et à refuser
 * adt(exo, sigs, axioms) signatures comparées, axiomes exécutés sur des cas de test
 * code(exo, source)      Promise : fonctions vérifiées par des expressions
 * spec(exo, source)      Promise : les tests de l'élève doivent passer sur la bonne
 *                        version ET échouer sur chaque version sabotée (mutant)
 *
 * Forme commune : { score: 0..1, errors: [texte], items: [{ label, ok, detail }] }.
 * Invariant : le corrigé de chaque exercice obtient un score de 1 (tests Node).
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const E = SR.engines;
  const PARTIEL = 0.6;
  const ratio = (items) => (items.length ? items.filter((i) => i.ok).length / items.length : 0);
  const at = (e) => (e.line ? 'Ligne ' + e.line + ' : ' : '') + e.msg;

  function abnf(exo, source) {
    const g = E.abnf.parse(source);
    const warnings = g.warnings.map(at);
    if (g.errors.length) return { score: 0, errors: g.errors.map(at), warnings, items: [] };
    // Un retour à la ligne final en plus n'est jamais compté comme une erreur.
    const best = (t) => { const r = E.abnf.match(g, t); return r.ok ? r : (E.abnf.match(g, t + '\n').ok ? { ok: true } : r); };
    const good = exo.ok.map((s) => {
      const r = best(s.t);
      return { label: 'Accepter : ' + s.name, text: s.t, ok: r.ok, detail: r.ok ? '' : where(r) };
    });
    // Une grammaire qui refuse tout n'a aucun mérite à refuser les textes faux.
    const alive = good.some((i) => i.ok);
    const items = [...good, ...exo.ko.map((s) => {
      const refused = !E.abnf.match(g, s.t).ok;
      return { label: 'Refuser : ' + s.name, text: s.t, ok: refused && alive, detail: refused && alive ? '' : refused ? 'Comptera dès qu\'un exemple valide sera accepté.' : 'Ta grammaire accepte ce texte alors qu\'il est faux.' };
    })];
    /* Refuser est facile : tant qu'un texte valide est rejeté, l'exercice n'est pas réussi. */
    const score = good.every((i) => i.ok) ? ratio(items) : Math.min(PARTIEL, ratio(items));
    return { score, errors: [], warnings, items };
  }

  function where(r) {
    const wait = r.expected.length ? ' Ta grammaire attend ' + r.expected.slice(0, 5).join(', ou ') + '.' : '';
    return 'Blocage ligne ' + r.line + ', caractère ' + r.col + '.' + wait;
  }

  /** sigs : { opération: 'S x P -> S' } ; axioms : texte. */
  function adt(exo, sigs, axioms) {
    const A = E.adt;
    const items = exo.ops.filter((o) => !o.given).map((o) => {
      const mine = (sigs[o.op] || '').trim();
      const ok = A.sameSignature(A.parseSignature(o.op + ' : ' + mine), A.parseSignature(o.op + ' : ' + o.sig));
      return { label: 'Signature de ' + o.op, ok, detail: ok ? '' : (mine ? 'Vérifie les sortes, leur ordre et le type de retour.' : 'À compléter.') };
    });
    const parsed = A.parseAxioms((exo.given || '') + '\n' + axioms, exo.constants);
    const offset = (exo.given || '').split('\n').length;
    const errors = parsed.errors.map((e) => at({ ...e, line: Math.max(1, e.line - offset) }));
    const rules = [...parsed.axioms, ...A.parseAxioms(exo.library || '', exo.constants).axioms];
    exo.tests.forEach((t) => {
      const got = A.reduce(A.parseTerm(t.term, exo.constants), rules);
      const want = A.reduce(A.parseTerm(t.expect, exo.constants), rules).value;
      const ok = !got.error && A.eq(got.value, want);
      items.push({ label: t.term + ' = ' + t.expect, ok, detail: ok ? '' : (got.error || 'Tes axiomes donnent : ' + A.show(got.value)) });
    });
    const missing = A.coverage(parsed.axioms, exo.cover.ops, exo.cover.ctors).filter((c) => !c.ok);
    return { score: errors.length ? Math.min(0.5, ratio(items)) : ratio(items), errors, items, missing };
  }

  function trace(exo, axioms, term) {
    const A = E.adt;
    const rules = [...A.parseAxioms((exo.given || '') + '\n' + axioms, exo.constants).axioms, ...A.parseAxioms(exo.library || '', exo.constants).axioms];
    return A.reduce(A.parseTerm(term, exo.constants), rules);
  }

  async function code(exo, source) {
    const r = await E.run.run({ files: exo.files, main: (exo.before || '') + '\n' + source, checks: exo.checks.map((c) => ({ expr: c.expr, expect: c.expect })) });
    if (r.error) return { score: 0, errors: [r.error], items: [], logs: r.logs };
    const items = exo.checks.map((c, i) => {
      const v = r.values[i];
      return { label: c.label, ok: v.ok, detail: v.ok ? '' : (v.error || 'Attendu ' + v.expected + ', obtenu ' + v.value) };
    });
    return { score: ratio(items), errors: [], items, logs: r.logs };
  }

  async function spec(exo, source) {
    const play = (src) => E.run.run({ files: { ...exo.files, [exo.module]: src }, spec: source });
    const good = await play(exo.good);
    if (good.error) return { score: 0, errors: [good.error], items: [], specs: [] };
    const active = good.specs.filter((s) => s.status !== 'pending');
    const items = [
      { label: 'Au moins un test actif, avec une assertion', ok: active.length > 0 && active.every((s) => s.asserts > 0), detail: active.some((s) => !s.asserts && s.message) ? active.filter((s) => !s.asserts && s.message).map((s) => s.name + ' → ' + s.message).join('\n') : 'Un it() sans expect() ne prouve rien.' },
      { label: 'Tous les tests passent sur la bonne version', ok: active.length > 0 && active.every((s) => s.status === 'ok'), detail: active.filter((s) => s.status === 'fail').map((s) => s.name + ' → ' + s.message).join('\n') },
    ];
    const sane = items.every((i) => i.ok);
    const runs = await Promise.all(exo.mutants.map((m) => play(m.src || m.change.reduce((src, [a, b]) => src.replace(a, b), exo.good))));
    exo.mutants.forEach((m, i) => {
      const caught = !!runs[i].error || runs[i].specs.some((s) => s.status === 'fail');
      items.push({ label: 'Version sabotée repérée : ' + m.label, ok: sane && caught, detail: caught ? 'Corrige d\'abord tes tests sur la bonne version.' : 'Aucun de tes tests n\'échoue sur cette version.' });
    });
    return { score: ratio(items), errors: [], items: items.map((i) => ({ ...i, detail: i.ok ? '' : i.detail })), specs: good.specs };
  }

  E.check = { abnf, adt, code, spec, trace };
})(typeof window !== 'undefined' ? window : globalThis);
