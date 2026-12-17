import { defineConfig } from 'vite';
import { readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Empreinte de chaque modèle 3D : ajoutée à l'URL (?v=...), elle change dès que le fichier change.
// Les navigateurs gardent les .glb en cache un jour : sans ça, un modèle mis à jour resterait l'ancien.
const dossier = new URL('./public/models/', import.meta.url);
const empreintes = Object.fromEntries(readdirSync(dossier).filter((f) => f.endsWith('.glb'))
  .map((f) => [f, createHash('sha1').update(readFileSync(new URL(f, dossier))).digest('hex').slice(0, 8)]));

export default defineConfig({
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { host: true },
  define: { __EMPREINTES_MODELES__: JSON.stringify(empreintes) },
});
