/**
 * abnf.js — Lit une grammaire ABNF (RFC 5234) et vérifie si un texte la respecte.
 *
 * parse(source)          → { rules, start, errors, warnings }
 * match(grammar, text)   → { ok, pos, line, col, expected } (échec : position la plus lointaine)
 *
 * Choix non évidents :
 *  - reconnaissance par l'algorithme d'Earley : il accepte toute grammaire
 *    hors contexte, y compris ambiguë ou récursive à gauche (E = E "+" T),
 *    qu'un analyseur descendant ferait boucler ;
 *  - le texte est ramené à des fins de ligne « \n » : CRLF et LF reconnaissent
 *    ce caractère, CR ne consomme rien. Une copie juste n'échoue donc pas à
 *    cause des fins de ligne de la machine ;
 *  - VCHAR accepte les accents (souplesse annoncée en cours) ;
 *  - tolérances de copie : 'apostrophes' et « | » sont compris, mais signalés.
 * Invariant : la première règle écrite est le symbole de départ.
 *
 * Exemple : match(parse('r = 1*DIGIT CRLF'), '42\n').ok === true
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.engines = SR.engines || {};
  const NAME = '[\\p{L}][\\p{L}\\p{N}_-]*';
  const HEAD = new RegExp('^\\s*<?(' + NAME + ')>?\\s*(=\\/|::=|=)', 'u');
  const TOKEN = new RegExp([
    '(?<ws>\\s+)', '(?<str>%[siSI])?(?:"(?<dq>[^"]*)"|\'(?<sq>[^\']*)\')',
    '%(?<base>[xXdDbB])(?<num>[0-9A-Fa-f]+(?:-[0-9A-Fa-f]+|(?:\\.[0-9A-Fa-f]+)*))',
    '(?<rep>\\d*\\*\\d*|\\d+)', '<?(?<name>' + NAME + ')>?', '(?<op>[()\\[\\]/|])'].join('|'), 'uy');

  const inRange = (a, b) => (c) => { const k = c.codePointAt(0); return k >= a && k <= b; };
  const oneOf = (s) => (c) => s.includes(c);
  const CORE = {
    alpha: [(c) => /[A-Za-z]/.test(c), 'une lettre'], digit: [(c) => /[0-9]/.test(c), 'un chiffre'],
    hexdig: [(c) => /[0-9A-Fa-f]/.test(c), 'un chiffre hexadécimal'], bit: [oneOf('01'), '0 ou 1'],
    dquote: [oneOf('"'), 'un guillemet'], sp: [oneOf(' '), 'une espace'], htab: [oneOf('\t'), 'une tabulation'],
    wsp: [oneOf(' \t'), 'une espace'], crlf: [oneOf('\n'), 'une fin de ligne'], lf: [oneOf('\n'), 'une fin de ligne'],
    cr: null, char: [inRange(1, 127), 'un caractère'], octet: [inRange(0, 255), 'un caractère'],
    ctl: [(c) => c < ' ' || c === '\x7f', 'un caractère de contrôle'],
    vchar: [(c) => c > ' ' && c !== '\x7f' && c !== '\xa0', 'un caractère visible'],
  };

  // ---------- Lecture de la grammaire ----------
  function stripComment(line) {
    let quote = null;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quote) { if (c === quote) quote = null; } else if (c === '"' || c === "'") quote = c;
      else if (c === ';') return line.slice(0, i);
    }
    return line;
  }

  function tokenize(src, line, out) {
    TOKEN.lastIndex = 0;
    const toks = [];
    while (TOKEN.lastIndex < src.length) {
      const at = TOKEN.lastIndex;
      const m = TOKEN.exec(src);
      if (!m) { out.errors.push({ line, msg: 'Je ne comprends pas « ' + src.slice(at, at + 12).trim() + ' ».' }); return null; }
      const g = m.groups;
      if (g.ws) continue;
      if (g.sq !== undefined) out.single = true;
      if (g.op === '|') out.pipe = true;
      if (g.dq !== undefined || g.sq !== undefined) toks.push({ k: 'lit', s: g.dq !== undefined ? g.dq : g.sq, cs: /s/i.test(g.str || '') });
      else if (g.base) toks.push({ k: 'num', base: { x: 16, d: 10, b: 2 }[g.base.toLowerCase()], s: g.num });
      else if (g.rep) toks.push({ k: 'rep', s: g.rep });
      else if (g.name) toks.push({ k: 'name', s: g.name });
      else toks.push({ k: g.op === '|' ? '/' : g.op });
    }
    return toks;
  }

  /** elements = concat *( "/" concat ) ; renvoie un arbre { t:'alt'|'seq'|'rep'|… }. */
  function parseElements(toks) {
    let i = 0;
    const fail = (msg) => { throw new Error(msg); };
    function alt() {
      const items = [seq()];
      while (toks[i] && toks[i].k === '/') { i++; items.push(seq()); }
      return items.length === 1 ? items[0] : { t: 'alt', items };
    }
    function seq() {
      const items = [];
      while (toks[i] && !['/', ')', ']'].includes(toks[i].k)) items.push(repetition());
      if (!items.length) fail('Il manque un élément autour de « / » ou entre des parenthèses.');
      return items.length === 1 ? items[0] : { t: 'seq', items };
    }
    function repetition() {
      if (toks[i].k !== 'rep') return element();
      const s = toks[i++].s;
      const [a, b] = s.includes('*') ? s.split('*') : [s, s];
      if (!toks[i]) fail('La répétition « ' + s + ' » n\'est suivie de rien.');
      const min = a ? Number(a) : 0;
      const max = b ? Number(b) : Infinity;
      if (max < min) fail('Répétition « ' + s + ' » impossible : le maximum est plus petit que le minimum.');
      return { t: 'rep', min, max, item: element() };
    }
    function element() {
      const k = toks[i++];
      if (k.k === 'name') return { t: 'ref', name: k.s };
      if (k.k === 'lit') return { t: 'lit', s: k.s, cs: k.cs };
      if (k.k === 'num') return { t: 'num', base: k.base, s: k.s };
      const close = { '(': ')', '[': ']' }[k.k];
      if (!close) fail(k.k === 'rep' ? 'Deux répétitions se suivent.' : '« ' + k.k + ' » inattendu.');
      const inner = alt();
      if (!toks[i] || toks[i].k !== close) fail('Il manque « ' + close + ' ».');
      i++;
      return k.k === '[' ? { t: 'rep', min: 0, max: 1, item: inner } : inner;
    }
    const tree = alt();
    if (toks[i]) fail('« ' + toks[i].k + ' » en trop.');
    return tree;
  }

  function refs(node, out) {
    if (node.t === 'ref') out.push(node.name.toLowerCase());
    (node.items || (node.item ? [node.item] : [])).forEach((n) => refs(n, out));
    return out;
  }

  /** Découpe en règles : une ligne « nom = » ouvre une règle, les autres la prolongent. */
  function splitRules(source) {
    const clean = source.replace(/\r/g, '').replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'");
    const blocks = [];
    clean.split('\n').forEach((raw, i) => {
      const line = stripComment(raw);
      if (!line.trim()) return;
      const m = HEAD.exec(line);
      if (m) blocks.push({ name: m[1], op: m[2], body: line.slice(m[0].length), line: i + 1 });
      else if (blocks.length) blocks[blocks.length - 1].body += ' ' + line;
      else blocks.push({ line: i + 1, stray: line.trim() });
    });
    return blocks;
  }

  function parse(source) {
    const out = { rules: new Map(), start: null, errors: [], warnings: [] };
    splitRules(source).forEach((b) => {
      if (b.stray) { out.errors.push({ line: b.line, msg: 'Une règle s\'écrit « nom = éléments ».' }); return; }
      const toks = tokenize(b.body, b.line, out);
      if (!toks) return;
      const key = b.name.toLowerCase();
      if (!toks.length) { out.errors.push({ line: b.line, msg: 'La règle « ' + b.name + ' » est vide.' }); return; }
      let tree;
      try { tree = parseElements(toks); } catch (e) { out.errors.push({ line: b.line, msg: 'Règle « ' + b.name + ' » : ' + e.message }); return; }
      const old = out.rules.get(key);
      if (old && b.op === '=/') out.rules.set(key, { ...old, tree: { t: 'alt', items: [old.tree, tree] } });
      else if (old) out.errors.push({ line: b.line, msg: 'La règle « ' + b.name + ' » est définie deux fois (les noms ne tiennent pas compte de la casse). Pour ajouter une alternative : =/.' });
      else out.rules.set(key, { name: b.name, tree, line: b.line });
      if (!out.start) out.start = key;
      if (b.op === '::=') out.bnf = true;
    });
    check(out);
    return out;
  }

  function check(g) {
    if (!g.start) { if (!g.errors.length) g.errors.push({ line: 1, msg: 'Écris au moins une règle.' }); return; }
    const used = new Set([g.start]);
    g.rules.forEach((r) => refs(r.tree, []).forEach((n) => {
      used.add(n);
      if (!g.rules.has(n) && !(n in CORE)) g.errors.push({ line: r.line, msg: 'La règle « ' + r.name + ' » utilise « ' + n + ' », qui n\'est définie nulle part.' });
    }));
    g.rules.forEach((r, k) => { if (!used.has(k)) g.warnings.push({ line: r.line, msg: 'La règle « ' + r.name + ' » n\'est jamais utilisée.' }); });
    if (g.pipe) g.warnings.push({ line: 0, msg: 'En ABNF, l\'alternative s\'écrit « / » (« | » vient de BNF).' });
    if (g.bnf) g.warnings.push({ line: 0, msg: 'En ABNF, une règle s\'écrit avec « = » (« ::= » vient de BNF).' });
    if (g.single) g.warnings.push({ line: 0, msg: 'Le RFC 5234 écrit les chaînes entre guillemets doubles ("…").' });
  }

  // ---------- Mise à plat : arbre → productions ----------
  function compile(g) {
    const prods = [];           // { lhs, rhs } ; symbole = { nt } ou { test, label }
    const byLhs = new Map();
    let fresh = 0;
    const add = (lhs, rhs) => { const p = { lhs, rhs, id: prods.length }; prods.push(p); if (!byLhs.has(lhs)) byLhs.set(lhs, []); byLhs.get(lhs).push(p); };
    const newNt = () => '#' + (fresh++);

    function terminals(node) {
      if (node.t === 'lit') {
        const label = node.s === '' ? '' : '« ' + node.s + ' »';
        return [...node.s].map((c) => ({ label, test: node.cs ? (x) => x === c : (x) => x.toLowerCase() === c.toLowerCase() }));
      }
      const val = (s) => parseInt(s, node.base);
      if (node.s.includes('-')) { const [a, b] = node.s.split('-').map(val); return [{ label: '%' + node.s, test: inRange(a, b) }]; }
      return node.s.split('.').map(val).filter((k) => k !== 13).map((k) => ({ label: k === 10 ? 'une fin de ligne' : '« ' + String.fromCodePoint(k) + ' »', test: inRange(k, k) }));
    }
    function syms(node) {
      switch (node.t) {
        case 'lit': case 'num': return terminals(node);
        case 'seq': return node.items.flatMap(syms);
        case 'ref': {
          const k = node.name.toLowerCase();
          if (g.rules.has(k)) return [{ nt: k }];
          return CORE[k] ? [{ test: CORE[k][0], label: CORE[k][1] }] : [];
        }
        case 'alt': { const nt = newNt(); node.items.forEach((n) => add(nt, syms(n))); return [{ nt }]; }
        default: return repeat(node);
      }
    }
    function repeat(node) {
      const one = syms(node.item);
      const times = (n) => Array.from({ length: n }, () => one).flat();
      const nt = newNt();
      if (node.max === Infinity) {
        add(nt, times(node.min));
        add(nt, [{ nt }, ...one]);
      } else for (let n = node.min; n <= node.max; n++) add(nt, times(n));
      return [{ nt }];
    }
    g.rules.forEach((r, k) => add(k, syms(r.tree)));
    return { byLhs, nullable: nullables(prods) };
  }

  function nullables(prods) {
    const set = new Set();
    for (let grown = true; grown;) {
      grown = false;
      prods.forEach((p) => { if (!set.has(p.lhs) && p.rhs.every((s) => s.nt && set.has(s.nt))) { set.add(p.lhs); grown = true; } });
    }
    return set;
  }

  // ---------- Earley ----------
  function match(g, input) {
    const text = [...input.replace(/\r\n?/g, '\n')];
    const { byLhs, nullable } = g.compiled || (g.compiled = compile(g));
    let far = { pos: 0, expected: new Set() };
    let sets = [newSet()];
    (byLhs.get(g.start) || []).forEach((p) => push(sets[0], p, 0, 0));
    let accepted = false;
    for (let i = 0; i <= text.length; i++) {
      const cur = sets[i];
      const next = newSet();
      for (let j = 0; j < cur.items.length; j++) {
        const { p, dot, from } = cur.items[j];
        const s = p.rhs[dot];
        if (!s) (sets[from].waiting.get(p.lhs) || []).slice().forEach((w) => push(cur, w.p, w.dot + 1, w.from));
        else if (s.nt) {
          if (!cur.waiting.has(s.nt)) cur.waiting.set(s.nt, []);
          cur.waiting.get(s.nt).push(cur.items[j]);
          (byLhs.get(s.nt) || []).forEach((q) => push(cur, q, 0, i));
          if (nullable.has(s.nt)) push(cur, p, dot + 1, from);
        } else {
          if (i > far.pos) far = { pos: i, expected: new Set() };
          if (i === far.pos) far.expected.add(s.label);
          if (i < text.length && s.test(text[i])) push(next, p, dot + 1, from);
        }
      }
      if (i === text.length) accepted = cur.items.some((it) => it.p.lhs === g.start && it.from === 0 && !it.p.rhs[it.dot]);
      else if (!next.items.length) {
        const done = cur.items.some((it) => it.p.lhs === g.start && it.from === 0 && !it.p.rhs[it.dot]);
        if (done) { if (i > far.pos) far = { pos: i, expected: new Set() }; far.expected.add('la fin du fichier'); }
        break;
      }
      sets.push(next);
    }
    const before = text.slice(0, far.pos).join('');
    return { ok: accepted, pos: far.pos, line: before.split('\n').length, col: far.pos - before.lastIndexOf('\n'), expected: [...far.expected].filter(Boolean) };
  }

  function newSet() { return { items: [], keys: new Set(), waiting: new Map() }; }
  function push(set, p, dot, from) {
    const key = p.id + ',' + dot + ',' + from;
    if (set.keys.has(key)) return;
    set.keys.add(key);
    set.items.push({ p, dot, from });
  }

  SR.engines.abnf = { parse, match };
})(typeof window !== 'undefined' ? window : globalThis);
