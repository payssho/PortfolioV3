import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import './style.css';
import * as THREE from 'three';
import { Engine } from './three/engine.js';
import { City } from './three/city.js';
import { Interior, UNIVERS, CATEGORIES } from './three/interiors.js';
import { Panda } from './three/panda.js';
import { TEXTS, INFOS, PROJETS } from './i18n.js';
import { repondre } from './chat.js';
import { creerLecteur, lire, basculer, pause as pauseMusique, surChangement, musique, lecteurCree } from './musique.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const ORDRE = ['ia', 'dev', 'creatif'];
const ICONES = {
  ia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
  dev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
  creatif: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
};

// ---------- état ----------
const etat = {
  lang: localStorage.getItem('lang') || (navigator.language?.startsWith('fr') ? 'fr' : 'en'),
  mode: 'ville',        // 'ville' | 'ia' | 'dev' | 'creatif'
  focus: null,          // univers survolé/sélectionné à l'accueil
  interieurs: {},
  transition: false,
};
const T = () => TEXTS[etat.lang];

// ---------- 3D ----------
const engine = new Engine($('#scene'));
const city = new City(engine);
const panda = new Panda($('#panda-slot'));
engine.overlays.push(panda);

// ---------- i18n ----------
function get(obj, path) { return path.split('.').reduce((o, k) => o?.[k], obj); }
function appliquerLangue() {
  document.documentElement.lang = etat.lang;
  $$('[data-t]').forEach((el) => { el.textContent = get(T(), el.dataset.t) ?? ''; });
  $$('[data-aria]').forEach((el) => el.setAttribute('aria-label', get(T(), el.dataset.aria)));
  $$('[data-ph]').forEach((el) => el.setAttribute('placeholder', get(T(), el.dataset.ph)));
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === etat.lang)));
  $('.aide-clavier kbd:nth-of-type(3)').textContent = etat.lang === 'fr' ? 'Entrée' : 'Enter';
  if (etat.mode === 'ville' && typeof tutoEtape !== 'undefined' && tutoEtape >= 0) etapeTuto();
  else if (etat.mode === 'ville') direBulle(estMobile() ? T().pandaMobile : T().pandaAccueil, T().suggestions);
  else { construireVues(); majHudGalerie(); }
  for (const p of Object.values(etat.interieurs)) p.then((i) => i.majPanneaux());
  if (typeof reduireLecteur === 'function') reduireLecteur($('#lecteur').classList.contains('reduit'));
}
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  etat.lang = b.dataset.lang; localStorage.setItem('lang', etat.lang); appliquerLangue();
}));
$$('.carte-univers').forEach((b) => { b.querySelector('.ico').innerHTML = ICONES[b.dataset.univers]; });

const estMobile = () => innerWidth < 760;
function majMobile() {
  document.body.classList.toggle('mobile', estMobile());
  $('#hero-toggle').setAttribute('aria-expanded', String(!estMobile()));
  $('#tagline').hidden = estMobile();
}
majMobile();
addEventListener('resize', () => {
  const m = document.body.classList.contains('mobile');
  if (m !== estMobile()) { majMobile(); if (etat.mode === 'ville') { const h = city.homeView(); engine.jumpTo(h.pos, h.target); } }
});
$('#hero-toggle').addEventListener('click', () => {
  if (!estMobile()) return;
  const open = $('#hero-toggle').getAttribute('aria-expanded') !== 'true';
  $('#hero-toggle').setAttribute('aria-expanded', String(open));
  $('#tagline').hidden = !open;
});

// ---------- tutos (affichés une seule fois) ----------
const vu = (k) => localStorage.getItem(k) === '1';
function finirTuto(k, el) {
  localStorage.setItem(k, '1');
  $(el)?.classList.add('tuto-fini');
}
if (vu('tuto-univers')) $('#tuto-univers').classList.add('tuto-fini');
if (vu('tuto-visite')) $('#tuto-visite').classList.add('tuto-fini');

// ---------- bulle du panda ----------
function direBulle(texte, suggestions = []) {
  const bulle = $('#bulle');
  bulle.style.animation = 'none'; void bulle.offsetWidth; bulle.style.animation = '';
  $('#bulle-texte').textContent = texte;
  const s = $('#bulle-suggestions');
  s.innerHTML = '';
  for (const q of suggestions) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = q;
    b.addEventListener('click', () => { ouvrirChat(); envoyer(q); });
    s.append(b);
  }
}

let bulleTimer;
function bulleTemporaire(texte) {
  clearTimeout(bulleTimer);
  $('#bulle').classList.remove('cachee');
  direBulle(texte);
  bulleTimer = setTimeout(() => { if (etat.mode !== 'ville') $('#bulle').classList.add('cachee'); }, 9000);
}

