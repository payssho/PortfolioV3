// Captures automatiques : node tools/shot.cjs <scénario> [largeur] [hauteur]
const { chromium } = require('playwright');
const [,, scen = 'accueil', W = '1440', H = '900'] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  const logs = []; p.on('console', (m) => logs.push(m.type() + ': ' + m.text())); p.on('pageerror', (e) => logs.push('PAGEERR ' + e.message));
  await p.addInitScript(([l, t]) => { localStorage.setItem('lang', l); if (!t) localStorage.setItem('accueil-vu', '1'); }, [process.env.LANG_UI || 'fr', process.env.TUTO]);
  await p.goto('http://localhost:4173/');
  await p.waitForFunction(() => !document.querySelector('#loader'), null, { timeout: 120000 });
  await p.waitForTimeout(2500);
  const steps = require('./scenarios.cjs')[scen];
  for (const s of steps) { if (typeof s === 'number') await p.waitForTimeout(s); else if (typeof s === 'string') await p.screenshot({ path: `/tmp/claude-0/shots/${scen}-${s}-${W}.png` }); else await s(p); }
  const info = await p.evaluate(() => ({ calls: window.__proto.engine.renderer.info.render.calls, tris: window.__proto.engine.renderer.info.render.triangles }));
  console.log(JSON.stringify(info)); console.log(logs.filter(l => !l.includes('GPU stall')).slice(0, 20).join('\n'));
  await b.close();
})();
