// Gera index.html, compositions/*.html e assets/roteiro.js a partir do roteiro do projeto Remotion (vst-editpro).
// uso: node tools/build.mjs anuncio | reels
//   anuncio: CTA final "saiba mais" (cta/cta_audio.mp4)
//   reels:   CTA de seguir depois de "...ou gravação" (cta/cta_seguir.mp4) + CTA final "comenta PRODUÇÃO" (cta/cta_producao.mp3)
import fs from 'node:fs';
const FORMATO = process.argv[2] || 'anuncio';
if (!['anuncio', 'reels'].includes(FORMATO)) throw new Error('formato: anuncio | reels');
const R = JSON.parse(fs.readFileSync('../vst-editpro/src/roteiro.json', 'utf8'));
R.formato = FORMATO;
// correções de texto: o Lúcio fala "staccato" (a transcrição ouviu "destacados")
for (const w of R.palavras) if (w.t === 'destacados') w.t = 'staccato';
for (const g of R.legenda) g.txt = g.txt.replace(/destacados/g, 'staccato');
// palavras de um áudio de CTA -> eventos {palavra: tempo no filme}
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const lerCta = (json, t0, corte) => {
  const TR = JSON.parse(fs.readFileSync(json, 'utf8')), TW = Array.isArray(TR) ? TR : TR.words, ev = {};
  for (const w of TW) { const b = norm(w.text || w.word) || 'x'; let k = b, n = 1; while (k in ev) k = b + ++n; ev[k] = +(t0 + w.start - corte).toFixed(3); }
  return {ev, fim: +(t0 + TW[TW.length - 1].end - corte + 0.45).toFixed(3)};
};
if (FORMATO === 'reels') {
  // abre um buraco depois da cena do VST ("...ou gravação") e encaixa o CTA de seguir
  const T = R.planos.find((p) => p.cena === 'vst').fim, CORTE = 0.3;
  const s = lerCta('cta/seg/transcript.json', T, CORTE), D = +(s.fim - T).toFixed(3);
  const sh = (x) => (x >= T - 1e-3 ? +(x + D).toFixed(3) : x), shE = (x) => (x > T + 1e-3 ? +(x + D).toFixed(3) : x); // início / fim
  for (const w of R.palavras) { w.s = sh(w.s); w.e = shE(w.e); }
  for (const g of R.legenda) { if (g.s < T && g.e > T) g.e = T; g.s = sh(g.s); g.e = shE(g.e); if (g.ws) g.ws = g.ws.map(sh); }
  for (const c of R.cortes) c.out0 = sh(c.out0);
  for (const p of R.planos) { p.ini = sh(p.ini); p.fim = shE(p.fim); for (const k in p.ev ?? {}) p.ev[k] = sh(p.ev[k]); }
  const i = R.planos.findIndex((p) => p.cena === 'vst') + 1;
  R.planos.splice(i, 0, {cena: 'seguir', ini: T, fim: s.fim, cap_y: 1500, cap_n: 'SIGA', ev: s.ev});
  R.dur = +(R.dur + D).toFixed(3);
  R.seguir = {arquivo: 'cta/cta_seguir.mp4', ini: T, corte: CORTE};
}
// CTA final: só texto na tela, com a voz do áudio
const CTA_T = R.dur;
const CF = FORMATO === 'reels' ? {cena: 'ctaprod', json: 'cta/prod/transcript.json', arquivo: 'cta/cta_producao.mp3', corte: 0, nome: 'COMENTA PRODUÇÃO'}
  : {cena: 'cta', json: 'cta/transcript.json', arquivo: 'cta/cta_audio.mp4', corte: 0.2, nome: 'AULA GRATUITA'};
const cf = lerCta(CF.json, CTA_T, CF.corte);
R.planos.push({cena: CF.cena, ini: CTA_T, fim: cf.fim, cap_y: 1500, cap_n: CF.nome, ev: cf.ev});
R.ctaAudio = {arquivo: CF.arquivo, ini: CTA_T, corte: CF.corte};
R.dur = cf.fim;
const DUR = R.dur, W = 1080, H = 1920;
fs.writeFileSync('assets/roteiro.js', 'window.ROT = ' + JSON.stringify(R) + ';\n');
fs.mkdirSync('compositions', {recursive: true});
for (const f of fs.readdirSync('compositions')) if (f.endsWith('.html')) fs.unlinkSync('compositions/' + f);
const fx = (n) => +n.toFixed(3);
const COM_LUCIO = new Set(['mentira', 'estudio', 'groove', 'saber', 'segredo', 'escuta', 'verdade', 'fim']);

// vídeos do Lúcio dentro de uma cena (respeitando os cortes de respiro), tempos locais da cena
const videosLucio = (id, ini, fim) => R.cortes.map((c, k) => {
  const o0 = c.out0, o1 = c.out0 + c.src1 - c.src0, a = Math.max(o0, ini), b = Math.min(o1, fim);
  if (b - a < 0.02) return '';
  return `<video id="${id}-v${k}" class="clip" muted playsinline src="assets/rosto.mp4" data-start="${fx(a - ini)}" data-duration="${fx(b - a)}" data-media-start="${fx(c.src0 + (a - o0))}" data-track-index="1" style="position:absolute;object-fit:cover"></video>`;
}).join('\n      ');

