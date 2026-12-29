/**
 * util.js — Outils partagés : création de DOM, texte balisé, coloration, dates.
 *
 * Choix : pas de framework. h() construit les éléments, et tout texte passé en
 * enfant devient un nœud texte. Seuls les contenus écrits dans js/data passent par
 * rich(), qui échappe le HTML puis comprend **gras** et `code`. Pas d'italique :
 * l'astérisque est un opérateur ABNF, omniprésent dans ces textes.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});

  function append(el, kids) {
    kids.flat(Infinity).forEach((k) => {
      if (k === null || k === undefined || k === false) return;
      el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    });
    return el;
  }

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') Object.entries(v).forEach(([p, x]) => el.style.setProperty(p, x));
      else el.setAttribute(k, v === true ? '' : v);
    });
    return append(el, kids);
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function rich(s) {
    const codes = [];
    return esc(s)
      .replace(/`([^`]+)`/g, (_, c) => '\u0001' + (codes.push(c) - 1) + '\u0001')
      .replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>')
      .replace(/\u0001(\d+)\u0001/g, (_, i) => '<code>' + codes[i] + '</code>');
  }
  const p = (s, cls) => h('p', { class: cls, html: rich(s) });

  const KEYWORDS = {
    js: 'var let const function return if else for of in new this true false null undefined typeof throw try catch module exports require describe it xit expect beforeEach beforeAll afterEach afterAll',
    spec: 'if then else elsif ssi true false vrai faux exception',
    texte: '',
  };
  /** Coloration minimale. lang : 'js', 'spec' (ABNF, axiomes) ou 'texte'. */
  function highlight(src, lang) {
    const words = new Set((KEYWORDS[lang] || '').split(' '));
    const re = lang === 'js'
      ? /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|([A-Za-z_$][\w$]*)|(\d+(?:\.\d+)?)/g
      : /(\/\/[^\n]*|(?:^|\s);[^\n]*)|("[^"\n]*")|([\p{L}_][\p{L}\w-]*)|(\d+(?:\.\d+)?)/gmu;
    if (lang === 'texte') return esc(src);
    return replaceTokens(src, re, (m) => {
      if (m[1]) return ['cm', m[1]];
      if (m[2]) return ['st', m[2]];
      if (m[3]) return [words.has(m[3].toLowerCase()) ? 'kw' : /^[A-Z]{2,}$/.test(m[3]) && lang === 'spec' ? 'ty' : '', m[3]];
      return ['nu', m[4]];
    });
  }
  function replaceTokens(src, re, classify) {
    let out = '';
    let last = 0;
    for (const m of src.matchAll(re)) {
      const [cls, text] = classify(m);
      out += esc(src.slice(last, m.index)) + (cls ? '<span class="' + cls + '">' + esc(text) + '</span>' : esc(text));
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }
  const code = (src, lang) => h('pre', { class: 'code', tabindex: '0', html: highlight(src, lang || 'spec') });

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const pct = (x) => Math.round(Math.max(0, Math.min(1, x)) * 100);
  const points = (x) => (Math.round(x * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 1 });
  /** Nombre de nuits avant l'examen : 1 la veille, 0 le jour même. */
  function daysUntil(date, now) {
    const day = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((day(date) - day(now || new Date())) / 86400000);
  }

  SR.util = { h, append, esc, rich, p, code, highlight, shuffle, pct, points, daysUntil };
})(window);
