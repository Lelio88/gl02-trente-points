/**
 * adt.js — Exécute des spécifications algébriques : lit des axiomes, réduit des
 * termes et garde la trace de chaque réécriture (la « dérivation » de l'examen).
 *
 * parseSignature(line)            → { name, args, ret }
 * parseAxioms(source, constants)  → { axioms, errors }
 * reduce(term, axioms)            → { value, steps: [{ text, rule }], error }
 *
 * Choix non évidents :
 *  - un axiome est une règle de réécriture orientée gauche → droite, essayée dans
 *    l'ordre d'écriture ; les arguments sont réduits avant l'appel, mais les
 *    branches d'un « if » seulement une fois la condition connue (sinon la
 *    récursion ne s'arrêterait pas) ;
 *  - une constante sans argument (CreateSilo, undefined) se distingue d'une
 *    variable grâce à la liste `constants`, fournie par l'exercice ;
 *  - notations acceptées : celles du cours (if/then/else, ssi, V, Ʌ), du sujet
 *    (« expr, if cond ») et du français (si/alors/sinon).
 * Invariant : une variable à droite doit apparaître à gauche, sinon l'axiome est refusé.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.engines = SR.engines || {};
  const MAX_STEPS = 400;

  const TYPES = { bool: 'boolean', 'booléen': 'boolean', booleen: 'boolean', int: 'integer', entier: 'integer', nat: 'integer', number: 'float', real: 'float', 'réel': 'float', 'flottant': 'float', str: 'string', 'chaîne': 'string', chaine: 'string', text: 'string' };
  const canon = (t) => { const k = t.trim().toLowerCase(); return TYPES[k] || k; };

  /** « Put : S x P -> S » → { name:'put', args:['s','p'], ret:'s' }. */
  function parseSignature(line) {
    const m = /^\s*([\p{L}_][\p{L}\p{N}_ ]*?)\s*:\s*(.*?)\s*(?:-+>|→|=>|⟶|\uF0E0)\s*([^\s>→]+)\s*$/u.exec(line);
    if (!m || !/->|→|=>|⟶|\uF0E0/.test(line)) return null;
    const args = m[2].trim() ? m[2].split(/\s+x\s+|\s*[×*,⨯]\s*/i).map(canon).filter(Boolean) : [];
    return { name: m[1].trim().toLowerCase(), args, ret: canon(m[3]) };
  }
  const sameSignature = (a, b) => !!a && !!b && a.name === b.name && a.ret === b.ret && a.args.join('|') === b.args.join('|');

  // ---------- Lecture des expressions ----------
  const WORDS = { if: 'if', si: 'if', then: 'then', alors: 'then', else: 'else', sinon: 'else', elsif: 'elsif', elseif: 'elsif', and: 'and', et: 'and', or: 'or', ou: 'or', not: 'not', non: 'not', ssi: 'iff', iff: 'iff', exception: 'error', erreur: 'error', error: 'error' };
  const LITERALS = { true: true, vrai: true, false: false, faux: false };
  const LEX = /\s+|"([^"]*)"|(\d+(?:\.\d+)?)|(<=|>=|==|!=|<>|&&|\|\||[-+*\/%=<>(),!^²{}∧∨Ʌ≤≥≠¬×·|])|([\p{L}_][\p{L}\p{N}_]*)/uy;
  const ALIAS = { '&&': 'and', '∧': 'and', 'Ʌ': 'and', '||': 'or', '∨': 'or', '≤': '<=', '≥': '>=', '≠': '!=', '<>': '!=', '==': '=', '¬': 'not', '×': '*', '·': '*' };

  function lex(src) {
    LEX.lastIndex = 0;
    const out = [];
    while (LEX.lastIndex < src.length) {
      const at = LEX.lastIndex;
      const m = LEX.exec(src);
      if (!m) throw new Error('Je ne comprends pas « ' + src.slice(at, at + 10) + ' ».');
      if (m[1] !== undefined) out.push({ k: 'val', v: m[1] });
      else if (m[2]) out.push({ k: 'val', v: Number(m[2]) });
      else if (m[3]) out.push({ k: ALIAS[m[3]] || m[3] });
      else if (m[4]) {
        const low = m[4].toLowerCase();
        if (low in LITERALS) out.push({ k: 'val', v: LITERALS[low] });
        else if (m[4] === 'V') out.push({ k: 'or' });
        else if (WORDS[low]) out.push({ k: WORDS[low] });
        else out.push({ k: 'id', v: m[4] });
      }
    }
    return out;
  }

  const LEVELS = [['or'], ['and'], ['=', '!=', '<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];

  function parser(toks, constants) {
    let i = 0;
    const peek = (k) => toks[i] && toks[i].k === k;
    const take = (k) => (peek(k) ? toks[i++] : null);
    const need = (k) => { if (!take(k)) throw new Error('Il manque « ' + k + ' »' + (toks[i] ? ' avant « ' + (toks[i].v !== undefined ? toks[i].v : toks[i].k) + ' ».' : ' à la fin.')); };

    /** expr, avec les formes suffixées du sujet : « expr, if cond », « expr ssi cond ». */
    function full() {
      const e = expr();
      const comma = take(',');
      if (take('if') || take('iff')) {
        const cond = expr();
        take(',');
        const other = take('else') ? full() : null;
        if (e.t === 'val' && typeof e.v === 'boolean' && !other) return { t: 'if', c: cond, a: e, b: { t: 'val', v: !e.v } };
        if (peek('!')) return { t: 'if', c: cond, a: full(), b: e };       // « h*w*d, if w > 300 !Erreur »
        return { t: 'if', c: cond, a: e, b: other || { t: 'open' } };
      }
      if (comma) throw new Error('Virgule inattendue.');
      return e;
    }
    function expr() {
      if (take('if')) return conditional();
      return level(0);
    }
    function conditional() {
      const c = level(0);
      if (!take('then')) need(',');
      const a = expr();
      take(',');
      if (take('elsif')) return { t: 'if', c, a, b: conditional() };
      return { t: 'if', c, a, b: take('else') ? expr() : { t: 'open' } };
    }
    function level(n) {
      if (n === LEVELS.length) return unary();
      let left = level(n + 1);
      while (toks[i] && LEVELS[n].includes(toks[i].k)) {
        const op = toks[i++].k;
        const right = level(n + 1);
        // Raccourci du sujet A23 : « (w || d) > 300 » se lit « w > 300 ou d > 300 ».
        left = n === 2 && left.t === 'op' && LEVELS[0].concat(LEVELS[1]).includes(left.op)
          ? { ...left, args: left.args.map((x) => ({ t: 'op', op, args: [x, right] })) }
          : { t: 'op', op, args: [left, right] };
      }
      return left;
    }
    function unary() {
      if (take('not')) return { t: 'op', op: 'not', args: [unary()] };
      if (take('-')) return { t: 'op', op: '-', args: [{ t: 'val', v: 0 }, unary()] };
      if (take('!') || take('error')) {
        const id = toks[i] && (toks[i].k === 'id' || toks[i].k === 'val' || toks[i].k === '(') ? toks[i++] : null;
        if (id && id.k === '(') { const w = []; while (toks[i] && !peek(')')) w.push(toks[i++].v); need(')'); return { t: 'err', v: w.join(' ') }; }
        return { t: 'err', v: id ? String(id.v) : 'erreur' };
      }
      return power();
    }
    function power() {
      const base = atom();
      if (take('²')) return { t: 'op', op: '*', args: [base, base] };
      if (take('^')) { const e = atom(); if (e.v === 2) return { t: 'op', op: '*', args: [base, base] }; throw new Error('Seul le carré est compris.'); }
      return base;
    }
    function atom() {
      const k = toks[i++];
      if (!k) throw new Error('L\'expression s\'arrête trop tôt.');
      if (k.k === 'val') return { t: 'val', v: k.v };
      if (k.k === '(') { const e = expr(); need(')'); return e; }
      if (k.k !== 'id') throw new Error('« ' + k.k + ' » inattendu.');
      if (!take('(')) return constants.has(k.v.toLowerCase()) ? { t: 'app', f: k.v, args: [] } : { t: 'var', v: k.v };
      const args = [];
      if (!take(')')) { do args.push(expr()); while (take(',')); need(')'); }
      return { t: 'app', f: k.v, args };
    }
    return { full, expr, end: () => { if (toks[i]) throw new Error('« ' + (toks[i].v !== undefined ? toks[i].v : toks[i].k) + ' » en trop.'); }, need, peek, take };
  }

  function parseTerm(src, constants) {
    const p = parser(lex(src), low(constants));
    const e = p.expr();
    p.end();
    return e;
  }
  const low = (list) => new Set((list || []).map((c) => c.toLowerCase()));

  /** Regroupe les lignes : une ligne qui commence par if/else/then ou une indentation prolonge l'axiome. */
  function groupLines(src) {
    const out = [];
    src.replace(/\r/g, '').split('\n').forEach((raw, i) => {
      const line = raw.replace(/\/\/.*$/, '');
      if (!line.trim()) return;
      const cont = /^\s+\S/.test(line) || /^\s*(if|si|then|alors|else|sinon|elsif)\b/i.test(line);
      if (cont && out.length) out[out.length - 1].text += ' ' + line.trim();
      else out.push({ line: i + 1, text: line.trim() });
    });
    return out;
  }

  function vars(e, out) {
    if (!e) return out;
    if (e.t === 'var') out.add(e.v);
    [...(e.args || []), e.c, e.a, e.b].forEach((x) => vars(x, out));
    return out;
  }

  function parseAxioms(src, constants) {
    const axioms = [];
    const errors = [];
    const cst = low(constants);
    groupLines(src).forEach(({ line, text }) => {
      try {
        const toks = lex(text);
        let depth = 0;
        const cut = toks.findIndex((t) => { if (t.k === '(') depth++; if (t.k === ')') depth--; return t.k === '=' && depth === 0; });
        if (cut < 0) throw new Error('Un axiome s\'écrit « Opération(arguments) = résultat ».');
        const L = parser(toks.slice(0, cut), cst);
        const lhs = L.expr();
        L.end();
        if (lhs.t !== 'app') throw new Error('À gauche du « = », il faut une opération appliquée à ses arguments.');
        const R = parser(toks.slice(cut + 1), cst);
        const rhs = R.full();
        R.end();
        const known = vars(lhs, new Set());
        const free = [...vars(rhs, new Set())].filter((v) => !known.has(v));
        if (free.length) throw new Error('« ' + free[0] + ' » apparaît à droite mais pas à gauche.');
        axioms.push({ lhs, rhs, line, text });
      } catch (e) { errors.push({ line, msg: e.message }); }
    });
    return { axioms, errors };
  }

  // ---------- Réécriture ----------
  const eq = (a, b) => {
    if (a.t !== b.t) return false;
    if (a.t === 'val') return typeof a.v === 'number' && typeof b.v === 'number' ? Math.abs(a.v - b.v) < 1e-9 : a.v === b.v;
    if (a.t === 'err') return true;
    return a.f.toLowerCase() === b.f.toLowerCase() && a.args.length === b.args.length && a.args.every((x, i) => eq(x, b.args[i]));
  };

  function bind(pat, term, env) {
    if (pat.t === 'var') {
      if (pat.v in env) return eq(env[pat.v], term);
      env[pat.v] = term;
      return true;
    }
    if (pat.t === 'val') return term.t === 'val' && eq(pat, term);
    return term.t === 'app' && pat.t === 'app' && pat.f.toLowerCase() === term.f.toLowerCase() && pat.args.length === term.args.length && pat.args.every((x, i) => bind(x, term.args[i], env));
  }

  function subst(e, env) {
    if (e.t === 'var') return env[e.v] || e;
    if (e.t === 'if') return { t: 'if', c: subst(e.c, env), a: subst(e.a, env), b: subst(e.b, env) };
    return e.args ? { ...e, args: e.args.map((x) => subst(x, env)) } : e;
  }

  const OPS = {
    '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '%': (a, b) => a % b,
    '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b,
  };
  const BUILTIN = { sqrt: (a) => Math.sqrt(a), abs: (a) => Math.abs(a), max: (a, b) => Math.max(a, b), min: (a, b) => Math.min(a, b) };
  const val = (v) => ({ t: 'val', v });
  const isVal = (e, type) => e.t === 'val' && typeof e.v === type;

  /** Une étape : renvoie { e, rule } ou null si le terme est irréductible. */
  function step(e, axioms) {
    if (e.t === 'if') {
      if (isVal(e.c, 'boolean')) return { e: e.c.v ? e.a : e.b, rule: e.c.v ? 'condition vraie' : 'condition fausse' };
      const s = step(e.c, axioms);
      return s && { e: s.e.t === 'err' ? s.e : { ...e, c: s.e }, rule: s.rule };
    }
    if (!e.args) return null;
    if (e.t === 'op' && (e.op === 'or' || e.op === 'and') && isVal(e.args[0], 'boolean')) {
      const stop = e.op === 'or';
      return { e: e.args[0].v === stop ? val(stop) : e.args[1], rule: 'logique' };
    }
    for (let i = 0; i < e.args.length; i++) {
      if (e.args[i].t === 'err') return { e: e.args[i], rule: 'l\'erreur se propage' };
      const s = step(e.args[i], axioms);
      if (s) return { e: { ...e, args: e.args.map((x, k) => (k === i ? s.e : x)) }, rule: s.rule };
    }
    return e.t === 'op' ? stepOp(e) : stepApp(e, axioms);
  }

  function stepOp(e) {
    const [a, b] = e.args;
    if (e.op === '=') return { e: val(eq(a, b)), rule: 'comparaison' };
    if (e.op === '!=') return { e: val(!eq(a, b)), rule: 'comparaison' };
    if (e.op === 'not') return isVal(a, 'boolean') ? { e: val(!a.v), rule: 'logique' } : null;
    if (OPS[e.op] && isVal(a, 'number') && isVal(b, 'number')) return { e: val(OPS[e.op](a.v, b.v)), rule: 'calcul' };
    return null;
  }

  function stepApp(e, axioms) {
    for (const ax of axioms) {
      const env = {};
      if (bind(ax.lhs, e, env)) return { e: subst(ax.rhs, env), rule: ax.text, axiom: true };
    }
    const f = BUILTIN[e.f.toLowerCase()];
    if (f && e.args.length && e.args.every((x) => isVal(x, 'number'))) return { e: val(f(...e.args.map((x) => x.v))), rule: 'calcul' };
    return null;
  }

  const PREC = { or: 1, and: 2, '=': 3, '!=': 3, '<': 3, '>': 3, '<=': 3, '>=': 3, '+': 4, '-': 4, '*': 5, '/': 5, '%': 5 };
  function show(e, up) {
    switch (e.t) {
      case 'val': return typeof e.v === 'string' ? '"' + e.v + '"' : String(typeof e.v === 'number' ? Math.round(e.v * 1e6) / 1e6 : e.v);
      case 'var': return e.v;
      case 'err': return '!' + e.v;
      case 'open': return '(non défini)';
      case 'if': return 'if ' + show(e.c) + ' then ' + show(e.a) + ' else ' + show(e.b);
      case 'op': {
        if (e.op === 'not') return 'not ' + show(e.args[0], 9);
        const p = PREC[e.op];
        const s = show(e.args[0], p) + ' ' + e.op + ' ' + show(e.args[1], p + 1);
        return up > p ? '(' + s + ')' : s;
      }
      default: return e.f + (e.args.length ? '(' + e.args.map((x) => show(x)).join(', ') + ')' : '');
    }
  }

  function reduce(term, axioms) {
    const steps = [{ text: show(term), rule: null }];
    let e = term;
    for (let n = 0; n < MAX_STEPS; n++) {
      const s = step(e, axioms);
      if (!s) return { value: e, steps };
      e = s.e;
      steps.push({ text: show(e), rule: s.rule, axiom: !!s.axiom });
    }
    return { value: e, steps, error: 'La réduction ne s\'arrête pas : la récursion ne rapproche pas du cas de base.' };
  }

  /** Quels couples opération × constructeur ont un axiome ? (règle m × n du cours) */
  function coverage(axioms, operations, constructors) {
    const same = (a, b) => a.toLowerCase() === b.toLowerCase();
    return operations.flatMap((op) => constructors.map((ctor) => ({
      op, ctor,
      ok: axioms.some(({ lhs }) => {
        if (!same(lhs.f, op)) return false;
        const built = lhs.args.filter((a) => a.t === 'app');
        return !built.length || built.some((a) => same(a.f, ctor));
      }),
    })));
  }

  SR.engines.adt = { parseSignature, sameSignature, parseAxioms, parseTerm, reduce, show, eq, coverage };
})(typeof window !== 'undefined' ? window : globalThis);