const NOTEBOOK = (id, dur) => `
    <div id="${id}-stage" data-layout-allow-overflow style="position:absolute;inset:0;perspective:1800px">
      <div id="${id}-rig" style="position:absolute;left:540px;top:900px;width:0;height:0;transform-style:preserve-3d">
        <div id="${id}-base" style="position:absolute;left:-480px;top:-190px;width:960px;height:380px;transform:rotateX(90deg);border-radius:30px;background:linear-gradient(180deg,#2a0a0c,#0c0304);border:4px solid rgba(255,58,44,.95);box-shadow:0 0 60px rgba(255,30,45,.7)">
          <div style="position:absolute;left:50px;right:50px;top:40px;height:200px;border-radius:14px;background-image:linear-gradient(90deg,rgba(255,255,255,.10) 2px,transparent 2px),linear-gradient(rgba(255,255,255,.10) 2px,transparent 2px);background-size:56px 56px;background-color:#120506;box-shadow:inset 0 0 30px rgba(255,30,45,.35)"></div>
          <div style="position:absolute;left:360px;width:240px;top:260px;height:100px;border-radius:16px;background:#1a0607;border:2px solid rgba(255,255,255,.12)"></div>
        </div>
        <div id="${id}-lid" style="position:absolute;left:-470px;top:-600px;width:940px;height:600px;transform-origin:50% 100%;border-radius:30px;background:#0b0505;border:5px solid rgba(255,58,44,.95);box-shadow:0 0 70px rgba(255,30,45,.75)">
          <div style="position:absolute;left:18px;top:18px;right:18px;bottom:18px;border-radius:16px;overflow:hidden;background:#000">
            <video id="${id}-video" class="clip" muted playsinline src="assets/notebook.mp4" data-start="0" data-duration="${fx(dur)}" data-media-start="1.833" data-track-index="1" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover"></video>
            <div style="position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.14),transparent 40%)"></div>
          </div>
        </div>
      </div>
    </div>`;

const cena = (id, tipo, ini, dur, {lucio = false, notebook = false, camera = true} = {}) => `<template>
  <style>#root{position:absolute;inset:0;overflow:hidden}</style>
  <div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
    <div id="${id}-cam" data-layout-allow-overflow data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 45%">
      <div id="${id}-back" data-layout-allow-overflow data-layout-allow-overlap style="position:absolute;inset:0"></div>
      ${lucio ? `<div id="${id}-lucio" data-layout-allow-overflow style="position:absolute;overflow:hidden;border-radius:30px;opacity:0">
      ${videosLucio(id, ini, ini + dur)}
      </div>` : ''}${notebook ? NOTEBOOK(id, dur) : ''}
      <div id="${id}-front" data-layout-allow-overflow data-layout-allow-overlap style="position:absolute;inset:0"></div>
    </div>
  </div>
  <script>window.K.monta(${JSON.stringify(id)}, ${JSON.stringify(tipo)}, ${ini}, ${fx(dur)});</script>
</template>
`;

const hosts = [];
const host = (id, start, dur, track, z, kind = 'graphics') => hosts.push(`<div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${fx(start)}" data-duration="${fx(dur)}" data-track-index="${track}" data-track-kind="${kind}" data-width="${W}" data-height="${H}" style="z-index:${z}"></div>`);

fs.writeFileSync('compositions/mundo.html', cena('mundo', 'mundo', 0, DUR, {camera: false}));
host('mundo', 0, DUR, 0, 0);
for (const p of R.planos) {
  if (p.cena === 'gancho') continue;
  const id = p.cena;
  fs.writeFileSync(`compositions/${id}.html`, cena(id, p.cena, p.ini, p.fim - p.ini, {lucio: COM_LUCIO.has(p.cena), notebook: p.cena === 'notebook'}));
  host(id, p.ini, p.fim - p.ini, 1, 1);
}
fs.writeFileSync('compositions/hud.html', cena('hud', 'hud', 0, DUR));
host('hud', 0, DUR, 2, 3);
fs.writeFileSync('compositions/legenda.html', cena('legenda', 'legenda', 0, DUR));
host('legenda', 0, DUR, 3, 4, 'captions');
const g = R.planos[0];
fs.writeFileSync('compositions/gancho.html', cena('gancho', 'gancho', 0, g.fim));
host('gancho', 0, g.fim, 4, 5);

fs.writeFileSync('index.html', `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <link rel="preload" href="assets/fonts/montserrat-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script src="assets/lib/preact.umd.js"></script>
    <script src="assets/lib/htm.umd.js"></script>
    <script src="assets/roteiro.js"></script>
    <script src="assets/kit.js"></script>
    <script src="assets/cenas.js"></script>
    <script src="assets/monta.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
      @font-face { font-family: Montserrat; font-weight: 700; src: url(assets/fonts/montserrat-latin-700-normal.woff2) format('woff2'); }
      @font-face { font-family: Montserrat; font-weight: 800; src: url(assets/fonts/montserrat-latin-800-normal.woff2) format('woff2'); }
      @font-face { font-family: Montserrat; font-weight: 900; src: url(assets/fonts/montserrat-latin-900-normal.woff2) format('woff2'); }
      #root { position: relative; width: ${W}px; height: ${H}px; font-family: Montserrat, Inter, sans-serif; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
      ${hosts.join('\n      ')}
      <audio id="mix" class="clip" src="assets/audio.wav" data-start="0" data-duration="${DUR}" data-track-index="5" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
console.log('ok', R.planos.length, 'cenas');
