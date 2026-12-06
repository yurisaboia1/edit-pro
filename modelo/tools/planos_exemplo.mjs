// v2: cenas no estilo editpro (Lúcio aparece pouco). gera src/roteiro.json
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync('src/roteiro.json', 'utf8'));
const W = R.palavras;
const at = (w, min = 0) => { const p = W.find((x) => x.s >= min && x.t.toLowerCase().replace(/[.,?!]/g, '') === w); if (!p) throw new Error(w + ' @' + min); return +p.s.toFixed(3); };
const E = (...pares) => Object.fromEntries(pares.map(([k, w, m]) => [k, at(w, m)]));
R.planos = [
  {cena: 'gancho', ini: 0, fim: 5.317, cap: 'nenhuma', ev: E(['como', 'como'], ['produzir', 'produzir'], ['sem', 'sem'], ['nenhum', 'nenhum'], ['instrumento', 'instrumento'], ['fisico', 'físico'], ['ate', 'até'], ['saber', 'saber'], ['tocar', 'tocar'], ['nada', 'nada'])},
  {cena: 'mentira', cap: 'Lúcio', cap_y: 1500, ini: 5.317, fim: 7.95, cap_n: '02 PARECE MENTIRA', ev: E(['mentira', 'mentira'], ['nome', 'nome'])},
  {cena: 'vst', ini: 7.95, fim: 13.7, cap_y: 1480, cap_n: '03 SE CHAMA VST', ev: E(['vst', 'vst'], ['sao', 'são'], ['virtuais', 'virtuais'], ['programa', 'programa'], ['producao', 'produção'], ['gravacao', 'gravação'])},
  {cena: 'samples', ini: 13.7, fim: 18.538, cap_y: 1480, cap_n: '04 GRAVADO NOTA A NOTA', ev: E(['muitos', 'muitos'], ['gravados', 'gravados'], ['reais', 'reais'], ['nota', 'nota', 17])},
  {cena: 'baterias', ini: 18.538, fim: 23.66, cap_y: 1500, cap_n: '05 BATERIAS', ev: E(['bateria', 'bateria'], ['ratoje', 'ratoje'], ['hdc', 'hdc'], ['leo', 'biblioteca'])},
  {cena: 'estudio', ini: 23.66, fim: 26.614, cap_y: 1500, cap_n: '06 GRAVADO EM ESTÚDIO', ev: E(['todas', 'todas'], ['estudio', 'estúdio'])},
  {cena: 'groove', ini: 26.614, fim: 32.6, cap_y: 1480, cap_n: '07 ESCOLHE O GROOVE', ev: E(['escolho', 'escolho'], ['quero', 'quero'], ['seleciono', 'seleciono'], ['levada', 'levada'], ['groove', 'groove'], ['pronto', 'pronto'], ['baterista', 'baterista'])},
  {cena: 'pianoroll', ini: 32.6, fim: 36.682, cap_y: 1480, cap_n: '08 PIANO ROLL', ev: E(['baixo', 'baixo'], ['guitarra', 'guitarra'], ['harmonia', 'harmonia'], ['desenho', 'desenho'], ['piano', 'piano', 35])},
  {cena: 'saber', ini: 36.682, fim: 42.77, cap_y: 1500, cap_n: '09 SEM SABER TOCAR', ev: E(['tocar', 'tocar', 37], ['apenas', 'apenas'], ['desenhar', 'desenhar'], ['nota', 'nota', 39], ['dizer', 'dizer'], ['ouvir', 'ouvir'])},
  {cena: 'kontakt', ini: 42.77, fim: 50.113, cap_y: 1500, cap_n: '10 KONTAKT', ev: E(['teclados', 'teclados'], ['cordas', 'cordas'], ['metais', 'metais'], ['kontakt', 'kontakt'], ['tudo', 'tudo', 46], ['piano', 'piano', 47], ['orquestras', 'orquestras'])},
  {cena: 'segredo', ini: 50.113, fim: 53.836, cap_y: 1500, cap_n: '11 O SEGREDO', ev: E(['segredo', 'segredo'], ['robotico', 'robótico'], ['humanizacao', 'humanização'])},
  {cena: 'humanizar', ini: 53.836, fim: 61.922, cap_y: 1500, cap_n: '12 HUMANIZAR', ev: E(['intensidade', 'intensidade'], ['variacao', 'variação'], ['ligaduras', 'ligaduras'], ['destacados', 'destacados'], ['assim', 'assim'], ['pessoa', 'pessoa'], ['vivo', 'vivo'])},
  {cena: 'escuta', ini: 61.922, fim: 62.87, cap_y: 1500, cap_n: '13 ESCUTA', ev: E(['som', 'som'])},
  {cena: 'notebook', ini: 62.87, fim: 69.749, cap_y: 1500, cap_n: '14 SÓ UM NOTEBOOK', ev: {musica: 62.87, ...E(['tudo', 'tudo', 67], ['notebook', 'notebook'])}},
  {cena: 'verdade', ini: 69.749, fim: 74.012, cap_y: 1500, cap_n: '15 A VERDADE', ev: E(['ajuda', 'ajuda'], ['impede', 'impede'], ['produzir', 'produzir', 70])},
  {cena: 'fim', ini: 74.012, fim: 77.24, cap_y: 1500, cap_n: '16 FERRAMENTAS', ev: E(['impede', 'impede', 74], ['saber', 'saber', 75], ['ferramentas', 'ferramentas'], ['corretas', 'corretas'])},
];
R.chip = true;
fs.writeFileSync('src/roteiro.json', JSON.stringify(R, null, 1));
console.log(R.planos.map((p) => p.cena + ' ' + JSON.stringify(p.ev)).join('\n'));