// ---------- accueil : survol / sélection des univers ----------
function setFocus(key, depuisScene = false) {
  if (etat.focus === key || etat.mode !== 'ville') return;
  etat.focus = key;
  $$('.carte-univers').forEach((b) => b.classList.toggle('actif', b.dataset.univers === key));
  city.focus = key;
  city.setFocus(key);
  if (key) {
    chargerInterieur(key); // préchargement dès le survol : l'entrée est quasi instantanée
    panda.play('Pointe', { once: true });
    panda.lookTowards({ ia: 0.5, dev: 0.15, creatif: -0.3 }[key]);
  } else panda.lookTowards(0);
  if (depuisScene && key) $(`.carte-univers[data-univers="${key}"]`).focus({ preventScroll: true });
}
$$('.carte-univers').forEach((b) => {
  // pendant une entrée/sortie, le survol ne doit pas détourner la caméra
  b.addEventListener('mouseenter', () => { if (!etat.transition) setFocus(b.dataset.univers); });
  b.addEventListener('focus', () => { if (!etat.transition) setFocus(b.dataset.univers); });
  b.addEventListener('click', () => { finirTuto('tuto-univers', '#tuto-univers'); entrer(b.dataset.univers); });
});
$('#liste-univers').addEventListener('mouseleave', () => { if (!etat.transition && !document.activeElement?.classList.contains('carte-univers')) setFocus(null); });

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('#fiche').hidden) return fermerFiche();
    if (!$('#chat').hidden) return fermerChat();
    if (!$('#contact').hidden) return basculerContact(false);
    const choix = $('#choix-filtre');
    if (choix && !choix.hidden) { choix.hidden = true; return $('#hud-galerie .filtre-btn')?.focus(); }
    if (etat.mode !== 'ville') return retourVille();
  }
  if (e.target.matches('input')) return;
  if (etat.mode === 'ia' && hudVisible() && $('#fiche').hidden && $('#chat').hidden) {
    const int = interieurCourant();
    if (int && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); int.defiler(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (int && e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); agir({ type: 'ouvrir_cible' }, null, int); return; }
  }
  if (etat.mode !== 'ville') return;
  if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    finirTuto('tuto-univers', '#tuto-univers');
    const i = ORDRE.indexOf(etat.focus);
    const n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % 3 : (i + 2) % 3;
    $(`.carte-univers[data-univers="${ORDRE[i < 0 ? 0 : n]}"]`).focus();
  }
});

// ---------- entrer dans un univers / revenir ----------
const fondu = (on) => new Promise((r) => { $('#fondu').classList.toggle('on', on); setTimeout(r, engine.reducedMotion ? 0 : 460); });

async function entrer(key) {
  if (etat.transition || etat.mode !== 'ville') return;
  etat.transition = true;
  setFocus(key);
  panda.play('Marche');
  const charge = chargerInterieur(key);
  await city.flyToDoor(key);
  await fondu(true);
  const int = await charge;
  engine.setWorld(int);
  int.goTo(vueEntree(key), true);
  etat.mode = key;
  document.body.dataset.mode = key;
  construireVues();
  $('#visite').hidden = false;
  if (key === 'ia') int.onChange = majHudGalerie;
  if (key === 'creatif') { brancherTele(int); musiqueBoutique(); }
  majHudGalerie();
  panda.play('Salut', { once: true });
  panda.lookTowards(0);
  bulleTemporaire(T().bienvenue[key]);
  await fondu(false);
  etat.transition = false;
}

// Première vue à l'intérieur (la façade se regarde depuis la ville, ce n'est pas une entrée)
const vueEntree = (key) => UNIVERS[key].vues.find((v) => !v.ville).id;

// Change de vue ; si on passe de la rue (ville) à l'intérieur ou l'inverse, petit fondu.
async function allerVue(int, id) {
  const v = int.vueById(id);
  if (!v || etat.transition) return;
  const monde = v.ville ? city : int;
  if (monde === engine.world) { int.goTo(id); majVues(id); return; }
  etat.transition = true;
  $('#etiquette').hidden = true;
  int.setHover(null);
  await fondu(true);
  int.goTo(id, true);
  majVues(id);
  await fondu(false);
  etat.transition = false;
}

function chargerInterieur(key) {
  if (!etat.interieurs[key]) {
    const int = new Interior(engine, key);
    int.libelle = (id) => T().vues[id];
    int.villeMonde = city;
    if (key === 'ia') int.onChange = () => majHudGalerie();
    etat.interieurs[key] = int.load().then(() => int);
  }
  return etat.interieurs[key];
}

