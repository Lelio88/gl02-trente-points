/** data.test.js — Les contenus tiennent debout : tout corrigé est rejoué par les moteurs. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SR, ROOT } = require('./load.js');
const { check, run, adt } = SR.engines;
const D = SR.data;
const full = (r, id) => assert.equal(r.score, 1, id + ' : ' + JSON.stringify(r.errors.concat(r.items.filter((i) => !i.ok))));

test('identifiants uniques dans chaque collection', () => {
  ['cours', 'fiches', 'abnf', 'adt', 'code', 'spec', 'lire', 'examens'].forEach((k) => assert.equal(new Set(D[k].map((x) => x.id)).size, D[k].length, k));
});

test('chaque corrigé ABNF accepte et refuse ce qu\'il faut, sans avertissement', () => {
  D.abnf.forEach((x) => { const r = check.abnf(x, x.solution); full(r, x.id); assert.deepEqual(r.warnings, [], x.id); assert.ok(check.abnf(x, x.starter).score < 1, x.id); });
});

test('chaque corrigé algébrique passe ses cas, couvre m × n et se déroule', () => {
  D.adt.forEach((x) => {
    const r = check.adt(x, Object.fromEntries(x.ops.map((o) => [o.op, o.sig])), x.solution);
    full(r, x.id);
    assert.deepEqual(r.missing, [], x.id);
    const t = check.trace(x, x.solution, x.traceTerm);
    assert.ok(!t.error && t.steps.length > 1, x.id);
    assert.ok(check.adt(x, {}, x.starter).score < 1, x.id);
  });
});

test('chaque corrigé de code passe ses vérifications, pas le point de départ', async () => {
  for (const x of D.code) { full(await check.code(x, x.solution), x.id); assert.ok((await check.code(x, x.starter)).score < 1, x.id); }
});

test('chaque corrigé de tests repère toutes les versions sabotées', async () => {
  for (const x of D.spec) {
    x.mutants.forEach((m) => m.change.forEach(([a]) => assert.ok(x.good.includes(a), x.id + ' : ' + m.label)));
    full(await check.spec(x, x.solution), x.id);
    assert.ok((await check.spec(x, x.starter)).score < 1, x.id);
  }
});

test('les réponses de lecture de code sont prouvées par exécution', () => {
  D.lire.filter((x) => x.prouve).forEach((x) => {
    const r = run.core({ main: x.code, checks: [{ expr: x.prouve, expect: true }] });
    assert.ok(!r.error && r.values[0].ok, x.id + ' ' + (r.error || JSON.stringify(r.values)));
  });
  assert.deepEqual(D.lire.filter((x) => !x.prouve).map((x) => x.id), ['l-async']);
});

test('QCM : réponse existante, choix distincts, explication sans renvoi à l\'ordre', () => {
  D.cours.flatMap((c) => c.qcm).concat(D.lire).forEach((q) => {
    assert.ok(q.c[q.a] !== undefined && q.why, q.q);
    assert.equal(new Set(q.c).size, q.c.length, q.q);
    assert.doesNotMatch(q.why, /(première|deuxième|troisième|dernière) (réponse|proposition|accepte|version impose)/i, q.q);
  });
});

test('les liens internes mènent quelque part', () => {
  const routes = new Set(['cours', 'fiches', 'abnf', 'algebre', 'lire', 'code', 'spec', 'examen']);
  D.cours.flatMap((c) => c.blocks).filter((b) => b.t === 'link').forEach((b) => assert.ok(routes.has(b.href.slice(1)), b.href));
  D.fiches.forEach((f) => assert.ok(D.cours.some((c) => c.id === f.ch), f.id));
});

test('sujets : 10 points par partie, 2 heures au plus, exercices et fiches existants', () => {
  D.examens.forEach((e) => {
    e.parts.forEach((p) => assert.equal(p.questions.reduce((a, q) => a + q.pts, 0), 10, e.id + p.part));
    const qs = e.parts.flatMap((p) => p.questions);
    assert.ok(qs.reduce((a, q) => a + q.minutes, 0) <= e.minutes, e.id);
    qs.forEach((q) => {
      if (q.kind !== 'texte') [q.exo, q.aussi].filter(Boolean).forEach((id) => assert.ok(D[q.kind].some((x) => x.id === id), id));
      else if (q.model) assert.ok(q.criteres.length);
      else q.fiches.forEach((id) => assert.ok(D.fiches.some((f) => f.id === id), id));
    });
  });
});

test('déroulés rédigés : la dernière ligne dit bien le résultat calculé', () => {
  const last = { liste: '[7,8]', pile: '4', ensemble: '3', payload: '60', silo: 'true', radar: '{obj300, obj200}', secteur: '9000' };
  Object.entries(last).forEach(([id, v]) => assert.ok(D.adt.find((x) => x.id === id).derivation.trim().endsWith(v), id));
  const silo = D.adt.find((x) => x.id === 'silo');
  assert.equal(adt.show(check.trace(silo, silo.solution, silo.traceTerm).value), 'true');
});

test('index.html charge chaque script du dossier js, une seule fois', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const tags = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const files = ['engines', 'data', 'core', 'modes'].flatMap((d) => fs.readdirSync(path.join(ROOT, 'js', d)).map((f) => 'js/' + d + '/' + f));
  assert.deepEqual(tags.slice().sort(), files.sort());
});
