/**
 * app.js — Démarrage : routeur, navigation, thème.
 *
 * Adresse : #module ou #module--parametre. Un module est une fonction
 * SRASA.modes[nom](vue, parametre) qui remplit la vue vide qu'on lui donne.
 */
(function (root) {
  'use strict';
  const SR = (root.SRASA = root.SRASA || {});
  const { h, append } = SR.util;

  function route() {
    const [name, ...rest] = (root.location.hash || '#accueil').slice(1).split('--');
    const mode = Object.prototype.hasOwnProperty.call(SR.modes, name) ? name : 'accueil';
    const view = document.getElementById('vue');
    view.replaceChildren();
    try {
      SR.modes[mode](view, rest.join('--') || null);
    } catch (e) {
      view.replaceChildren();
      append(view, [SR.ui.head('Cette page a rencontré une erreur', String((e && e.message) || e)), h('a', { class: 'btn', href: '#accueil' }, 'Revenir à l\'accueil')]);
    }
    const title = view.querySelector('h1');
    document.title = (title && mode !== 'accueil' ? title.textContent + ' · ' : '') + 'GL02, trente points';
    document.querySelectorAll('.nav a').forEach((a) => {
      if (a.getAttribute('href') === '#' + mode) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    root.scrollTo(0, 0);
  }

  function theme() {
    const button = document.getElementById('theme');
    const dark = () => (SR.store.state.theme ? SR.store.state.theme === 'nuit' : root.matchMedia('(prefers-color-scheme: dark)').matches);
    const paint = () => {
      document.documentElement.dataset.theme = dark() ? 'nuit' : 'jour';
      button.textContent = dark() ? 'Mode jour' : 'Mode nuit';
    };
    button.addEventListener('click', () => { const t = dark() ? 'jour' : 'nuit'; SR.store.update((s) => { s.theme = t; }); paint(); });
    paint();
  }

  SR.app = { route };
  theme();
  root.addEventListener('hashchange', () => { route(); document.getElementById('vue').focus({ preventScroll: true }); });
  route();
})(window);
