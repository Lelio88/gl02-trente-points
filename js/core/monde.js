/**
 * monde.js — Branche le jeu sur GL02 : questions, cours, crédit auprès de la juge, ton de l'avocat.
 *
 * Les questions « Lire du code » rejoignent les chapitres modules et fonctions. Une réponse juste
 * au premier passage est retenue dans state.camp.q, et le score du QCM du chapitre en profite.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const S = SR.store;
  const MODULES = ['l-radio', 'l-tokenize', 'l-choco', 'l-async', 'l-parse'];
  const chap = (id) => SR.data.cours.find((c) => c.id === id);
  const lire = (ch) => (ch === 'modules' ? SR.data.lire.filter((x) => MODULES.includes(x.id)) : ch === 'fonctions' ? SR.data.lire.filter((x) => !MODULES.includes(x.id)) : []);
  const forme = (q, id, ch, mono) => ({ id, ch, q: q.q, code: q.code, c: q.c, right: [q.a], why: q.why, mono: mono || q.mono });
  const questions = (ch) => [...chap(ch).qcm.map((q, i) => forme(q, ch + '-' + i, ch)), ...lire(ch).map((q) => forme(q, q.id, ch, !/readFile|require/.test(q.code)))];
  const su = () => S.state.camp.q || {};
  const PIQUES = ["Maître Flou : « Objection ! Par principe. »", "Maître Flou : « Tout dépend de ce qu'on entend par là. »", "Maître Flou : « Le tribunal appréciera votre hésitation. »", "Maître Flou : « Plus ou moins, dirons-nous ? »", "Maître Flou : « Mon client a un avis nuancé sur ce point. »", "Maître Flou : « C'est une question d'interprétation. »"];
  let tour = -1;
  function apprendre(q, verdict) {
    S.update((s) => {
      s.camp = { ...s.camp, q: { ...(s.camp.q || {}), [q.id]: verdict === 'juste' } };
      if (q.id.startsWith('l-') && verdict === 'juste') s.lire[q.id] = true;
      const qcm = chap(q.ch).qcm.map((_, i) => q.ch + '-' + i);
      if (qcm.every((id) => id in s.camp.q)) s.quiz[q.ch] = Math.max(s.quiz[q.ch] || 0, qcm.filter((id) => s.camp.q[id]).length / qcm.length);
    });
  }
  SR.monde = {
    questions, apprendre,
    connue: (q) => (q.id in su() ? (su()[q.id] ? 2 : 0) : 1),
    fiche: (ch) => { S.update((s) => { s.read[ch] = true; }); return SR.util.h('article', { class: 'dossier sheet part-' + chap(ch).part }, SR.ui.blocks(chap(ch).blocks, chap(ch).part === 'A' ? 'spec' : 'js')); },
    depart: (m) => ({ credit: m.chrono ? 5 : 4 }),
    jauges: { credit: ['Crédit auprès de la juge', 'La juge fronce les sourcils : crédit −N.', "Trois justes d'affilée : la juge te rend un point de crédit."] },
    joker: 'Consulter Nadia : deux réponses en moins', valider: 'Affirmer',
    pique: () => PIQUES[(tour = (tour + 1) % PIQUES.length)],
    retour: 'Maître Flou : « Revenons sur ce point, voulez-vous ? »',
    serie: (n) => 'Objection retenue ! ' + n + " justes d'affilée.",
    defaite: "La juge ne te suit plus. L'audience est ajournée : relis tes pièces et reviens.",
    x: (k) => (k % 2 ? 78 : 6),
    pion: '<svg viewBox="0 0 64 64"><path d="M32 2v18" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="5" r="5" fill="currentColor"/><rect x="8" y="20" width="48" height="36" rx="8" fill="#b3261e"/><rect x="14" y="28" width="15" height="14" rx="2" fill="#dfeaf2"/><rect x="35" y="28" width="15" height="14" rx="2" fill="#dfeaf2"/></svg>',
  };
})(window);