async function retourVille() {
  if (etat.transition) return;
  etat.transition = true;
  fermerFiche();
  fermerLecteur();
  await fondu(true);
  etat.mode = 'ville';
  document.body.dataset.mode = 'ville';
  $('#visite').hidden = true;
  $('#hud-galerie').hidden = true;
  $('#etiquette').hidden = true;
  // si on revient depuis la façade, l'intérieur prêté à la ville retourne dans sa propre scène
  for (const p of Object.values(etat.interieurs)) p.then((i) => i.placerDansLaVille(false));
  engine.setWorld(city);
  const key = etat.focus;
  const h = city.homeView();
  engine.jumpTo(h.pos, h.target);
  etat.focus = null;
  setFocus(key);
  $('#bulle').classList.remove('cachee');
  direBulle(estMobile() ? T().pandaMobile : T().pandaAccueil, T().suggestions);
  await fondu(false);
  etat.transition = false;
}
$('#retour-ville').addEventListener('click', retourVille);

function construireVues() {
  const int = etat.interieurs[etat.mode];
  const cont = $('#vues');
  cont.innerHTML = '';
  for (const v of UNIVERS[etat.mode].vues) {
    const b = document.createElement('button');
    b.type = 'button'; b.role = 'tab'; b.dataset.vue = v.id;
    b.textContent = T().vues[v.id];
    b.setAttribute('aria-selected', 'false');
    b.addEventListener('click', async () => { finirTuto('tuto-visite', '#tuto-visite'); allerVue(await int, v.id); });
    cont.append(b);
  }
  int.then((i) => majVues(i.vue?.id));
}
function majVues(id) { $$('#vues button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.vue === id))); }

// ---------- pointeur : survol et clic dans la scène ----------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let downAt = null;
function viser(e) {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, engine.camera);
}
function interieurCourant() { return engine.world instanceof Interior ? engine.world : null; }

$('#scene').addEventListener('pointermove', (e) => {
  if (etat.transition || e.pointerType === 'touch') return;
  viser(e);
  if (etat.mode === 'ville') {
    const k = city.pick(ray);
    document.body.classList.toggle('survol-objet', !!k);
    if (k) setFocus(k, true);
    return;
  }
  const int = interieurCourant();
  if (!int) {
    // façade vue depuis la rue : survoler la boutique propose d'entrer
    const k = city.pick(ray) === etat.mode;
    document.body.classList.toggle('survol-objet', k);
    const et = $('#etiquette');
    if (k) { et.hidden = false; et.textContent = '→ ' + T().vues[vueEntree(etat.mode)]; et.style.left = e.clientX + 'px'; et.style.top = e.clientY + 'px'; }
    else et.hidden = true;
    return;
  }
  const o = int.pick(ray);
  int.setHover(o);
  document.body.classList.toggle('survol-objet', !!o);
  const et = $('#etiquette');
  if (o) { et.hidden = false; et.textContent = libelleAction(o); et.style.left = e.clientX + 'px'; et.style.top = e.clientY + 'px'; }
  else et.hidden = true;
});
$('#scene').addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
$('#scene').addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6 || etat.transition) return; // c'était un glisser
  viser(e);
  if (etat.mode === 'ville') { const k = city.pick(ray); if (k) { finirTuto('tuto-univers', '#tuto-univers'); entrer(k); } return; }
  finirTuto('tuto-visite', '#tuto-visite');
  const int = interieurCourant();
  if (!int) {
    if (city.pick(ray) === etat.mode) etat.interieurs[etat.mode].then((i) => allerVue(i, vueEntree(etat.mode)));
    return;
  }
  const o = int.pick(ray);
  if (o) agir(o.userData.action, o, int);
});

function libelleAction(o) {
  const a = o.userData.action;
  const fr = etat.lang === 'fr';
  switch (a.type) {
    case 'projet': case 'ecran_projet': case 'ouvrir_cible': return fr ? 'Voir le projet' : 'View project';
    case 'liste': return fr ? 'Tous les projets' : 'All projects';
    case 'info': return INFOS[etat.lang][a.id]?.[0] ?? '…';
    case 'playlist': return '♪ ' + (musique.joue ? T().lecteur.pause : T().lecteur.ecouter);
    case 'vue': return '→ ' + T().vues[a.id];
    case 'escalier': {
      const int = interieurCourant();
      const dest = int?.vue?.id === a.vers ? a.retour : a.vers;
      const niveau = (v) => ({ atelier: -1, mezzanine: 1 }[v] || 0);
      return (niveau(dest) > niveau(int?.vue?.id) ? '↑ ' : '↓ ') + T().vues[dest];
    }
    case 'cv': return 'CV';
    case 'contact': return T().contact;
    case 'defiler': return a.sens > 0 ? (fr ? 'Projet suivant' : 'Next project') : (fr ? 'Projet précédent' : 'Previous project');
    case 'filtre': {
      const actif = interieurCourant()?.galerie?.filtre === o.userData.categorie;
      return actif ? (fr ? 'Retirer le filtre' : 'Clear filter') : (fr ? 'Filtrer : ' : 'Filter: ') + T().categories[o.userData.categorie];
    }
    default: return o.name;
  }
}

