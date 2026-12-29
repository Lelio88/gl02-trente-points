/**
 * ateliers.js — Les quatre ateliers, décrits sur le squelette de core/atelier.js.
 *
 * abnf (grammaires), adt (spécifications algébriques), code (JavaScript), spec
 * (tests Jasmine). Chacun fournit ses champs de saisie, son correcteur et son corrigé.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const { h, p, code, append } = SR.util;
  const { define, single } = SR.atelier;
  const check = SR.engines.check;

  const sample = (s, kind, open) => h('details', { class: 'sample sample-' + kind, open }, h('summary', null, s.name), code(s.t, 'texte'));

  define({
    kind: 'abnf', route: 'abnf', part: 'A', title: 'Grammaires ABNF',
    lead: 'Une question sur 4 points à chaque final. Ta grammaire est essayée sur de vrais fichiers : ceux qu\'elle doit accepter et ceux qu\'elle doit refuser.',
    tip: 'Écris d\'abord ta grammaire sur papier, comme à l\'examen, puis recopie-la ici pour la vérifier. La première règle est le symbole de départ.',
    side: (exo) => [
      h('h3', null, 'À accepter'), exo.ok.map((s, i) => sample(s, 'ok', i === 0)),
      h('h3', null, 'À refuser'), exo.ko.map((s) => sample(s, 'ko', false)),
    ],
    fields: single('Ta grammaire', { rows: 10 }),
    check: (exo, value) => check.abnf(exo, value),
    solution: (exo) => code(exo.solution, 'spec'),
  });

  // ---------- Spécifications algébriques ----------
  function adtFields(exo, value, onInput, onRun) {
    const v = value && typeof value === 'object' ? value : { sigs: {}, axioms: exo.starter };
    const inputs = exo.ops.filter((o) => !o.given).map((o) => {
      const input = h('input', { type: 'text', class: 'field mono', id: 'sig-' + exo.id + '-' + o.op, value: (v.sigs || {})[o.op] || '', placeholder: 'A x B -> C', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' });
      input.addEventListener('input', () => onInput && onInput(read()));
      return { op: o.op, input };
    });
    const ed = SR.ui.editor('Axiomes, un par ligne', v.axioms, () => onInput && onInput(read()), { rows: 8, onRun });
    const read = () => ({ sigs: Object.fromEntries(inputs.map((i) => [i.op, i.input.value])), axioms: ed.value });
    return {
      el: h('div', { class: 'stack' },
        h('fieldset', { class: 'sigs' }, h('legend', null, 'Signatures à compléter'),
          inputs.map((i) => h('div', { class: 'sig' }, h('label', { for: i.input.id }, i.op + ' :'), i.input))),
        ed.el),
      get value() { return read(); },
      reset() { inputs.forEach((i) => { i.input.value = ''; }); ed.value = exo.starter; if (onInput) onInput(read()); },
    };
  }

  /** Dérouler un terme avec les axiomes de l'élève ; seules les étapes d'axiome sont montrées. */
  function tracer(exo, value) {
    const input = h('input', { type: 'text', class: 'field mono', id: 'trace-' + exo.id, value: exo.traceTerm, spellcheck: 'false', autocomplete: 'off' });
    const out = h('div', { 'aria-live': 'polite' });
    const go = () => {
      try {
        const t = check.trace(exo, value.axioms, input.value);
        const steps = t.steps.filter((s, i) => i === 0 || s.axiom);
        const last = SR.engines.adt.show(t.value);
        out.replaceChildren(h('ol', { class: 'trace' }, steps.map((s) => h('li', null, s.rule ? h('span', { class: 'why' }, s.rule) : null, h('code', null, (s.rule ? '= ' : '') + s.text))),
          h('li', { class: 'end' }, h('code', null, '= ' + last))), t.error ? p(t.error, 'errors') : '');
      } catch (e) { out.replaceChildren(p('Ce terme n\'est pas lisible : ' + e.message)); }
    };
    return h('details', { class: 'tracer' }, h('summary', null, 'Dérouler un terme avec mes axiomes'),
      h('label', { for: input.id }, 'Terme'), h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'btn', onclick: go }, 'Dérouler')), out);
  }

  define({
    kind: 'adt', route: 'algebre', part: 'A', title: 'Spécifications algébriques',
    lead: 'L\'autre question à 4 points. Tes axiomes sont exécutés sur des cas concrets, et tu peux dérouler un terme pas à pas.',
    tip: 'Notations comprises : `->`, `x` entre les sortes, `if … then … else …`, `Vrai ssi …`, `V` pour « ou », `!NomErreur`, `²`, `sqrt( )`. Une ligne en retrait prolonge l\'axiome précédent.',
    brief: (exo) => p(exo.desc),
    side: (exo) => [
      h('dl', { class: 'facts' }, h('dt', null, 'Sorte'), h('dd', null, exo.sort), h('dt', null, 'Références'), h('dd', null, h('details', null, h('summary', null, 'Trouve-les, puis vérifie'), exo.refs.join(', ')))),
      h('h3', null, 'Opérations'), h('ul', { class: 'ops' }, exo.ops.map((o) => h('li', null, h('code', null, o.given ? o.op + ' : ' + o.sig : o.op + ' : …')))),
      exo.given ? [h('h3', null, 'Axiomes fournis'), code(exo.given, 'spec')] : null,
      exo.library ? h('details', null, h('summary', null, 'Axiomes utilisables de l\'autre sorte'), code(exo.library, 'spec')) : null,
    ],
    fields: adtFields,
    check: (exo, v) => check.adt(exo, v.sigs, v.axioms),
    extra: (exo, v, r) => (r.errors.length ? null : tracer(exo, v)),
    solution: (exo) => [
      code(exo.ops.map((o) => o.op + ' : ' + o.sig).join('\n'), 'spec'), code((exo.given ? exo.given + '\n' : '') + exo.solution, 'spec'),
      h('h3', null, 'Déroulé, tel qu\'à rédiger'), code(exo.derivation, 'texte'),
    ],
  });

  define({
    kind: 'code', route: 'code', part: 'B', title: 'Écrire du code',
    lead: 'Des fonctions courtes, comme au final : map, filter, reduce, modules. Ton code s\'exécute pour de bon.',
    tip: 'À l\'examen, personne n\'exécutera ton code : relis les parenthèses, le `return` et la valeur initiale de `reduce`.',
    side: (exo) => (exo.before ? [h('h3', null, 'Code fourni'), code(exo.before, 'js')] : null),
    fields: single('Ton code', { rows: 8 }),
    check: (exo, value) => check.code(exo, value),
    solution: (exo) => code(exo.solution, 'js'),
  });

  define({
    kind: 'spec', route: 'spec', part: 'C', title: 'Tests Jasmine',
    lead: 'Le plus gros exercice de la partie C. Tes tests doivent passer sur la bonne version du module, et échouer sur des versions sabotées.',
    tip: 'Un test qui passe toujours ne sert à rien. Les versions sabotées montrent si les tiens voient vraiment les erreurs.',
    side: (exo) => [h('details', null, h('summary', null, 'Voir le module testé'), code(exo.good, 'js')), h('h3', null, 'Erreurs à repérer'), SR.ui.list(exo.mutants.map((m) => m.label))],
    fields: single('Ton fichier de tests', { rows: 14 }),
    check: (exo, value) => check.spec(exo, value),
    solution: (exo) => code(exo.solution, 'js'),
  });

  // ---------- Lire du code ----------
  SR.modes.lire = (view) => {
    const st = () => SR.store.state.lire;
    const order = SR.data.lire.slice().sort((a, b) => (st()[a.id] ? 1 : 0) - (st()[b.id] ? 1 : 0));
    append(view, [
      SR.ui.head('Lire du code', 'Que rend ce programme ? Réponds de tête, puis lis l\'explication : à l\'examen, c\'est elle qui rapporte les points. Les questions pas encore réussies viennent en premier.'),
      h('div', { class: 'stack' }, order.map((x) => h('section', { class: 'sheet' }, h('p', { class: 'src' }, x.src),
        SR.ui.mcq({ ...x, mono: !/readFile|require/.test(x.code), onAnswer: (ok) => { if (ok) SR.store.update((s) => { s.lire[x.id] = true; }); } })))),
    ]);
  };
})(window);
