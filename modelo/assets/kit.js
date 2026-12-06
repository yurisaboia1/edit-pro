/* Kit do vídeo VST (estilo editpro) para HyperFrames.
   Tudo é função do tempo: cada composição registra um timeline GSAP com um tween "relógio" cujo onUpdate
   chama K.desenha(tempo absoluto). O Preact só monta/atualiza o DOM (mesmo quadro => mesmo DOM). */
(function () {
  if (window.K) return;
  const {h, render} = window.preact;
  const html = window.htm.bind(h);
  const R = window.ROT;
  const FPS = 30;

  // ---------- matemática ----------
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const E = {
    outCubic: (x) => 1 - Math.pow(1 - x, 3), inCubic: (x) => x * x * x,
    inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    outBack: (x, s = 1.6) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
    inOutQuad: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  };
  const prog = (t, a, d, e = E.outCubic) => e(clamp((t - a) / d));
  const sp = (t, ini, damping = 13, stiffness = 190, mass = 0.7) => {
    const dt = t - ini;
    if (dt <= 0) return 0;
    const w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
    if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * dt) * (Math.cos(wd * dt) + (z * w0 / wd) * Math.sin(wd * dt)); }
    return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
  };
  const rnd = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const entra = (t, ini, fim = Infinity, dy = 30) => {
    const a = clamp((t - ini) * FPS / 7), b = 1 - clamp((t - fim) * FPS / 5);
    const p = Math.min(a, b);
    if (p <= 0) return null;
    const e = E.outCubic(a);
    return {opacity: p, filter: p < 1 ? `blur(${(14 * (1 - p)).toFixed(1)}px)` : 'none', transform: `translateY(${(1 - e) * dy}px) scale(${0.92 + 0.08 * e})`};
  };

  // ---------- paleta (canal: vermelho predominante) ----------
  const C = {
    preto: '#060203', vidro: 'rgba(22,6,7,.84)', vidro2: 'rgba(44,10,10,.74)', borda: 'rgba(255,60,48,.42)', bordaForte: 'rgba(255,58,44,.95)',
    red: '#FF1E2D', red2: '#C80F1E', laranja: '#FF5A2A', amarelo: '#FF9A5A', brilho: 'rgba(255,30,45,.55)', rosa: '#FF4D6D',
    verde: '#2EE07A', azul: '#4C86FF', texto: '#FFF4F2', lilas: '#FFD6D2', cinza: '#9C8886',
  };
  const MONT = 'Montserrat, Inter, sans-serif', MONO = '"JetBrains Mono", "Space Mono", monospace';

  // ---------- texto em degradê (SVG; background-clip + filtro vira caixa) ----------
  let gid = 0;
  const cv = document.createElement('canvas').getContext('2d');
  const largura = (txt, size, fam = 'Montserrat', peso = 900, ls = -size * 0.02) => {
    cv.font = `${peso} ${size}px ${fam}`;
    return cv.measureText(txt).width + ls * txt.length;
  };
  const GR = {fogo: [C.red2, C.red, C.laranja], branco: ['#ffffff', '#ffd6d2'], verde: ['#7CFFB2', C.verde], cromo: ['#ffffff', '#c9ced8'], escuro: ['#1a0405', '#4a0a0c']};
  const TextoG = ({txt, size, grad = 'branco', ls, visiveis, stroke = 0}) => {
    const l = ls ?? -size * 0.02;
    const id = 'tg' + (gid++ % 100000);
    const w = largura(txt, size, 'Montserrat', 900, l) + size * 0.12, hh = size * 1.18;
    const [a, b, c] = GR[grad];
    const vert = grad === 'cromo';
    return html`<svg width=${w} height=${hh} viewBox=${`0 0 ${w} ${hh}`} style="display:block;overflow:visible">
      <defs><linearGradient id=${id} x1="0" x2=${vert ? 0 : 1} y1="0" y2=${vert ? 1 : 0.35}>
        <stop offset="0" stop-color=${a} /><stop offset=${c ? '.55' : '1'} stop-color=${b} />${c && html`<stop offset="1" stop-color=${c} />`}
      </linearGradient></defs>
      <text x=${w / 2} text-anchor="middle" y=${size * 0.93} font-family="Montserrat" font-weight="900" font-size=${size} letter-spacing=${l} fill=${`url(#${id})`}
        stroke=${stroke ? 'rgba(30,2,4,.9)' : 'none'} stroke-width=${stroke} stroke-linejoin="round" style="paint-order:stroke">
        ${visiveis === undefined ? txt : txt.split('').map((ch, k) => html`<tspan opacity=${k < visiveis ? 1 : 0}>${ch}</tspan>`)}
      </text></svg>`;
  };

  // ---------- peças de interface ----------
  const st = (o) => o; // estilos como objeto (Preact aceita)
  const Painel = ({t, tag, dir, style, ini = -99, ok, ativo, raio = 26, children, fundo = true}) => {
    const v = ok !== undefined && t >= ok;
    const bv = ok !== undefined ? clamp((t - ok) * 5) : 0;
    const borda = v ? `rgba(46,224,122,${0.5 + 0.5 * bv})` : ativo ? C.bordaForte : C.borda;
    const sw = clamp((t - ini - 0.12) / 0.55);
    return html`<div style=${{position: 'absolute', background: fundo ? `linear-gradient(170deg, ${C.vidro2}, ${C.vidro} 55%)` : 'transparent', border: `2px solid ${borda}`, borderRadius: raio + 'px',
      boxShadow: `0 0 ${v ? 40 : ativo ? 46 : 22}px ${v ? 'rgba(46,224,122,.45)' : C.brilho}, inset 0 1px 0 rgba(255,255,255,.10)${fundo ? ', 0 30px 60px rgba(0,0,0,.55)' : ''}`, overflow: 'hidden', ...style}}>
      ${fundo && html`<div style=${{position: 'absolute', inset: 0, background: 'linear-gradient(150deg, rgba(255,255,255,.07), transparent 35%)'}} />`}
      ${sw > 0 && sw < 1 && html`<div style=${{position: 'absolute', top: '-200px', bottom: '-200px', width: '160px', left: `${-30 + sw * 140}%`, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.18), transparent)'}} />`}
      ${(tag || dir) && html`<div style=${{position: 'absolute', left: '18px', right: '18px', top: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2}}><div>${tag}</div><div>${dir}</div></div>`}
      ${children}
    </div>`;
  };
  const Tag = ({t, children, cor = C.lilas, ponto = true, fundo = true, size = 24}) => {
    const pc = cor === C.lilas ? C.red : cor;
    return html`<div style=${{display: 'inline-flex', alignItems: 'center', gap: '10px', padding: fundo ? '7px 14px' : 0, borderRadius: '10px', background: fundo ? 'rgba(0,0,0,.6)' : 'none',
      border: fundo ? '1.5px solid rgba(255,255,255,.12)' : 'none', fontFamily: MONO, fontWeight: 700, fontSize: size + 'px', letterSpacing: '2px', color: cor, whiteSpace: 'nowrap'}}>
      ${ponto && html`<div style=${{width: size * 0.42 + 'px', height: size * 0.42 + 'px', borderRadius: '99px', background: pc, boxShadow: `0 0 8px ${pc}`, opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 4))}} />`}
      ${children}</div>`;
  };
  const Cantos = ({t, x, y, w, h: hh, ini, cor = 'rgba(255,205,200,.85)', l = 34}) => {
    const p = sp(t, ini, 15);
    if (p <= 0) return null;
    const g = 26 * (1 - p);
    const s = (o) => ({position: 'absolute', width: l + 'px', height: l + 'px', borderColor: cor, borderStyle: 'solid', opacity: p, ...o});
    return html`<div style=${s({left: x - g + 'px', top: y - g + 'px', borderWidth: '3px 0 0 3px'})} /><div style=${s({left: x + w - l + g + 'px', top: y - g + 'px', borderWidth: '3px 3px 0 0'})} />
      <div style=${s({left: x - g + 'px', top: y + hh - l + g + 'px', borderWidth: '0 0 3px 3px'})} /><div style=${s({left: x + w - l + g + 'px', top: y + hh - l + g + 'px', borderWidth: '0 3px 3px 0'})} />`;
  };
  const Cursor = ({t, x, y, clique, cor = C.red}) => {
    const c = clique !== undefined ? t - clique : -1;
    const aperta = c >= 0 && c < 0.12, onda = c >= 0 && c < 0.45 ? c / 0.45 : -1;
    return html`<div style=${{position: 'absolute', left: x + 'px', top: y + 'px', width: 0, height: 0, zIndex: 50}}>
      ${onda >= 0 && html`<div style=${{position: 'absolute', left: -40 * onda - 6 + 'px', top: -40 * onda - 6 + 'px', width: 80 * onda + 12 + 'px', height: 80 * onda + 12 + 'px', borderRadius: '99px', border: `3px solid ${cor}`, opacity: 1 - onda}} />`}
      ${onda >= 0 && [0, 1, 2, 3, 4, 5].map((k) => { const a = k * 60 + 15, r = 18 + 34 * onda; return html`<div style=${{position: 'absolute', left: Math.cos(a * Math.PI / 180) * r - 3 + 'px', top: Math.sin(a * Math.PI / 180) * r - 3 + 'px', width: '6px', height: '6px', borderRadius: '3px', background: '#fff', opacity: 1 - onda}} />`; })}
      <svg width="58" height="58" viewBox="0 0 24 24" style=${{position: 'absolute', left: '-4px', top: '-2px', transform: `scale(${aperta ? 0.82 : 1})`, transformOrigin: '4px 2px', filter: `drop-shadow(0 0 8px ${cor}) drop-shadow(0 3px 5px rgba(0,0,0,.6))`}}>
        <path d="M4 2 L4 19 L8.5 15 L11.5 22 L14.5 20.7 L11.6 14 L18 14 Z" fill=${cor} stroke="#fff" stroke-width="1.4" stroke-linejoin="round" /></svg></div>`;
  };
  const CursorRota = ({t, rota, ate = Infinity}) => {
    if (t < rota[0][0] - 0.25 || t > ate) return null;
    let x = rota[0][1], y = rota[0][2], clique;
    for (let i = 0; i < rota.length; i++) {
      const [ti, xi, yi, cl] = rota[i];
      if (t >= ti) { x = xi; y = yi; if (cl) clique = ti; }
      const nx = rota[i + 1];
      if (nx && t >= ti && t < nx[0]) { const p = E.inOutCubic(clamp((t - ti) / Math.min(0.4, nx[0] - ti))); x = lerp(xi, nx[1], p); y = lerp(yi, nx[2], p); }
    }
    return html`<div style=${{opacity: clamp((t - rota[0][0] + 0.25) / 0.25)}}><${Cursor} t=${t} x=${x} y=${y} clique=${clique} /></div>`;
  };
  const Onda = ({t, w, h: hh, n = 60, seed = 1, cor = '#ffd6d2', ativo, playhead}) => html`<div style=${{position: 'relative', width: w + 'px', height: hh + 'px'}}>
    ${Array.from({length: n}).map((_, k) => {
      const env = Math.pow(Math.sin(Math.PI * ((k + 0.5) / n)), 0.5);
      const v = (0.18 + 0.82 * rnd(seed * 100 + k) * env) * (ativo !== undefined && t >= ativo ? 0.85 + 0.15 * Math.sin(t * 9 + k) : 1);
      const bw = w / n;
      return html`<div style=${{position: 'absolute', left: k * bw + bw * 0.2 + 'px', width: bw * 0.6 + 'px', top: hh / 2 - (v * hh) / 2 + 'px', height: Math.max(3, v * hh) + 'px', borderRadius: '3px', background: cor, opacity: 0.95}} />`;
    })}
    ${playhead !== undefined && html`<div style=${{position: 'absolute', left: playhead * w + 'px', top: '-10px', bottom: '-10px', width: '3px', background: '#fff', boxShadow: '0 0 10px #fff'}} />`}
  </div>`;
  const Check = ({t, on, size = 44, ok = true}) => {
    const p = clamp((t - on) * FPS / 6), s = p > 0 ? 0.6 + 0.4 * sp(t, on, 10) : 1, cor = ok ? C.verde : C.red;
    return html`<svg width=${size} height=${size} viewBox="0 0 44 44" style=${{transform: `scale(${s})`, flex: 'none', filter: p > 0 ? `drop-shadow(0 0 8px ${cor})` : 'none'}}>
      <circle cx="22" cy="22" r="19" fill=${p > 0 ? cor : 'rgba(255,255,255,.05)'} stroke=${p > 0 ? cor : 'rgba(255,255,255,.3)'} stroke-width="3" />
      ${p > 0 && (ok ? html`<path d="M12 23 L19 30 L33 15" fill="none" stroke="#06140b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40" stroke-dashoffset=${40 * (1 - p)} />`
        : html`<path d="M14 14 L30 30 M30 14 L14 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="46" stroke-dashoffset=${46 * (1 - p)} />`)}</svg>`;
  };
  const Chip = ({t, ini, fim, x, y, children, cor = C.red, size = 36, cheio, rot = 0}) => {
    const d = entra(t, ini, fim, 20);
    if (!d) return null;
    const s = 0.6 + 0.4 * sp(t, ini, 11);
    return html`<div style=${{position: 'absolute', left: x + 'px', top: y + 'px', transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: d.opacity, filter: d.filter, zIndex: 20}}>
      <div style=${{display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap', padding: `${size * 0.36}px ${size * 0.7}px`, borderRadius: '99px',
        background: cheio ? `linear-gradient(90deg, ${C.red2}, ${C.red} 60%, ${C.laranja})` : 'rgba(18,4,5,.92)', border: `2.5px solid ${cor}`, boxShadow: `0 0 30px ${cor}88`,
        fontFamily: MONT, fontWeight: 900, fontSize: size + 'px', color: '#fff'}}>${children}</div></div>`;
  };
  const Halo = ({t, x, y, r, cor = 'rgba(255,30,40,.55)'}) => { const p = 1 + 0.08 * Math.sin(t * 5); return html`<div style=${{position: 'absolute', left: x - r * p + 'px', top: y - r * p + 'px', width: 2 * r * p + 'px', height: 2 * r * p + 'px', borderRadius: '50%', background: `radial-gradient(circle, ${cor}, transparent 68%)`, filter: 'blur(10px)'}} />`; };
  const Brilhos = ({t, x, y, w, h: hh, n = 10, seed = 1, ini = -99}) => {
    if (t < ini) return null;
    return Array.from({length: n}).map((_, k) => {
      const px = x + rnd(seed * 31 + k) * w, py = y + rnd(seed * 17 + k + 5) * hh, v = Math.max(0, Math.sin(t * (2 + rnd(k + seed) * 3) + k * 1.7)), s = 10 + rnd(k * 3 + seed) * 16;
      return html`<svg width=${s} height=${s} viewBox="0 0 20 20" style=${{position: 'absolute', left: px + 'px', top: py + 'px', opacity: v, transform: `scale(${0.5 + v * 0.6}) rotate(${t * 40}deg)`}}><path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#fff" style="filter:drop-shadow(0 0 4px #ff7a7a)" /></svg>`;
    });
  };
  const tr = {fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'};
  const Ico = {
    teclado: ({s = 120}) => html`<svg width=${s} height=${s * 0.75} viewBox="0 0 150 110"><g ...${tr}><rect x="4" y="4" width="142" height="102" rx="12" />${[0, 1, 2, 3, 4, 5].map((k) => html`<line x1=${24 + k * 20.5} y1="6" x2=${24 + k * 20.5} y2="104" stroke-width="3" />`)}${[0, 1, 3, 4, 5].map((k) => html`<rect x=${17 + k * 20.5} y="6" width="13" height="56" rx="2" fill=${C.red} stroke=${C.red} stroke-width="2" />`)}</g></svg>`,
    guitarra: ({s = 120}) => html`<svg width=${s} height=${s} viewBox="0 0 100 100"><g transform="rotate(-40 50 50)" ...${tr}><path d="M47 8 H53 V50 H47 Z" /><path d="M44 2 H56 V12 H44 Z" /><path d="M50 48 C38 48 36 58 40 64 C30 68 30 90 50 94 C70 90 70 68 60 64 C64 58 62 48 50 48 Z" /><circle cx="50" cy="72" r="5" stroke=${C.red} /></g></svg>`,
    bateria: ({s = 120}) => html`<svg width=${s} height=${s * 0.83} viewBox="0 0 120 100"><g ...${tr}><ellipse cx="60" cy="62" rx="26" ry="26" /><circle cx="60" cy="62" r="9" stroke=${C.red} /><ellipse cx="22" cy="48" rx="14" ry="8" /><ellipse cx="98" cy="48" rx="14" ry="8" /><path d="M12 22 H40 M26 22 V40 M80 18 H112 M96 18 V40" /><path d="M40 90 L30 98 M80 90 L90 98" /></g></svg>`,
    violino: ({s = 120}) => html`<svg width=${s * 0.73} height=${s} viewBox="0 0 110 150"><g ...${tr}><path d="M51 4 H59 V56 H51 Z" /><path d="M55 52 C30 52 26 70 36 80 C24 88 24 116 40 128 C48 134 62 134 70 128 C86 116 86 88 74 80 C84 70 80 52 55 52 Z" /><path d="M47 92 Q44 100 47 108 M63 92 Q66 100 63 108" stroke=${C.red} /></g></svg>`,
    trompete: ({s = 120}) => html`<svg width=${s} height=${s * 0.69} viewBox="0 0 160 110"><g ...${tr}><path d="M8 56 H108" /><path d="M40 56 V80 H96 V56" /><path d="M104 56 L152 24 V88 Z" />${[56, 70, 84].map((x) => html`<path d=${`M${x} 30 V52`} stroke=${C.red} />`)}</g></svg>`,
    mic: ({s = 120}) => html`<svg width=${s * 0.7} height=${s} viewBox="0 0 70 100"><g ...${tr}><rect x="20" y="4" width="30" height="52" rx="15" /><path d="M8 44 C8 64 62 64 62 44" /><path d="M35 62 V86 M20 92 H50" />${[18, 28, 38].map((y) => html`<path d=${`M24 ${y} H46`} stroke=${C.red} stroke-width="3" />`)}</g></svg>`,
    fone: ({s = 120}) => html`<svg width=${s} height=${s} viewBox="0 0 100 100"><g ...${tr}><path d="M14 62 V50 C14 28 30 14 50 14 C70 14 86 28 86 50 V62" /><rect x="8" y="56" width="20" height="32" rx="8" stroke=${C.red} /><rect x="72" y="56" width="20" height="32" rx="8" stroke=${C.red} /></g></svg>`,
    lapis: ({s = 60}) => html`<svg width=${s} height=${s} viewBox="0 0 60 60"><path d="M8 52 L12 38 L42 8 L52 18 L22 48 Z" fill=${C.red} stroke="#fff" stroke-width="3" stroke-linejoin="round" /><path d="M8 52 L12 38 L22 48 Z" fill="#fff" /></svg>`,
  };
  const Img = ({src, style}) => html`<img src=${'assets/img/' + src} style=${{display: 'block', ...style}} />`;
  const Ent = ({t, ini, fim, dy, style, children}) => {
    const d = entra(t, ini, fim, dy);
    if (!d) return null;
    return html`<div style=${{position: 'absolute', ...style, opacity: d.opacity, filter: d.filter, transform: `${(style && style.transform) || ''} ${d.transform}`}}>${children}</div>`;
  };

  // ---------- "câmera": soco em cada palavra-chave + deriva lenta (movimento a cada ~1 s) ----------
  const SOCOS = [];
  const camera = (t, ini) => {
    let s = 1 + 0.025 * Math.sin((t - ini) * 0.6), r = 0, ty = 0;
    for (let k = 0; k < SOCOS.length; k++) {
      const d = t - SOCOS[k];
      if (d >= 0 && d < 0.5) { const e = Math.exp(-d * 9); s += 0.045 * e * Math.cos(d * 18); r += (k % 2 ? 0.7 : -0.7) * e; ty += -10 * e; }
    }
    return `translateY(${ty}px) scale(${s}) rotate(${r}deg)`;
  };

  window.K = {h, html, render, R, FPS, clamp, lerp, E, prog, sp, rnd, entra, C, MONT, MONO, largura, TextoG, Painel, Tag, Cantos, Cursor, CursorRota, Onda, Check, Chip, Halo, Brilhos, Ico, Img, Ent, SOCOS, camera, st};
})();
