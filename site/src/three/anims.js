// Petites animations "procédurales" pilotées par la propriété Blender `anim` (userData.anim).
import * as THREE from 'three';
import { musique, positionCourante } from '../musique.js';

// Intensité « musique » (0 = silence, 1 = lecture), lissée pour éviter les à-coups.
// Le tempo est fixe (on n'a pas accès au son lui-même) mais suit la position de lecture :
// les enceintes s'arrêtent net à la pause et reprennent au même temps.
const BPM = 92;
let niveau = 0;
let battement = 0; // 0..1, pic à chaque temps

const handlers = {
  nuage: (o, b, t) => { o.position.x = b.p.x + ((t * 1.2 + b.seed * 40) % 80) - 40; },
  oiseau: (o, b, t) => {
    const a = t * 0.35 + b.seed * 6;
    o.position.set(b.p.x + Math.cos(a) * 8, b.p.y + Math.sin(t * 2 + b.seed) * 0.6, b.p.z + Math.sin(a) * 8);
    o.rotation.y = -a;
  },
  soleil: (o, b, t) => { o.scale.setScalar(1 + Math.sin(t * 0.8) * 0.02); },
  eau: (o, b, t) => { o.position.y = b.p.y + Math.sin(t * 0.9 + b.seed) * 0.05; },
  jet_eau: (o, b, t) => { o.scale.y = b.s.y * (1 + Math.sin(t * 3) * 0.12); },
  guirlande: (o, b, t, m) => glow(m, 0.6 + 0.4 * Math.sin(t * 2.5)),
  passant: (o, b, t) => {
    // aller-retour lent sur quelques mètres, petit rebond de marche
    const a = t * 0.25 + b.seed * 10;
    const d = Math.sin(a) * 3;
    o.position.x = b.p.x + d * Math.cos(b.seed * 6);
    o.position.z = b.p.z + d * Math.sin(b.seed * 6);
    o.position.y = b.p.y + Math.abs(Math.sin(t * 6 + b.seed * 3)) * 0.08;
  },
  // intérieurs
  ventilateur: (o, b, t) => { o.rotation.z = t * 8; },
  lancer: (o, b, t) => {
    const k = (t * 0.5 + b.seed) % 1;
    o.position.set(b.p.x - k * 1.6, b.p.y + Math.sin(k * Math.PI) * 0.9, b.p.z + k * 0.4);
  },
  // boutique : n'animent que lorsque la playlist joue
  woofer: (o, b) => { const s = 1 + battement * niveau * 0.07; o.scale.set(b.s.x * s, b.s.y * s, b.s.z * s); },
  dj_danse: (o, b, t) => {
    const p = positionCourante() * BPM / 60 * Math.PI;
    o.position.y = b.p.y + Math.abs(Math.sin(p)) * 0.07 * niveau;
    o.rotation.y = b.r.y + Math.sin(p * 0.5) * 0.18 * niveau + Math.sin(t * 0.6) * 0.03 * (1 - niveau);
  },
  vinyle: (o, b, t, m) => glow(m, 0.55 + 0.45 * niveau * (0.6 + 0.4 * battement)),
  neon: (o, b, t, m) => glow(m, Math.random() > 0.985 ? 0.3 : 1),
  lampe_chaude: (o, b, t, m) => glow(m, 0.9 + 0.1 * Math.sin(t * 1.3)),
  leds_serveurs: (o, b, t, m) => glow(m, 0.55 + 0.45 * Math.abs(Math.sin(t * 2 + b.seed * 5))),
  rotation_holo: (o, b, t) => { o.rotation.y = t * 0.6; o.position.y = b.p.y + Math.sin(t * 1.5) * 0.04; },
  pulse: (o, b, t) => { o.scale.setScalar(1 + Math.sin(t * 3) * 0.04); },
  // `defilement` (écrans du data center) est géré par la salle elle-même : il dépend de la navigation.
};

function glow(mats, k) {
  for (const m of mats) if (m.emissive) m.emissiveIntensity = k;
}

/** Collecte les objets animés d'une scène et renvoie une fonction update(dt, t). */
export function collectAnims(root) {
  const list = [];
  root.traverse((o) => {
    const kind = o.userData?.anim;
    if (!kind || !handlers[kind]) return;
    const mats = [];
    o.traverse((c) => { if (c.isMesh) mats.push(c.material); });
    list.push({ o, kind, mats, b: { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone(), seed: Math.random() } });
  });
  return (dt, t) => {
    niveau += ((musique.joue ? 1 : 0) - niveau) * Math.min(1, dt * 4);
    const k = (positionCourante() * BPM / 60) % 1;
    battement = Math.exp(-k * 7); // attaque franche puis décroissance, comme un kick
    for (const a of list) handlers[a.kind](a.o, a.b, t, a.mats);
  };
}

export const tmpV = new THREE.Vector3();