function agir(a, o, int) {
  panda.play('Parle', { once: true });
  switch (a.type) {
    case 'projet': return ouvrirProjet(a.id);
    case 'ecran_projet': return ouvrirProjet('ia-' + o.userData.projet);
    case 'ouvrir_cible': { const c = int.ecranCible(); return c ? ouvrirProjet('ia-' + c.userData.projet) : toast(etat.lang === 'fr' ? 'Aucun écran dans le viseur' : 'No screen in the crosshair'); }
    case 'liste': return ouvrirListe(a.univers);
    case 'info': return ouvrirInfo(a.id);
    case 'playlist': return platines();
    case 'vue': return allerVue(int, a.id);
    case 'escalier': { const dest = int.vue?.id === a.vers ? a.retour : a.vers; return allerVue(int, dest); }
    case 'cv': return toast(T().cvBientot);
    case 'contact': return basculerContact(true);
    case 'defiler': return int.defiler(a.sens);
    case 'filtre': return int.choisirFiltre(o.userData.categorie);
  }
}

// HUD du data center : projet visé, flèches, ouverture et écran de choix du filtre.
// Il n'apparaît que face aux écrans (vues « Projets » et « Pupitre »).
function hudVisible() {
  const int = interieurCourant();
  return etat.mode === 'ia' && !!int?.galerie && ['projets', 'pupitre'].includes(int.vue?.id);
}
function majHudGalerie() {
  const hud = $('#hud-galerie');
  const int = interieurCourant();
  if (!hudVisible()) { hud.hidden = true; return; }
  const fr = etat.lang === 'fr';
  const g = T().galerie;
  const { n, total } = int.rangCible();
  const f = int.galerie.filtre;
  const ouvert = hud.querySelector('.choix-filtre') && !hud.querySelector('.choix-filtre').hidden;
  hud.hidden = false;
  // on garde le focus clavier sur le même bouton après la mise à jour
  const focusSel = hud.contains(document.activeElement) ? (document.activeElement.dataset.d ? `[data-d="${document.activeElement.dataset.d}"]` : document.activeElement.classList.contains('go') ? '.go' : '.filtre-btn') : null;
  hud.innerHTML = `
    <button type="button" class="rond" data-d="-1" aria-label="${g.precedent}">◀</button>
    <span class="hud-cible">${total ? `${g.projet} <b>${n}</b> / ${total}` : g.vide}</span>
    <button type="button" class="rond" data-d="1" aria-label="${g.suivant}">▶</button>
    <button type="button" class="bouton bouton-primaire petit go"${total ? '' : ' disabled'}>${g.ouvrir}</button>
    <button type="button" class="bouton bouton-secondaire petit filtre-btn" aria-expanded="${ouvert}" aria-controls="choix-filtre">${g.filtre} : <b>${f ? T().categories[f] : g.tous}</b> ▾</button>
    <div id="choix-filtre" class="choix-filtre" role="listbox" aria-label="${g.filtre}"${ouvert ? '' : ' hidden'}>
      <button type="button" role="option" data-f="" aria-selected="${!f}">${g.tous}</button>
      ${CATEGORIES.map((c) => `<button type="button" role="option" data-f="${c}" aria-selected="${f === c}" class="cat-${c}">${T().categories[c]}</button>`).join('')}
    </div>
    <small class="hud-aide">${fr ? '← → pour défiler · Entrée pour ouvrir' : '← → to browse · Enter to open'}</small>`;
  if (focusSel) hud.querySelector(focusSel)?.focus();
  hud.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => int.defiler(+b.dataset.d)));
  hud.querySelector('.go').addEventListener('click', () => agir({ type: 'ouvrir_cible' }, null, int));
  hud.querySelector('.filtre-btn').addEventListener('click', (e) => {
    const c = hud.querySelector('.choix-filtre');
    c.hidden = !c.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!c.hidden));
    if (!c.hidden) c.querySelector('[aria-selected="true"]')?.focus();
  });
  hud.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
    hud.querySelector('.choix-filtre').hidden = true;
    int.setFiltre(b.dataset.f || null);
    hud.querySelector('.filtre-btn')?.focus();
  }));
}

