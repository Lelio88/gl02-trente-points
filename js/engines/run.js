/**
 * run.js — Exécute le JavaScript de l'élève : modules CommonJS (require /
 * module.exports), console capturée et un petit Jasmine (describe, it, expect…).
 *
 * run(job)  → Promise<résultat>, dans un Web Worker arrêté au bout de 2 s
 * core(job) → résultat, exécution directe (tests Node, ou repli sans Worker)
 *   job     = { files: { nom: source }, main, spec, checks: [{ expr }] }
 *   résultat = { logs, error, specs: [{ name, status, message }], values: [{ ok, value, error }] }
 *
 * Choix non évidents :
 *  - `core` est autonome (aucune variable extérieure) car son texte est recopié
 *    tel quel dans le Worker ;
 *  - le Worker sert à couper une boucle infinie sans figer la page. Le code vient
 *    de l'élève et tourne chez lui : ce n'est pas une barrière de sécurité, et le
 *    site n'exécute jamais un code reçu par un lien ;
 *  - comme dans Jasmine, `this` est partagé entre beforeAll/beforeEach et it, et
 *    les fonctions fléchées le perdent.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  SR.engines = SR.engines || {};
  const TIMEOUT = 2000;

  function core(job) {
    const logs = [];
    const show = (v, depth) => {
      const d = depth || 0;
      if (typeof v === 'string') return d ? '"' + v + '"' : v;
      if (typeof v === 'function') return '[Function' + (v.name ? ': ' + v.name : '') + ']';
      if (v === null || typeof v !== 'object') return Object.is(v, -0) ? '-0' : String(v);
      if (v instanceof Error) return v.name + ': ' + v.message;
      if (v instanceof Date) return 'Date(' + v.toISOString() + ')';
      if (d > 4) return '…';
      if (Array.isArray(v)) return '[' + v.map((x) => show(x, d + 1)).join(', ') + ']';
      return '{' + Object.keys(v).map((k) => k + ': ' + show(v[k], d + 1)).join(', ') + '}';
    };
    const lit = (v) => show(v, 1);
    const log = (...a) => { if (logs.length < 200) logs.push(a.map((x) => show(x)).join(' ')); };
    const console = { log, info: log, warn: log, error: log };

    const equal = (a, b) => {
      if (Object.is(a, b) || a === b) return true;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
      if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
      const ka = Object.keys(a);
      return ka.length === Object.keys(b).length && ka.every((k) => k in b && equal(a[k], b[k]));
    };

    // ---------- require / module.exports ----------
    const key = (n) => n.replace(/^.*[\\/]/, '').replace(/\.js$/, '').toLowerCase();
    const cache = {};
    const files = {};
    Object.keys(job.files || {}).forEach((n) => { files[key(n)] = job.files[n]; });
    const evaluate = (src, tail, extra) => {
      const module = { exports: {} };
      const names = Object.keys(extra || {});
      const fn = new Function('require', 'module', 'exports', 'console', ...names, src + '\n' + (tail || ''));
      const out = fn(require, module, module.exports, console, ...names.map((k) => extra[k]));
      return { module, out };
    };
    function require(name) {
      const k = key(String(name));
      if (!(k in files)) throw new Error("Cannot find module '" + name + "'");
      if (!cache[k]) { cache[k] = { exports: {} }; cache[k] = evaluate(files[k]).module; }
      return cache[k].exports;
    }

    // ---------- Jasmine ----------
    const suite = (name, parent, off) => ({ name, parent, off, items: [], beforeAll: [], beforeEach: [], afterEach: [], afterAll: [] });
    const top = suite('', null, false);
    let current = top;
    let failures = null;
    const describe = (name, fn, off) => {
      const s = suite(name, current, off || current.off);
      current.items.push({ suite: s });
      const up = current;
      current = s;
      try { fn(); } finally { current = up; }
    };
    const it = (name, fn) => { current.items.push({ name, fn, off: current.off || !fn }); };
    const xit = (name) => { current.items.push({ name, off: true }); };
    const hook = (kind) => (fn) => { current[kind].push(fn); };

    const matchers = {
      toBe: (a, b) => a === b || Object.is(a, b), toEqual: (a, b) => equal(a, b),
      toBeDefined: (a) => a !== undefined, toBeUndefined: (a) => a === undefined, toBeNull: (a) => a === null,
      toBeTruthy: (a) => !!a, toBeFalsy: (a) => !a, toBeTrue: (a) => a === true, toBeFalse: (a) => a === false,
      toBeNaN: (a) => Number.isNaN(a), toBeGreaterThan: (a, b) => a > b, toBeLessThan: (a, b) => a < b,
      toBeGreaterThanOrEqual: (a, b) => a >= b, toBeLessThanOrEqual: (a, b) => a <= b,
      toBeCloseTo: (a, b, p) => Math.abs(a - b) < Math.pow(10, -(p === undefined ? 2 : p)) / 2,
      toContain: (a, b) => (typeof a === 'string' ? a.includes(b) : Array.from(a).some((x) => equal(x, b))),
      toMatch: (a, b) => new RegExp(b).test(a), toHaveSize: (a, n) => (Array.isArray(a) ? a.length : Object.keys(a).length) === n,
      toBeInstanceOf: (a, c) => a instanceof c,
      toThrow: (f) => { try { f(); return false; } catch (e) { return true; } },
      toThrowError: (f, m) => { try { f(); return false; } catch (e) { return m === undefined || (m instanceof RegExp ? m.test(e.message) : typeof m === 'string' ? e.message === m : e instanceof m); } },
    };
    let asserts = 0;
    const expect = (actual) => {
      const make = (neg) => {
        const o = {};
        Object.keys(matchers).forEach((m) => {
          o[m] = (...args) => {
            asserts++;
            if (matchers[m](actual, ...args) !== neg) return;
            if (failures) failures.push('Expected ' + lit(actual) + (neg ? ' not' : '') + ' ' + m.replace(/([A-Z])/g, ' $1').toLowerCase() + (args.length ? ' ' + args.map(lit).join(', ') : '') + '.');
          };
        });
        return o;
      };
      return Object.assign(make(false), { not: make(true) });
    };
    const jasmineApi = {
      describe, it, xit, expect, xdescribe: (n, f) => describe(n, f, true),
      beforeAll: hook('beforeAll'), beforeEach: hook('beforeEach'), afterEach: hook('afterEach'), afterAll: hook('afterAll'),
    };

    const specs = [];
    const chain = (s) => (s ? [...chain(s.parent), s] : []);
    function runSuite(s, up, path) {
      const ctx = Object.create(up);
      let broken = null;
      const active = (x) => x.items.some((i) => (i.suite ? active(i.suite) : !i.off));
      if (active(s)) s.beforeAll.forEach((f) => { try { f.call(ctx, () => {}); } catch (e) { broken = 'beforeAll : ' + show(e); } });
      s.items.forEach((item) => {
        if (item.suite) { runSuite(item.suite, ctx, [...path, item.suite.name]); return; }
        const name = [...path, item.name].join(' ');
        if (item.off) { specs.push({ name, status: 'pending' }); return; }
        const self = Object.create(ctx);
        failures = broken ? [broken] : [];
        asserts = 0;
        const guard = (f) => { try { f.call(self, () => {}); } catch (e) { failures.push(show(e)); } };
        chain(s).forEach((x) => x.beforeEach.forEach(guard));
        guard(item.fn);
        chain(s).reverse().forEach((x) => x.afterEach.forEach(guard));
        specs.push({ name, status: failures.length ? 'fail' : 'ok', message: failures.join('\n'), asserts });
        failures = null;
      });
      s.afterAll.forEach((f) => { try { f.call(ctx, () => {}); } catch (e) { logs.push('afterAll : ' + show(e)); } });
    }

    // ---------- Déroulé ----------
    const result = { logs, error: null, specs, values: [] };
    try {
      if (job.main !== undefined) {
        const list = (job.checks || []).map((c) => '() => (' + c.expr + '\n)').join(',\n');
        const { module, out } = evaluate(job.main, 'return [' + list + '];');
        cache['élève'] = module;
        (job.checks || []).forEach((c, i) => {
          try {
            const v = out[i]();
            result.values.push({ ok: equal(v, c.expect), value: lit(v), expected: lit(c.expect) });
          } catch (e) { result.values.push({ ok: false, error: show(e), expected: lit(c.expect) }); }
        });
      }
      if (job.spec !== undefined) {
        evaluate(job.spec, '', jasmineApi);
        runSuite(top, {}, []);
      }
    } catch (e) { result.error = (e instanceof SyntaxError ? 'Code incomplet ou mal fermé (' + e.message + ')' : show(e)); }
    return result;
  }

  function run(job) {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined') return Promise.resolve(core(job));
    return new Promise((resolve) => {
      let worker;
      let url;
      try {
        url = URL.createObjectURL(new Blob(['const core = ' + core.toString() + ';\nonmessage = (e) => postMessage(core(e.data));'], { type: 'text/javascript' }));
        worker = new Worker(url);
      } catch (e) { resolve(core(job)); return; }
      const end = (r) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); resolve(r); };
      const failed = (msg) => end({ logs: [], specs: [], values: [], error: msg });
      const timer = setTimeout(() => failed('Arrêté après 2 secondes : boucle infinie ?'), TIMEOUT);
      worker.onmessage = (e) => end(e.data);
      worker.onerror = (e) => { e.preventDefault(); failed(e.message || 'Erreur à l\'exécution'); };
      worker.postMessage(job);
    });
  }

  SR.engines.run = { core, run };
})(typeof window !== 'undefined' ? window : globalThis);
