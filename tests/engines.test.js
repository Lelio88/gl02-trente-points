/** engines.test.js — Comportement des moteurs ABNF, algébrique et d'exécution. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { SR } = require('./load.js');
const { abnf, adt, run, check } = SR.engines;
const ok = (g, t) => abnf.match(abnf.parse(g), t).ok;

test('ABNF : récursion à gauche, imbrication et éléments vides', () => {
  assert.ok(ok('e = e "+" t / t\nt = 1*DIGIT', '1+22+3'));
  assert.ok(ok('s = "a" s "b" / "ab"', 'aaabbb'));
  assert.ok(!ok('s = "a" s "b" / "ab"', 'aabbb'));
  assert.ok(ok('s = *( [ "x" ] ) "y"', 'xxy'));
});

test('ABNF : casse, répétitions bornées, intervalles et fins de ligne', () => {
  assert.ok(ok('r = "END"', 'end'));
  assert.ok(!ok('r = %s"END"', 'end'));
  assert.ok(!ok('r = 1*3DIGIT', '1234'));
  assert.ok(!ok('r = 2DIGIT', '1'));
  assert.ok(!ok('r = %x30-35', '6'));
  assert.ok(ok('r = "a" CRLF', 'a\r\n'));
  assert.ok(ok('r = "a" %d13.10', 'a\n'));
});

test('ABNF : alternative moins prioritaire que la concaténation, =/ ajoute un cas', () => {
  assert.ok(ok('r = "x" / "y" "z"', 'x'));
  assert.ok(!ok('r = "x" / "y" "z"', 'xz'));
  assert.ok(ok('r = "x"\nr =/ "y"', 'y'));
});

test('ABNF : les fautes de copie sont expliquées', () => {
  assert.match(abnf.parse('a = b').errors[0].msg, /définie nulle part/);
  assert.match(abnf.parse('a = ("x"').errors[0].msg, /Il manque/);
  assert.match(abnf.parse('a = "x"\nA = "y"').errors[0].msg, /deux fois/);
  assert.equal(abnf.parse("a = 'x' | \"y\"").warnings.length, 2);
  assert.ok(abnf.parse('').errors.length);
});

test('ABNF : l\'échec indique l\'endroit et ce qui était attendu', () => {
  const r = abnf.match(abnf.parse('d = 2DIGIT "/" 2DIGIT'), '12-01');
  assert.deepEqual([r.ok, r.line, r.col, r.expected], [false, 1, 3, ['« / »']]);
});

test('Algébrique : signatures comparées sans tenir compte des écritures', () => {
  const s = adt.parseSignature;
  assert.ok(adt.sameSignature(s('Put : S x P -> S'), s('put: s × p → S')));
  assert.ok(adt.sameSignature(s('IsIn : S x String -> Boolean'), s('IsIn : S x Chaîne --> Booléen')));
  assert.ok(!adt.sameSignature(s('Put : S x P -> S'), s('Put : P x S -> S')));
  assert.ok(adt.sameSignature(s('C : -> S'), s('C : → S')));
  assert.equal(s('Put : S x P'), null);
});

test('Algébrique : notations du cours et du sujet équivalentes', () => {
  const vol = (ax, w) => adt.show(adt.reduce(adt.parseTerm('Vol(M(2, ' + w + ', 3))', []), adt.parseAxioms(ax, []).axioms).value);
  ['Vol(M(h, w, d)) = h*w*d, if (w || d) > 300.0 !TropGros', 'Vol(M(h, w, d)) = if w > 300 or d > 300 then !TropGros else h*w*d'].forEach((ax) => {
    assert.equal(vol(ax, 4), '24');
    assert.equal(vol(ax, 301), '!TropGros');
  });
});

test('Algébrique : une récursion sans fin est arrêtée, une variable libre refusée', () => {
  const r = adt.reduce(adt.parseTerm('F(1)', []), adt.parseAxioms('F(x) = F(x + 1)', []).axioms);
  assert.match(r.error, /ne s'arrête pas/);
  assert.match(adt.parseAxioms('F(x) = y', []).errors[0].msg, /pas à gauche/);
});

test('Algébrique : la couverture repère le constructeur oublié', () => {
  const { axioms } = adt.parseAxioms('Has(Vide, x) = false', ['Vide']);
  assert.deepEqual(adt.coverage(axioms, ['Has'], ['Vide', 'Put']).map((c) => c.ok), [true, false]);
});

test('Exécution : modules, cache et module introuvable', () => {
  const files = { 'a.js': 'let n = 0; module.exports = () => ++n;' };
  const r = run.core({ files, main: 'const f = require("./a"); f();', checks: [{ expr: 'require("../a.js")()', expect: 2 }, { expr: 'require("./b")', expect: 0 }] });
  assert.equal(r.values[0].ok, true);
  assert.match(r.values[1].error, /Cannot find module/);
});

test('Jasmine : toBe et toEqual, négation, attente, erreurs, ordre des préparations', () => {
  const spec = `describe("s", function () {
    beforeAll(function () { this.log = ["all"]; });
    beforeEach(function () { this.log.push("each"); });
    it("ok", function () { expect(this.log).toEqual(["all", "each"]); expect([1]).not.toBe([1]); });
    it("ko", function () { expect([1]).toBe([1]); });
    it("erreur", function () { expect(() => { throw new Error("x"); }).toThrowError("x"); });
    xit("plus tard", function () {});
  });`;
  assert.deepEqual(run.core({ spec }).specs.map((s) => s.status), ['ok', 'fail', 'ok', 'pending']);
});

test('Correcteur : une grammaire qui refuse tout vaut zéro', () => {
  const exo = SR.data.abnf.find((x) => x.id === 'zorga');
  assert.equal(check.abnf(exo, 'zorga = "rien"').score, 0);
});

test('Correcteur : des tests sans assertion ne rapportent rien', async () => {
  const r = await check.spec(SR.data.spec[0], 'describe("x", function () { it("vide", function () {}); });');
  assert.ok(r.score < 0.5);
  assert.ok(r.items.filter((i) => i.label.startsWith('Version sabotée')).every((i) => !i.ok));
});
