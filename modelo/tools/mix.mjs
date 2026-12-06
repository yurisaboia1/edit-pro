// Mixagem v4: voz + CTA (áudio do WhatsApp) + efeitos do earshot (sfx/) + trilhas do Openverse (openverse/musica/) -> assets/audio.wav (1x)
// uso: node tools/mix.mjs   (depois de node tools/build.mjs)
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const R = JSON.parse(fs.readFileSync('assets/roteiro.js', 'utf8').replace('window.ROT = ', '').replace(/;\s*$/, ''));
const SR = 48000, N = Math.ceil((R.dur + 0.5) * SR);
const mk = () => [new Float32Array(N), new Float32Array(N)];
const VOZ = mk(), SFX = mk(), MUS = mk();

// decodifica qualquer arquivo para float32 estéreo 48 kHz
const cache = {};
const dec = (f, af = '') => {
  const k = f + af; if (cache[k]) return cache[k];
  const o = spawnSync('ffmpeg', ['-v', 'error', '-i', f, ...(af ? ['-af', af] : []), '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], {maxBuffer: 1 << 30});
  const b = o.stdout, n = b.length / 8, L = new Float32Array(n), Rr = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = b.readFloatLE(i * 8); Rr[i] = b.readFloatLE(i * 8 + 4); }
  return (cache[k] = [L, Rr]);
};
const lufs = (f) => { const o = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString(); const m = [...o.matchAll(/I:\s+(-?[\d.]+) LUFS/g)]; return +m[m.length - 1][1]; };
const db = (x) => Math.pow(10, x / 20);
// coloca um som: t = onde começa no filme; de/ate = trecho da fonte; env(tempo no filme) = ganho extra
const put = (dst, src, t, g = 1, {de = 0, ate, pan = 0, env} = {}) => {
  const a = Math.round(de * SR), b = Math.min(src[0].length, ate !== undefined ? Math.round(ate * SR) : src[0].length), o = Math.round(t * SR);
  for (let i = a; i < b; i++) { const k = o + i - a; if (k < 0 || k >= N) continue; const e = env ? env(k / SR) : 1; dst[0][k] += src[0][i] * g * e * Math.min(1, 1 - pan); dst[1][k] += src[1][i] * g * e * Math.min(1, 1 + pan); }
};

// ---------- voz ----------
fs.mkdirSync('out', {recursive: true});
{ const f = '../vst-editpro/out/voz_cortada.wav', v = dec(f), g = db(-14 - lufs(f));
  if (R.seguir) { const T = R.seguir.ini, D = R.planos.find((p) => p.cena === 'seguir').fim - T; put(VOZ, v, 0, g, {ate: T}); put(VOZ, v, T + D, g, {de: T}); }
  else put(VOZ, v, 0, g); }
// áudios de CTA (gravados no celular): limpa, comprime e iguala a -14 LUFS
const vozCta = (arq, nome, t, corte) => { spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', arq, '-af', 'highpass=f=80,afftdn=nf=-30,acompressor=threshold=-22dB:ratio=3:attack=5:release=80', '-ac', '1', '-ar', String(SR), `out/${nome}.wav`]); put(VOZ, dec(`out/${nome}.wav`), t, db(-14 - lufs(`out/${nome}.wav`)), {de: corte}); };
if (R.seguir) vozCta(R.seguir.arquivo, 'cta_seguir', R.seguir.ini, R.seguir.corte);
vozCta(R.ctaAudio.arquivo, 'cta_final', R.ctaAudio.ini, R.ctaAudio.corte);
const CTA = R.planos.find((p) => p.cena === 'cta' || p.cena === 'ctaprod');

// ---------- efeitos (earshot) ----------
// sons curtos não têm loudness integrado: usa o RMS da parte ativa (janelas de 50 ms acima de -40 dB)
const nivel = (s) => { const w = 2400; let soma = 0, n = 0; for (let a = 0; a + w <= s[0].length; a += w) { let e = 0; for (let i = a; i < a + w; i++) e += (s[0][i] ** 2 + s[1][i] ** 2) / 2; e /= w; if (e > 1e-4) { soma += e; n++; } } return n ? 10 * Math.log10(soma / n) : -60; };
const S = (n) => { const f = `sfx/${n}.wav`, s = dec(f); return {s, g: db(-14 - nivel(s))}; };
const fx = {};
for (const n of ['wh_1', 'wh_2', 'wh_3', 'whdeep', 'boom', 'vidro', 'explosao', 'riser', 'pp_1', 'pp_2', 'pp_3', 'clique', 'ding', 'glitch', 'tick', 'drop', 'sub', 'sucesso', 'chave']) fx[n] = S(n);
let nfx = 0;
const sfx = (n, t, g = 0, pan = 0) => { const s = fx[n]; put(SFX, s.s, t, s.g * db(g), {pan}); nfx++; };
let wv = 0; const whoosh = (t, g = -4) => { const n = 'wh_' + (1 + (wv++ % 3)); sfx(n, t - 0.08, g, wv % 2 ? -0.3 : 0.3); };
const TIPO = {
  pop: ['sem', 'nenhum', 'instrumento', 'mentira', 'sao', 'baixo', 'guitarra', 'harmonia', 'teclados', 'cordas', 'metais', 'muitos', 'escolho', 'desenhar', 'tocar_s', 'notebook_x'],
  click: ['seleciono', 'levada', 'groove', 'intensidade', 'variacao', 'ligaduras', 'destacados', 'ratoje', 'hdc', 'leo', 'piano', 'orquestras', 'apenas'],
  ding: ['virtuais', 'reais', 'estudio', 'pronto', 'baterista', 'kontakt', 'ouvir', 'humanizacao', 'vivo', 'notebook', 'ajuda', 'tudo'],
  punch: ['nada', 'vst', 'ferramentas', 'robotico', 'impede', 'som'],
  tick: ['gravacao', 'nota', 'corretas', 'nome', 'programa', 'desenho', 'bateria', 'dizer'],
};
const tipoDe = (k) => Object.keys(TIPO).find((t) => TIPO[t].includes(k));
// gancho
{ const g = R.planos[0].ev;
  sfx('boom', g.como, -3); sfx('glitch', g.como + 0.32, -8); sfx('boom', g.como + 0.44, -5);
  sfx('riser', g.produzir - 1.2, -4); sfx('drop', g.produzir, 0); sfx('boom', g.produzir, -2);
  sfx('pp_1', g.sem, -6); sfx('pp_2', g.nenhum, -6); whoosh(g.nenhum + 0.1, -6); sfx('pp_3', g.instrumento, -6);
  sfx('vidro', g.fisico, 0); sfx('explosao', g.fisico, -6); sfx('sub', g.fisico, -2);
  whoosh(g.ate, -6); sfx('tick', g.saber, -6); sfx('tick', g.saber + 0.12, -8); sfx('glitch', g.tocar + 0.25, -6);
  sfx('sub', g.nada, 0); sfx('boom', g.nada, -2); sfx('whdeep', R.planos[0].fim - 0.55, -4); }
R.planos.forEach((p, i) => {
  if (i === 0 || p.cena === 'cta' || p.cena === 'ctaprod') return;
  if (p.cena === 'seguir') { whoosh(p.ini, -4); const e = p.ev; sfx('pp_1', e.curtindo, -4); for (let k = 0; k < 4; k++) sfx('pp_' + (1 + k % 3), e.curtindo + 0.12 + k * 0.09, -10); sfx('wh_2', e.nao - 0.05, -6); sfx('clique', e.seguir, 0); sfx('sucesso', e.seguir + 0.08, -6); sfx('pp_3', e.moral, -8); return; }
  whoosh(p.ini, -5);
  for (const [k, t] of Object.entries(p.ev ?? {})) {
    const tp = tipoDe(k); if (!tp) continue;
    const at = t + 2 / 30;
    if (tp === 'pop') sfx('pp_' + (1 + (nfx % 3)), at, -6);
    if (tp === 'click') sfx('clique', at, -4);
    if (tp === 'ding') sfx('ding', at, -12);
    if (tp === 'punch') { sfx('boom', at, -5); }
    if (tp === 'tick') sfx('tick', at, -6);
  }
});
// CTA
if (CTA.cena === 'ctaprod') { const e = CTA.ev;
  sfx('whdeep', CTA.ini - 0.5, -4); sfx('boom', e.muito, -4); sfx('glitch', e.zero, -8);
  for (const a of [e.do, e.comenta, e.olha, e.que]) whoosh(a, -5);
  for (let t = e.a + 0.1, k = 0; k < 8; t += 0.07, k++) sfx('tick', t, -10);
  sfx('pp_2', e.e2 ?? e.olha - 0.15, -4); sfx('ding', e.direct, -6); sfx('pp_1', e.direct + 0.25, -8);
  for (let k = 0; k < 7; k++) sfx('tick', e['7'] + k * 0.08, -9); sfx('chave', e.dias, -4);
  sfx('riser', e.primeiro - 1.1, -7); sfx('drop', e.som, -1); sfx('boom', e.som, -3); sfx('sucesso', e.som + 0.05, -8); }
else { const e = CTA.ev;
  sfx('whdeep', CTA.ini - 0.5, -4); sfx('boom', e.producao, -4); sfx('glitch', e.musical, -8);
  for (const a of [e.do, e.eu, e.onde, e.voce3, e.clique]) whoosh(a, -5);
  for (let t = e.zero; t < e.avancado + 0.35; t += 0.09) sfx('tick', t, -12);
  sfx('pp_2', e.avancado + 0.35, -4); sfx('chave', e.aula, -4); sfx('sucesso', e.gratuita, -6); sfx('boom', e.gratuita, -8);
  sfx('glitch', e.tocar + 0.3, -8); for (let k = 0; k < 4; k++) sfx('pp_' + (1 + k % 3), e.nenhum + k * 0.1, -8);
  sfx('riser', e.produzir - 1.2, -6); sfx('drop', e.produzir, -1); sfx('boom', e.produzir, -3);
  sfx('pp_1', e.clique, -6); sfx('clique', e.saiba, 0); sfx('ding', e.saiba + 0.05, -10); sfx('pp_3', e.outro, -6); }

// ---------- trilhas (Openverse, CC BY) ----------
// envelope da voz (abaixa a trilha quando alguém fala)
const HOP = 480, nv = Math.ceil(N / HOP), envV = new Float32Array(nv);
{ let y = 0; for (let j = 0; j < nv; j++) { let s = 0; for (let i = j * HOP; i < Math.min(N, (j + 1) * HOP); i++) s += VOZ[0][i] * VOZ[0][i]; const r = Math.sqrt(s / HOP); const alvo = r > 0.02 ? 1 : 0; y += (alvo - y) * (alvo > y ? 0.5 : 0.04); envV[j] = y; } }
const duck = (t) => { const j = Math.min(nv - 1, Math.max(0, Math.floor(t * SR / HOP))); return 1 - 0.5 * envV[j]; };
const fade = (a, b, fi = 0.25, fo = 0.35) => (t) => Math.min(1, Math.max(0, (t - a) / fi), Math.max(0, (b - t) / fo));
const P = (c) => R.planos.find((p) => p.cena === c);
const NB = P('notebook');
const trechos = [
  // v5: synthwave "confiante" (escolhidas ouvindo com o earshot); bem abaixo da voz (-14): -28 nas pausas, ~-34 sob a fala
  ['s1984', P('mentira').ini, P('pianoroll').ini, 30, -28],
  ['retrowave', P('pianoroll').ini, NB.ini, 15, -28],
  ['s1984', P('verdade').ini, CTA.ini, 120, -28],
  ['retrowave', CTA.ini, CTA.fim, 66, -28],
];
for (const [n, a, b, off, alvo] of trechos) {
  const f = `openverse/musica/${n}.wav`, s = dec(f), g = db(alvo - lufs(f)), fd = fade(a, b);
  put(MUS, s, a, g, {de: off, ate: off + (b - a) + 0.4, env: (t) => fd(t) * duck(t)});
}
// música do notebook (a do vídeo dele): inteira até "Tudo", depois baixinha
{ const f = '../vst-editpro/out/musica.wav', s = dec(f), g = db(-19 - lufs(f)), T1 = R.palavras.find((w) => w.t === 'Tudo').s - 0.15, fd = fade(NB.ini, NB.fim, 0.1, 0.5);
  put(MUS, s, NB.ini, g, {ate: NB.fim - NB.ini, env: (t) => fd(t) * (t < T1 ? 1 : 0.22)}); }
// impacto no início de cada trilha
sfx('sub', P('mentira').ini, -4); sfx('sub', P('pianoroll').ini, -6); sfx('sub', P('verdade').ini, -6);

// ---------- soma e grava ----------
const wav = (f, ch, gain = 1) => {
  const b = Buffer.alloc(44 + N * 8); const w = (s, o) => b.write(s, o);
  w('RIFF', 0); b.writeUInt32LE(36 + N * 8, 4); w('WAVE', 8); w('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(3, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 8, 28); b.writeUInt16LE(8, 32); b.writeUInt16LE(32, 34); w('data', 36); b.writeUInt32LE(N * 8, 40);
  for (let i = 0; i < N; i++) { b.writeFloatLE(ch[0][i] * gain, 44 + i * 8); b.writeFloatLE(ch[1][i] * gain, 48 + i * 8); }
  fs.writeFileSync(f, b);
};
const gS = db(-9); // barramento de efeitos
const MIX = mk();
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) MIX[c][i] = VOZ[c][i] + SFX[c][i] * gS + MUS[c][i];
wav('out/mix_bruto.wav', MIX);
wav('out/stem_voz.wav', VOZ); wav('out/stem_sfx.wav', SFX, gS); wav('out/stem_mus.wav', MUS);
const l0 = lufs('out/mix_bruto.wav');
spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', 'out/mix_bruto.wav', '-af', `volume=${(-14 - l0).toFixed(2)}dB,alimiter=limit=0.89:level=disabled`, '-ar', String(SR), '-c:a', 'pcm_s16le', 'assets/audio.wav']);
console.log('efeitos', nfx, 'bruto', l0, 'final', lufs('assets/audio.wav'), 'voz', lufs('out/stem_voz.wav'), 'sfx', lufs('out/stem_sfx.wav'), 'musica', lufs('out/stem_mus.wav'));