// ---------- fiche projet / info ----------
function ouvrirProjet(id) {
  const p = PROJETS.find((x) => x.id === id) || PROJETS[0];
  const t = T().fiche;
  const memes = PROJETS.filter((x) => x.univers === p.univers);
  const suivant = memes[(memes.indexOf(p) + 1) % memes.length];
  const fiche = $('#fiche');
  fiche.innerHTML = `
    <header class="panneau-tete">
      <button class="bouton" type="button" data-fermer>← ${t.retour}</button>
      <span class="fil-ariane">${T().univers[p.univers]} › ${p.titre}</span>
      <button class="rond" type="button" data-fermer aria-label="${T().fermer}">✕</button>
    </header>
    <div class="fiche-corps">
      <div class="apercu"><button class="bouton bouton-primaire" type="button" data-essayer>▶ ${t.essayer}</button></div>
      <div class="onglets" role="tablist">${t.onglets.map((o, i) => `<button type="button" role="tab" aria-selected="${i === 0}">${o}</button>`).join('')}</div>
      <h3 id="fiche-titre">${p.titre} (placeholder)</h3>
      <div class="puces"><span class="puce annee">${p.annee}</span>${p.tags.map((x) => `<span class="puce">${x}</span>`).join('')}</div>
      <p>${etat.lang === 'fr' ? 'Résumé du projet en une ou deux phrases (placeholder). Ce qu’il fait, pour qui, et pourquoi c’est intéressant.' : 'One or two sentence project summary (placeholder). What it does, for whom, and why it matters.'}</p>
      <h4>${t.competences}</h4>
      <div class="comp"><div>Front-end<div class="niveau" style="--n:80%"></div></div><div>Back-end<div class="niveau" style="--n:60%"></div></div><div>UX / UI<div class="niveau" style="--n:45%"></div></div></div>
    </div>
    <footer class="fiche-pied">
      <button class="bouton bouton-primaire" type="button" data-essayer>${t.essayerProjet} →</button>
      <a class="bouton bouton-secondaire" href="https://github.com/payssho" target="_blank" rel="noopener">${t.code} ↗</a>
      <button class="lien" type="button" data-suivant="${suivant.id}">${t.suivant} →</button>
    </footer>`;
  montrerFiche();
}
function ouvrirListe(univers) {
  const t = T().fiche;
  const fiche = $('#fiche');
  const liste = PROJETS.filter((p) => p.univers === univers);
  fiche.innerHTML = `
    <header class="panneau-tete"><h2 id="fiche-titre">${t.tousProjets} · ${T().univers[univers]}</h2><button class="rond" type="button" data-fermer aria-label="${T().fermer}">✕</button></header>
    <ul class="fiche-corps liste-projets">${liste.map((p) => `<li><button type="button" data-projet="${p.id}"><b>${p.titre}</b><span>${p.annee} · ${p.tags.join(', ')}</span><span class="fleche" aria-hidden="true">→</span></button></li>`).join('')}</ul>`;
  montrerFiche();
  fiche.querySelectorAll('[data-projet]').forEach((b) => b.addEventListener('click', () => ouvrirProjet(b.dataset.projet)));
}
function ouvrirInfo(id) {
  const [titre, texte] = INFOS[etat.lang][id] || ['…', ''];
  const fiche = $('#fiche');
  fiche.innerHTML = `
    <header class="panneau-tete"><h2 id="fiche-titre">${titre}</h2><button class="rond" type="button" data-fermer aria-label="${T().fermer}">✕</button></header>
    <div class="fiche-corps"><p>${texte}</p></div>`;
  montrerFiche();
}
function montrerFiche() {
  const fiche = $('#fiche');
  fiche.hidden = false;
  document.body.classList.add('fiche-ouverte');
  fiche.querySelectorAll('[data-fermer]').forEach((b) => b.addEventListener('click', fermerFiche));
  fiche.querySelectorAll('[data-essayer]').forEach((b) => b.addEventListener('click', () => toast(etat.lang === 'fr' ? 'Démo live : à brancher (placeholder)' : 'Live demo: to be wired (placeholder)')));
  fiche.querySelector('[data-suivant]')?.addEventListener('click', (e) => ouvrirProjet(e.currentTarget.dataset.suivant));
  fiche.querySelectorAll('.onglets button').forEach((b) => b.addEventListener('click', () => fiche.querySelectorAll('.onglets button').forEach((x) => x.setAttribute('aria-selected', String(x === b)))));
  fiche.querySelector('button')?.focus();
}
function fermerFiche() {
  $('#fiche').hidden = true;
  document.body.classList.remove('fiche-ouverte');
}

