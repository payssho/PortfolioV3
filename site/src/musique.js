// Lecteur Spotify de la boutique (platines du DJ).
// On utilise l'iFrame API officielle : elle donne lecture / pause / position,
// ce qui permet d'animer les enceintes et le DJ seulement quand la musique joue.
// Le script Spotify n'est chargé qu'au premier clic sur les platines (rien n'est
// envoyé à Spotify tant que le visiteur ne le demande pas).

// Playlist PROVISOIRE : à remplacer par celle de Marius (lien « Partager » de Spotify).
export const PLAYLIST_SPOTIFY = 'https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn';

const SCRIPT = 'https://open.spotify.com/embed/iframe-api/v1';

/** État partagé, lu par les animations 3D (anims.js). */
export const musique = {
  joue: false,      // lecture en cours (ni en pause, ni en chargement)
  position: 0,      // secondes, extrapolée entre deux évènements
  maj: 0,           // performance.now() du dernier évènement
  titre: '',        // URI en cours (pour info)
};

let api = null;          // promesse de l'IFrameAPI
let controleur = null;   // promesse de l'EmbedController
let changement = () => {};

/** Appelé à chaque changement lecture/pause. */
export function surChangement(fn) { changement = fn; }

/** Position courante (s), extrapolée pendant la lecture. */
export function positionCourante() {
  return musique.joue ? musique.position + (performance.now() - musique.maj) / 1000 : musique.position;
}

function chargerApi() {
  if (api) return api;
  api = new Promise((ok, ko) => {
    window.onSpotifyIframeApiReady = (IFrameAPI) => ok(IFrameAPI);
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.async = true;
    s.onerror = () => { api = null; ko(new Error('spotify')); };
    document.head.appendChild(s);
  });
  return api;
}

/** Crée le lecteur dans `el` (remplacé par l'iframe). Renvoie le contrôleur. */
export function creerLecteur(el, hauteur) {
  if (controleur) return controleur;
  controleur = chargerApi().then((IFrameAPI) => new Promise((ok) => {
    IFrameAPI.createController(el, { url: PLAYLIST_SPOTIFY, width: '100%', height: String(hauteur) }, (c) => {
      c.addListener('ready', () => ok(c));
      c.addListener('playback_update', (e) => {
        const d = e?.data || {};
        const avant = musique.joue;
        musique.joue = !d.isPaused && !d.isBuffering && (d.duration ?? 1) > 0;
        musique.position = (d.position || 0) / 1000;
        musique.maj = performance.now();
        if (d.playingURI) musique.titre = d.playingURI;
        if (avant !== musique.joue) changement(musique.joue);
      });
    });
  }));
  controleur.catch(() => { controleur = null; });
  return controleur;
}

export async function lire() { (await controleur)?.resume(); }
export async function basculer() { (await controleur)?.togglePlay(); }
export const lecteurCree = () => !!controleur;
export async function pause() {
  if (!controleur) return;
  try { (await controleur).pause(); } catch { /* lecteur indisponible */ }
}
