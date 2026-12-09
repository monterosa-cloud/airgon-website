const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Apparitions
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target); e.target.classList.add('in');
}), { threshold: .05 });
$$('.reveal').forEach(el => io.observe(el));

// Onglets : coupe du bâtiment
$$('[data-tabs]').forEach(box => {
  const tabs = $$('[data-t]', box), panels = $$('[data-p]', box);
  let timer, i = 0;
  const show = id => {
    box.dataset.active = id;
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.t === id));
    panels.forEach(p => p.classList.toggle('on', p.dataset.p === id));
  };
  // défilement automatique toutes les 4 s ; un clic choisit un métier puis le défilement reprend
  const start = () => {
    clearInterval(timer);
    if (!('auto' in box.dataset) || calm) return;
    timer = setInterval(() => {
      if (box.querySelector(':focus-visible')) return; // pause pendant la navigation au clavier
      i = (i + 1) % tabs.length; show(tabs[i].dataset.t);
    }, +box.dataset.delay || 4000);
  };
  tabs.forEach((t, n) => t.addEventListener('click', () => { i = n; show(t.dataset.t); start(); }));
  show(tabs[0].dataset.t); start();
  // lien direct vers un métier (metiers.html#froid)
  const fromHash = () => {
    const n = tabs.findIndex(t => t.dataset.t === location.hash.slice(1));
    if (n < 0) return;
    i = n; show(tabs[n].dataset.t); start(); box.scrollIntoView();
  };
  fromHash(); addEventListener('hashchange', fromHash);
});

// Équipe : fiche détaillée en fenêtre
$$('[data-open]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal()));
$$('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target === d || e.target.closest('[data-close]')) d.close();
}));

// Contact : profil présélectionné depuis « Postuler »
const profil = document.querySelector('select[name=profil]');
if (profil && location.hash === '#candidat') profil.value = 'candidat';

// Menu des langues : se ferme au clic ailleurs ou avec Échap
$$('.lang').forEach(m => {
  addEventListener('click', e => { if (!m.contains(e.target)) m.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape') m.open = false; });
});

// Langue : on mémorise le choix fait dans le menu, pour qu'il l'emporte sur la langue du navigateur
$$('.lang a[lang]').forEach(a => a.addEventListener('click', () => {
  try { localStorage.setItem('airgon-lang', a.lang); } catch (e) {}
}));