// ---------- lecteur Spotify (platines du DJ) ----------
// Sur ordinateur, le lecteur Spotify est accroché au mur derrière le DJ (écran Ecran_DJ, rendu en CSS 3D
// par-dessus la scène) et une petite barre en bas à gauche garde lecture/pause dans les autres vues.
// Sur mobile, l'écran mural serait illisible : le lecteur reste dans la carte en bas.
// Clic sur les platines ou l'écran : lance la musique ; si elle joue déjà, pause.
const MUR = { pos: new THREE.Vector3(12.8, 2.42, -13.87), largeur: 1.8, px: [360, 152] };
let mural = null; // { obj, css, scene }
function creerMural() {
  const css = new CSS3DRenderer();
  css.domElement.className = 'calque-mural';
  document.body.insertBefore(css.domElement, $('#scene').nextSibling);
  const el = document.createElement('div');
  el.className = 'mur-spotify';
  el.style.width = MUR.px[0] + 'px'; el.style.height = MUR.px[1] + 'px';
  el.innerHTML = '<div></div>';
  const obj = new CSS3DObject(el);
  obj.position.copy(MUR.pos);
  obj.scale.setScalar(MUR.largeur / MUR.px[0]);
  const scene = new THREE.Scene();
  scene.add(obj);
  const taille = () => css.setSize(innerWidth, innerHeight);
  taille(); addEventListener('resize', taille);
  engine.updaters.add(() => {
    const int = engine.world;
    obj.visible = etat.mode === 'creatif' && int instanceof Interior && int.vue?.id === 'dj' && !engine.flight && !$('#lecteur').hidden;
    css.render(scene, engine.camera);
  });
  mural = { obj, css, el: el.firstChild };
  return mural;
}
// Télé du DJ : toujours allumée, elle montre la playlist (titre, état, égaliseur) depuis toutes les vues.
// En vue DJ sur ordinateur, le vrai lecteur Spotify vient se poser par-dessus.
let tele = null;
function brancherTele(int) {
  if (tele) return;
  // La dalle exportée de Blender est mal placée : on pose notre propre écran devant le cadre Ecran_DJ.
  int.scene.traverse((o) => { if (/Ecran_DJ_Dalle/.test(o.name)) o.visible = false; });
  const L = 1.8, H = 0.76;
  const dalle = new THREE.Mesh(new THREE.PlaneGeometry(L, H));
  dalle.position.set(MUR.pos.x, MUR.pos.y, -13.885);
  int.scene.add(dalle);
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * H / L);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  dalle.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  tele = { c, x: c.getContext('2d'), tex, dernier: -1, joue: null, lang: null };
  engine.updaters.add((dt, t) => {
    if (engine.world !== int) return;
    // on ne redessine que si l'état change, ou ~12 fois par seconde quand l'égaliseur bouge
    if (musique.joue === tele.joue && etat.lang === tele.lang && (!musique.joue || t - tele.dernier < 0.08)) return;
    tele.joue = musique.joue; tele.lang = etat.lang; tele.dernier = t;
    dessinerTele(t);
  });
  dessinerTele(0);
  document.fonts?.ready.then(() => dessinerTele(0));
}
function dessinerTele(t) {
  const { c, x } = tele, W = c.width, H = c.height;
  const fond = x.createLinearGradient(0, 0, W, H);
  fond.addColorStop(0, '#1b1626'); fond.addColorStop(1, '#3a1d2e');
  x.fillStyle = fond; x.fillRect(0, 0, W, H);
  // disque vinyle qui tourne pendant la lecture
  const cx = H * 0.5, cy = H * 0.5, r = H * 0.36, a = musique.joue ? t * 2.2 : 0;
  x.fillStyle = '#0c0c10'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.strokeStyle = '#2b2b33'; x.lineWidth = 2;
  for (const k of [0.82, 0.66, 0.5]) { x.beginPath(); x.arc(cx, cy, r * k, 0, 7); x.stroke(); }
  x.fillStyle = '#ff5a5f'; x.beginPath(); x.arc(cx, cy, r * 0.3, 0, 7); x.fill();
  x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18, r * 0.05, 0, 7); x.fill();
  // texte
  const L = T().lecteur, gx = H * 0.98;
  x.fillStyle = '#fff3d6';
  x.textBaseline = 'alphabetic';
  const place = W - gx - 18;
  let fs = Math.round(H * 0.2);
  do { x.font = `700 ${fs}px "Fredoka Variable", system-ui, sans-serif`; fs -= 2; } while (x.measureText('♪ ' + L.tele).width > place && fs > 12);
  x.fillText('♪ ' + L.tele, gx, H * 0.42);
  x.font = `600 ${Math.round(Math.min(H * 0.13, fs * 0.75))}px "Nunito Variable", system-ui, sans-serif`;
  x.fillStyle = musique.joue ? '#7be0b0' : '#ffcf6e';
  x.fillText(musique.joue ? L.enLecture : L.cliquer + ' ▶', gx, H * 0.66);
  // égaliseur
  for (let i = 0; i < 14; i++) {
    const h = musique.joue ? (0.25 + 0.75 * Math.abs(Math.sin(t * (3 + i * 0.7) + i * 1.3))) : 0.12;
    x.fillStyle = i % 3 === 0 ? '#ff5a5f' : i % 3 === 1 ? '#ffcf6e' : '#7be0b0';
    x.fillRect(gx + i * W * 0.032, H * 0.9 - h * H * 0.15, W * 0.022, h * H * 0.15);
  }
  tele.tex.needsUpdate = true;
}

