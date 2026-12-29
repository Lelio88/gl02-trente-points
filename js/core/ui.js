/**
 * ui.js — Composants d'interface partagés.
 *
 * head    : en-tête de page ; blocks : contenu d'un chapitre ; mcq : question à choix
 * editor  : zone de code (Tab insère deux espaces, Échap rend la touche Tab au clavier)
 * results : verdict d'une vérification automatique ; note : encadré
 * Invariant : ces fonctions rendent des nœuds et ne touchent jamais au stockage.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const { h, p, code, rich, append } = SR.util;

  function head(title, lead, back) {
    return h('header', { class: 'page-head' },
      back ? h('a', { class: 'back', href: back.href }, '← ' + back.label) : null,
      h('h1', null, title), lead ? p(lead, 'lead') : null);
  }

  const note = (kind, label, ...body) => h('div', { class: 'note note-' + kind },
    h('strong', { class: 'note-label' }, label), body.flat().map((b) => (typeof b === 'string' ? p(b) : b)));

  const table = (headRow, rows) => h('div', { class: 'table-wrap', tabindex: '0' }, h('table', null,
    h('thead', null, h('tr', null, headRow.map((c) => h('th', { scope: 'col', html: rich(c) })))),
    h('tbody', null, rows.map((r) => h('tr', null, r.map((c) => h('td', { html: rich(c) })))))));

  const list = (items) => h('ul', { class: 'bullets' }, items.map((i) => h('li', { html: rich(i) })));

  function blocks(items, lang) {
    return items.map((b) => {
      switch (b.t) {
        case 'p': return p(b.s);
        case 'h': return h('h2', null, b.s);
        case 'list': return list(b.items);
        case 'code': return code(b.s, lang);
        case 'table': return table(b.head, b.rows);
        case 'trap': return note('trap', 'Piège', b.s);
        case 'copy': return note('copy', 'À écrire sur la copie', b.s);
        case 'link': return h('p', null, h('a', { class: 'btn', href: b.href }, b.s));
        default: return null;
      }
    });
  }

  /** Question à choix unique. o : { q, code, c, a, why, onAnswer }. */
  function mcq(o) {
    const order = SR.util.shuffle(o.c.map((_, i) => i));
    const why = h('div', { class: 'mcq-why', 'aria-live': 'polite' });
    const buttons = order.map((idx) => h('button', { type: 'button', class: 'choice', onclick: () => answer(idx) },
      h('span', { html: rich(o.mono ? '`' + o.c[idx] + '`' : o.c[idx]) })));
    function answer(idx) {
      const ok = idx === o.a;
      buttons.forEach((b, k) => {
        b.disabled = true;
        if (order[k] === o.a) b.classList.add('is-right');
        else if (order[k] === idx) b.classList.add('is-wrong');
      });
      append(why, [note(ok ? 'ok' : 'trap', ok ? 'Juste' : 'Faux', o.why)]);
      if (o.onAnswer) o.onAnswer(ok);
    }
    return h('div', { class: 'mcq' }, h('p', { class: 'mcq-q', html: rich(o.q) }), o.code ? code(o.code, 'js') : null, h('div', { class: 'choices' }, buttons), why);
  }

  let serial = 0;
  function editor(label, value, onInput, opts) {
    const id = 'ed-' + (++serial);
    const o = opts || {};
    const area = h('textarea', { id, class: o.prose ? 'field prose' : 'field mono', spellcheck: o.prose ? 'true' : 'false', autocapitalize: 'off', autocomplete: 'off', rows: o.rows || 8, placeholder: o.placeholder });
    area.value = value || '';
    let tabFree = false;
    area.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') tabFree = true;
      else if (e.key === 'Tab' && !e.shiftKey && !tabFree && !o.prose) {
        e.preventDefault();
        area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end');
        area.dispatchEvent(new Event('input'));
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && o.onRun) { e.preventDefault(); o.onRun(); }
    });
    area.addEventListener('blur', () => { tabFree = false; });
    const fit = () => { area.style.height = 'auto'; area.style.height = Math.max(area.scrollHeight + 2, 60) + 'px'; };
    area.addEventListener('input', () => { fit(); if (onInput) onInput(area.value); });
    root.requestAnimationFrame(fit);
    return { el: h('div', { class: 'editor' }, h('label', { for: id }, label), area), area, get value() { return area.value; }, set value(v) { area.value = v; fit(); } };
  }

  function results(r) {
    const done = r.items.filter((i) => i.ok).length;
    const full = r.items.length > 0 && done === r.items.length && !r.errors.length;
    return h('div', { class: 'results' },
      h('p', { class: 'verdict ' + (full ? 'is-ok' : 'is-todo') }, full ? 'Tout est juste.' : r.errors.length ? 'À corriger d\'abord :' : done + ' vérification' + (done > 1 ? 's' : '') + ' sur ' + r.items.length + '.'),
      r.errors.length ? h('ul', { class: 'errors' }, r.errors.map((e) => h('li', null, e))) : null,
      (r.warnings || []).length ? h('ul', { class: 'warnings' }, r.warnings.map((e) => h('li', null, e))) : null,
      r.items.length ? h('ul', { class: 'checks' }, r.items.map((i) => h('li', { class: i.ok ? 'is-ok' : 'is-ko' },
        h('span', { class: 'mark', 'aria-hidden': 'true' }, i.ok ? '✓' : '✗'),
        h('div', null, h('span', { class: 'sr' }, i.ok ? 'Réussi : ' : 'Raté : '), i.label, i.detail ? h('span', { class: 'detail' }, i.detail) : null)))) : null,
      (r.missing || []).length ? note('info', 'Cas sans axiome', r.missing.map((m) => m.op + ' sur ' + m.ctor).join(', ') + '.') : null,
      (r.logs || []).length ? h('div', null, h('p', { class: 'small' }, 'Console'), code(r.logs.join('\n'), 'texte')) : null);
  }

  /** Liste de points de barème à cocher ; onChange(part cochée, de 0 à 1). */
  function rubric(points, onChange) {
    const boxes = points.map(() => h('input', { type: 'checkbox' }));
    boxes.forEach((b) => b.addEventListener('change', () => onChange(boxes.filter((x) => x.checked).length / boxes.length)));
    return h('fieldset', { class: 'rubric' }, h('legend', null, 'Coche ce qui est vraiment dans ta réponse'),
      points.map((t, i) => h('label', null, boxes[i], h('span', { html: rich(t) }))));
  }

  const meter = (value, label, part) => h('div', { class: 'meter' + (part ? ' part-' + part : ''), role: 'img', 'aria-label': label }, h('i', { style: { '--v': Math.max(0, Math.min(1, value)) } }));

  SR.ui = { head, note, table, list, blocks, mcq, editor, results, rubric, meter };
})(window);