// En entrant dans la boutique, la playlist démarre toute seule (le clic d'entrée autorise le son).
// Si le navigateur bloque quand même la lecture, la télé invite à cliquer.
function musiqueBoutique() {
  const l = $('#lecteur');
  l.hidden = false;
  const auMur = !estMobile();
  l.classList.toggle('mural', auMur);
  if (!lecteurCree()) {
    if (auMur) lancer((mural || creerMural()).el, MUR.px[1]);
    else lancer($('#lecteur-spotify'), 80);
  } else lire();
  reduireLecteur(true);
}

async function platines() {
  const l = $('#lecteur');
  if (lecteurCree() && !l.hidden) { basculer(); return; }
  l.hidden = false;
  const auMur = !estMobile();
  l.classList.toggle('mural', auMur);
  reduireLecteur(false);
  if (!lecteurCree()) {
    if (auMur) {
      const m = mural || creerMural();
      const int = interieurCourant();
      if (int && int.vue?.id !== 'dj') allerVue(int, 'dj');
      lancer(m.el, MUR.px[1]);
    } else lancer($('#lecteur-spotify'), 80);
  } else lire();
}
async function lancer(el, hauteur) {
  try {
    await creerLecteur(el, hauteur);
    lire();
  } catch {
    toast(T().lecteur.erreur);
    $('#lecteur').hidden = true;
  }
}
function reduireLecteur(force) {
  const l = $('#lecteur');
  const reduit = force ?? !l.classList.contains('reduit');
  l.classList.toggle('reduit', reduit);
  const b = $('#lecteur-reduire');
  b.textContent = reduit ? '+' : '–';
  b.setAttribute('aria-expanded', String(!reduit));
  b.setAttribute('aria-label', reduit ? T().lecteur.agrandir : T().lecteur.reduire);
  majBoutonLecture();
}
function majBoutonLecture() {
  const b = $('#lecteur-lecture');
  b.textContent = musique.joue ? '❚❚' : '▶';
  b.setAttribute('aria-label', musique.joue ? T().lecteur.pause : T().lecteur.ecouter);
}
function fermerLecteur() {
  pauseMusique();
  $('#lecteur').hidden = true;
}
$('#lecteur-lecture').addEventListener('click', () => basculer());
$('#lecteur-reduire').addEventListener('click', () => reduireLecteur());
reduireLecteur(false);
$('#lecteur-fermer').addEventListener('click', fermerLecteur);
surChangement((joue) => { $('#lecteur').classList.toggle('joue', joue); $('#etiquette').hidden = true; majBoutonLecture(); });

// ---------- contact ----------
function basculerContact(force) {
  const p = $('#contact');
  const ouvrir = force ?? p.hidden;
  p.hidden = !ouvrir;
  $('#contact-btn').setAttribute('aria-expanded', String(ouvrir));
  document.body.classList.toggle('contact-ouvert', ouvrir);
  if (ouvrir) { fermerChat(); p.querySelector('button').focus(); }
}
$('#contact-btn').addEventListener('click', () => basculerContact());
$('#contact-fermer').addEventListener('click', () => basculerContact(false));
$$('.copier').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copie); } catch { /* presse-papiers indisponible */ }
  toast(T().copie);
}));
$('#cv-btn').addEventListener('click', () => toast(T().cvBientot));
$$('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); toast(T().lienBientot); }));
$('#logo').addEventListener('click', () => toast(T().cvBientot)); // le CV PDF arrivera plus tard

// ---------- chat ----------
function ouvrirChat() {
  $('#chat').hidden = false;
  document.body.classList.add('chat-ouvert');
  $('#panda-slot').setAttribute('aria-expanded', 'true');
  basculerContact(false);
  if (!$('#chat-fil').children.length) {
    ajouterMessage('panda', etat.lang === 'fr' ? "Salut ! Tu cherches quelque chose en particulier ? Je connais tous les projets de Marius." : "Hi! Looking for something in particular? I know all of Marius's projects.");
    majSuggestions(T().suggestions);
  }
  panda.play('Salut', { once: true });
  $('#chat-input').focus();
}
function fermerChat() {
  $('#chat').hidden = true;
  document.body.classList.remove('chat-ouvert');
  $('#panda-slot').setAttribute('aria-expanded', 'false');
}
$('#panda-slot').addEventListener('click', () => ($('#chat').hidden ? ouvrirChat() : fermerChat()));
$('#chat-fermer').addEventListener('click', fermerChat);
$('#chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#chat-input').value.trim();
  if (!v) return;
  $('#chat-input').value = '';
  envoyer(v);
});
function majSuggestions(list) {
  const s = $('#chat-suggestions');
  s.innerHTML = '';
  for (const q of list) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = q;
    b.addEventListener('click', () => envoyer(q));
    s.append(b);
  }
}
function ajouterMessage(qui, texte, actions = []) {
  const li = document.createElement('li');
  li.className = qui;
  li.append(texte);
  if (actions.length) {
    const d = document.createElement('div');
    d.className = 'actions';
    for (const a of actions) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = a.label;
      b.addEventListener('click', () => executer(a));
      d.append(b);
    }
    li.append(d);
  }
  $('#chat-fil').append(li);
  li.scrollIntoView({ block: 'end', behavior: 'smooth' });
}
function envoyer(q) {
  ajouterMessage('moi', q);
  const r = repondre(q, etat.lang);
  setTimeout(() => {
    ajouterMessage('panda', r.texte, r.actions);
    panda.play(r.actions.some((a) => a.type === 'univers') ? 'Pointe' : 'Parle', { once: true });
  }, 450);
}
async function executer(a) {
  if (a.type === 'univers') {
    if (estMobile()) fermerChat();
    if (etat.mode !== 'ville') await retourVille();
    return entrer(a.key);
  }
  if (a.type === 'contact') return basculerContact(true);
  if (a.type === 'cv') return toast(T().cvBientot);
}

// ---------- première visite : le panda présente le portfolio ----------
const TUTO_FOCUS = [null, 'ia', 'dev', 'creatif', null];
let tutoEtape = -1;
function lancerTutoAccueil() {
  tutoEtape = 0;
  $('#bulle').classList.add('tuto');
  $('#bulle-tuto').hidden = false;
  etapeTuto();
}
function etapeTuto() {
  const tt = T().tuto;
  const derniere = tutoEtape === tt.etapes.length - 1;
  direBulle(tt.etapes[tutoEtape]);
  $('#tuto-suivant').textContent = derniere ? tt.fin : tt.suivant + ' →';
  $('#tuto-passer').hidden = derniere;
  const f = TUTO_FOCUS[tutoEtape];
  etat.focus = undefined; // force la mise à jour
  setFocus(f);
  panda.play(tutoEtape === 0 ? 'Salut' : f ? 'Pointe' : 'Parle', { once: true });
}
function finirTutoAccueil() {
  tutoEtape = -1;
  localStorage.setItem('accueil-vu', '1');
  $('#bulle').classList.remove('tuto');
  $('#bulle-tuto').hidden = true;
  setFocus(null);
  direBulle(estMobile() ? T().pandaMobile : T().pandaAccueil, T().suggestions);
}
$('#tuto-suivant').addEventListener('click', () => {
  if (tutoEtape >= T().tuto.etapes.length - 1) return finirTutoAccueil();
  tutoEtape++; etapeTuto();
});
$('#tuto-passer').addEventListener('click', finirTutoAccueil);

// ---------- toast ----------
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

// ---------- démarrage ----------
appliquerLangue();
const h = city.homeView();
engine.jumpTo(h.pos, h.target);
engine.setWorld(city);
Promise.all([
  city.load((k) => { $('#loader-bar').style.width = Math.round(k * 90) + '%'; }),
  panda.load(),
]).then(() => {
  $('#loader-bar').style.width = '100%';
  $('#loader').classList.add('fini');
  if (!vu('accueil-vu')) setTimeout(lancerTutoAccueil, 600);
  setTimeout(() => $('#loader').remove(), 700);
}).catch((err) => {
  console.error(err);
  $('#loader-text').textContent = 'Erreur de chargement 3D';
});

// Accès debug pour les captures automatisées
window.__proto = { engine, city, etat, entrer, retourVille, ouvrirChat, ouvrirProjet, basculerContact, setFocus };
