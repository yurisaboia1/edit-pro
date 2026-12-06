/* Cenas do vídeo VST. Cada cena: (t, P, L) => {back, front}; t = tempo absoluto do vídeo (s).
   L.lucio recebe a geometria do card do Lúcio quando ele aparece (o <video> fica no HTML da cena). */
(function () {
  if (window.CENAS) return;
  const {html, R, clamp, lerp, E, prog, sp, rnd, entra, C, MONT, MONO, largura, TextoG, Painel, Tag, Cantos, Cursor, CursorRota, Onda, Check, Chip, Halo, Brilhos, Ico, Img, Ent} = window.K;
  const I = (n, s) => Ico[n]({s});

  // ---------- Lúcio: fundo do card (back) + moldura/etiquetas (front); o vídeo fica entre os dois ----------
  const Lucio = (t, L, {x, y, w, h, tag = 'TOMADA', dir, ok, zoom = 1, entraEm, saiEm, cantos = true, ini, giro = 1, lado = 1}) => {
    const t0 = entraEm ?? ini, d = entra(t, t0, saiEm ?? Infinity, 60);
    if (!d) { L.lucio = null; return {back: null, front: null}; }
    // 3D: o card chega girando no eixo Y e fica balançando de leve (mesma transformação no fundo, no vídeo e na moldura)
    const s3 = sp(t, t0, 11, 150), ry = lado * giro * (lerp(-26, 0, s3) + 5 * Math.sin((t - t0) * 0.9)), rx = giro * 3 * Math.cos((t - t0) * 0.7);
    const tr = `${d.transform} perspective(1600px) rotateY(${ry}deg) rotateX(${rx}deg)`;
    L.lucio = {x, y, w, h, zoom, opacity: d.opacity, filter: d.filter, transform: tr};
    const box = {position: 'absolute', left: x, top: y, width: w, height: h, opacity: d.opacity, filter: d.filter, transform: tr};
    const v = ok !== undefined && t >= ok;
    return {
      back: html`<div style=${{...box, borderRadius: 30, background: '#140606', boxShadow: `0 0 46px ${v ? 'rgba(46,224,122,.45)' : C.brilho}, 0 30px 60px rgba(0,0,0,.6)`}} />`,
      front: html`<div style=${box}>
        <div style=${{position: 'absolute', inset: 0, borderRadius: 30, border: `2.5px solid ${v ? C.verde : C.bordaForte}`, background: 'linear-gradient(180deg, transparent 58%, rgba(30,2,4,.55)), radial-gradient(ellipse at 50% 0%, rgba(255,30,40,.18), transparent 60%)'}} />
        <div style=${{position: 'absolute', left: 18, right: 18, top: 14, display: 'flex', justifyContent: 'space-between'}}><${Tag} t=${t}>${tag}</${Tag}><div>${dir || ''}</div></div>
      </div>${cantos && html`<${Cantos} t=${t} x=${x - 14} y=${y - 14} w=${w + 28} h=${h + 28} ini=${(entraEm ?? ini) + 0.15} />`}`,
    };
  };

  // ============ FUNDO ============
  const Mundo = (t) => {
    const nuv = [[30, 30, 700, 'rgba(255,20,30,.30)', 6, 4], [78, 55, 820, 'rgba(150,6,16,.38)', -5, 3], [50, 85, 900, 'rgba(255,50,40,.16)', 4, -3], [15, 70, 600, 'rgba(110,4,20,.32)', 3, 5]];
    return html`<div style=${{position: 'absolute', inset: 0, background: C.preto, overflow: 'hidden'}}>
      ${nuv.map(([x, y, r, c, vx, vy], k) => html`<div style=${{position: 'absolute', left: `calc(${x + Math.sin(t * 0.25 + k) * vx}% - ${r / 2}px)`, top: `calc(${y + Math.cos(t * 0.2 + k * 2) * vy}% - ${r / 2}px)`, width: r, height: r, borderRadius: '50%', background: `radial-gradient(circle, ${c}, transparent 68%)`, filter: 'blur(30px)'}} />`)}
      <div style=${{position: 'absolute', left: -1100, width: 3280, top: 1180, height: 900, perspective: '480px', perspectiveOrigin: '50% 0%'}}>
        <div style=${{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: 'rotateX(66deg)', backgroundImage: 'linear-gradient(rgba(255,40,50,.38) 2px, transparent 2px), linear-gradient(90deg, rgba(255,40,50,.38) 2px, transparent 2px)',
          backgroundSize: '110px 110px', backgroundPosition: `0px ${(t * 40) % 110}px`, WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 35%, #000 100%)'}} />
      </div>
      <div style=${{position: 'absolute', left: 0, width: 1080, top: 1170, height: 24, background: 'radial-gradient(ellipse 55% 50% at 50% 50%, rgba(255,60,60,.55), transparent)', filter: 'blur(6px)'}} />
      ${[0, 1].map((k) => html`<div style=${{position: 'absolute', left: ((t * 22 + k * 520) % 1700) - 300, top: -300, width: 140, height: 2600, transform: 'rotate(24deg)', background: 'linear-gradient(90deg, transparent, rgba(255,120,120,.06), transparent)'}} />`)}
      ${Array.from({length: 38}).map((_, k) => {
        const x = rnd(k) * 1080, y = (rnd(k + 50) * 1920 - t * (8 + rnd(k + 9) * 20) + 1920 * 4) % 1920, pis = 0.25 + 0.75 * Math.abs(Math.sin(t * (1 + rnd(k + 3) * 3) + k)), s = 2 + rnd(k + 7) * 4;
        return html`<div style=${{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: 9, background: k % 5 ? '#ffb0b0' : '#fff', opacity: pis * 0.7, boxShadow: `0 0 ${s * 3}px rgba(255,60,60,.9)`}} />`;
      })}
      <div style=${{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0,0,0,.8) 100%)'}} />
    </div>`;
  };
  const HUD = (t) => {
    const p = R.planos.find((q) => t >= q.ini && t < q.fim) || R.planos[R.planos.length - 1];
    if (p.cena === 'gancho') return null;
    const s = Math.floor(t), f = Math.floor((t * 30) % 30);
    const pill = {display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderRadius: 14, background: 'rgba(10,2,3,.74)', border: '1.5px solid rgba(255,90,90,.28)', fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 2.5, color: '#ffe0dc'};
    const tr = clamp((t - p.ini) * 6);
    return html`<div style=${{position: 'absolute', left: 60, right: 60, top: 128, display: 'flex', justifyContent: 'space-between', opacity: clamp((t - R.planos[1].ini) * 4)}}>
      <div style=${pill}><div style=${{width: 13, height: 13, borderRadius: 7, background: C.red, boxShadow: `0 0 10px ${C.red}`, opacity: Math.floor(t * 2) % 2 ? 0.35 : 1}} />PRODUZINDO AO VIVO <span style=${{color: C.cinza}}>${`00:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`}</span></div>
      <div style=${{...pill, opacity: tr, transform: `translateY(${(1 - tr) * -10}px)`}}>${p.cap_n || ''}</div></div>`;
  };

  // ============ LEGENDA ============
  const K = {
    vst: ['fogo', 'flare'], virtuais: ['fogo', 'flare'], gravação: ['fogo'], reais: ['fogo', 'flare'], ratoje: ['fogo'], drums: ['fogo', 'flare'], hdc: ['fogo', 'flare'], leo: ['fogo'], batera: ['fogo', 'flare'],
    estúdio: ['fogo', 'flare'], groove: ['fogo', 'caixa'], levada: ['fogo'], pronto: ['verde'], baterista: ['verde', 'flare'], harmonia: ['fogo'], piano: ['fogo'], roll: ['fogo', 'flare'],
    tocar: ['branco', 'risco'], nota: ['fogo'], ouvir: ['verde', 'flare'], teclados: ['fogo', 'flare'], cordas: ['fogo'], metais: ['fogo'], kontakt: ['fogo', 'flare'], tudo: ['fogo', 'onda'],
    orquestras: ['fogo', 'flare'], robótico: ['cromo', 'glitch'], humanização: ['fogo', 'flare'], intensidade: ['fogo'], variação: ['fogo'], ligaduras: ['fogo'], staccato: ['fogo', 'caixa'],
    vivo: ['verde', 'flare'], som: ['fogo', 'flare'], notebook: ['fogo', 'flare'], ajuda: ['verde'], impede: ['fogo', 'onda'], produzir: ['fogo'], físico: ['fogo'],
  };
  const NAO = new Set(['Tudo isso saiu', 'Se chama VST']);
  const limpa = (w) => w.toLowerCase().replace(/[.,?!]/g, '');
  // momentos de "soco" da câmera = início de cada palavra-chave
  R.legenda.forEach((g) => { if (NAO.has(g.txt) || g.s < 5.3) return; const ws = g.txt.split(' '); ws.forEach((w, k) => { if (K[limpa(w)]) window.K.SOCOS.push((g.ws || [])[k] ?? g.s); }); });
  const Grande = (t, f, txt, size, [g, e], ini) => {
    const s = sp(t, ini, 12, 210), a = clamp((t - ini) * 30 / 5);
    const w = largura(txt, size) + size * 0.12, hh = size * 1.18, sc = 1.35 - 0.35 * s;
    const glitch = e === 'glitch', jx = glitch ? (rnd(f) - 0.5) * 16 : 0, jy = glitch ? (rnd(f + 9) - 0.5) * 6 : 0;
    const rp = e === 'risco' ? clamp((t - ini - 0.35) / 0.2) : 0;
    const fl = clamp((t - ini) / 0.35), flL = 300 + 700 * E.outCubic(fl), flO = 1 - 0.55 * clamp((t - ini - 0.4) / 0.6);
    const op = clamp((t - ini - 0.1) / 0.35), n = Math.max(4, Math.round(w / 34));
    let dOnda = 'M0 6'; for (let k = 0; k < n; k++) dOnda += ` Q${k * (w / n) + w / n / 4} ${k % 2 ? 12 : 0} ${(k + 0.5) * (w / n)} 6 T${(k + 1) * (w / n)} 6`;
    const glow = g === 'verde' ? 'rgba(46,224,122,.55)' : g === 'cromo' ? 'rgba(180,200,255,.35)' : 'rgba(255,30,40,.65)';
    return html`<div style=${{position: 'relative', width: w, height: hh, opacity: a}}>
      ${e === 'flare' && html`<div style=${{position: 'absolute', left: w / 2 - flL / 2, width: flL, top: hh * 0.52 - 2, height: 4, borderRadius: 4, opacity: flO, background: 'linear-gradient(90deg, transparent, rgba(255,180,180,.95) 30%, #fff 50%, rgba(255,180,180,.95) 70%, transparent)', boxShadow: '0 0 18px rgba(255,60,60,.9)'}} />
        <div style=${{position: 'absolute', left: w / 2 - 260, width: 520, top: hh * 0.52 - 70, height: 140, opacity: flO * 0.7, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,30,40,.55), transparent)'}} />`}
      ${e === 'caixa' && html`<div style=${{position: 'absolute', left: -18, right: -18, top: hh * 0.06, bottom: hh * 0.02, borderRadius: 18, background: '#fff', transform: `scale(${sc})`, boxShadow: '0 0 30px rgba(255,255,255,.35)'}} />`}
      <div style=${{position: 'absolute', inset: 0, transform: `translate(${jx}px, ${jy}px) scale(${sc})`, filter: a < 1 ? `blur(${(1 - a) * 10}px)` : `drop-shadow(0 0 ${size / 7}px ${glow})`}}>
        ${glitch && html`<div style=${{position: 'absolute', inset: 0, transform: `translate(${-jx * 1.4}px,0)`, opacity: 0.7, mixBlendMode: 'screen'}}>${TextoG({txt, size, grad: 'fogo'})}</div>`}
        ${TextoG({txt, size, grad: e === 'caixa' ? 'escuro' : g})}
      </div>
      ${e === 'onda' && html`<svg width=${w} height="16" viewBox=${`0 0 ${w} 16`} style=${{position: 'absolute', left: 0, top: hh * 0.98, overflow: 'visible', filter: `drop-shadow(0 0 6px ${C.red})`}}><path d=${dOnda} fill="none" stroke=${C.red} stroke-width="5" stroke-linecap="round" stroke-dasharray=${w * 1.3} stroke-dashoffset=${w * 1.3 * (1 - op)} /></svg>`}
      ${rp > 0 && html`<div style=${{position: 'absolute', left: -10, top: hh * 0.5, height: size * 0.09, width: (w + 20) * rp, background: C.red, borderRadius: 6, boxShadow: `0 0 14px ${C.red}`}} />`}
    </div>`;
  };
  const Pequena = (t, txt, ini, size, mai) => {
    const on = t >= ini, a = clamp((t - ini) * 30 / 4);
    return html`<span style=${{display: 'inline-block', fontFamily: MONT, fontWeight: 900, fontSize: size, letterSpacing: -0.5, color: on ? C.texto : 'rgba(255,225,222,.28)', textTransform: mai ? 'uppercase' : 'none',
      transform: `translateY(${on ? (1 - a) * 8 : 0}px)`, filter: on && a < 1 ? `blur(${(1 - a) * 5}px)` : 'none', textShadow: on ? '0 4px 18px rgba(0,0,0,.85), 0 0 22px rgba(255,40,50,.25)' : 'none'}}>${txt}</span>`;
  };
  // linha de palavras pequenas sempre centralizada (gap em vez de margem à direita)
  const Linha = (t, ws, ts, size, mai, extra = {}) => html`<div style=${{display: 'flex', justifyContent: 'center', gap: size * 0.26, whiteSpace: 'nowrap', ...extra}}>${ws.map((w, k) => Pequena(t, w.replace(/[.,?!]/g, ''), ts[k], size, mai))}</div>`;
  const Legenda = (t, f) => {
    const pl = R.planos.find((p) => t >= p.ini && t < p.fim) || R.planos[R.planos.length - 1];
    if (['gancho', 'cta', 'seguir', 'ctaprod'].includes(pl.cena)) return null;
    if (pl.cena === 'fim' && t >= pl.ev.ferramentas) return null;
    const g = R.legenda.find((q) => t >= q.s && t < q.e);
    if (!g) return null;
    const ws = g.txt.split(' '), ts = g.ws || ws.map(() => g.s);
    const kws = NAO.has(g.txt) ? [] : ws.map((w, k) => (K[limpa(w)] ? k : -1)).filter((k) => k >= 0);
    const y = pl.cap_y || 1480;
    // largura útil: 700 px de 1080 (fica longe das bordas e dos botões do Reels)
    if (!kws.length) { const sz = Math.min(50, 700 / (largura(ws.join(' '), 100, 'Montserrat', 900, -0.5) / 100 + 0.26 * (ws.length - 1))); return html`<div style=${{position: 'absolute', left: 0, width: 1080, top: y - 34, display: 'flex', justifyContent: 'center'}}>${Linha(t, ws, ts, sz, false)}</div>`; }
    const a = kws[0], b = kws[kws.length - 1];
    const txtG = ws.slice(a, b + 1).map((w) => w.replace(/[.,?!]/g, '').toUpperCase()).join(' ');
    const est = K[limpa(ws[a])];
    const size = Math.min(112, (est[1] === 'caixa' ? 640 : 700) / (largura(txtG, 100) / 100));
    return html`<div style=${{position: 'absolute', left: 0, width: 1080, top: y - 60, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      ${a > 0 && Linha(t, ws.slice(0, a), ts, 46, true, {marginBottom: -size * 0.1})}
      ${t >= ts[a] ? Grande(t, f, txtG, size, est, ts[a]) : html`<div style=${{height: size * 1.18}} />`}
      ${b < ws.length - 1 && Linha(t, ws.slice(b + 1), ts.slice(b + 1), 42, true, {marginTop: -size * 0.06})}
    </div>`;
  };

  // ============ GANCHO (novo, vermelho, sem copiar a referência) ============
  // guitarra elétrica desenhada (viewBox 300x820)
  const GUITARRA = `<svg width="300" height="820" viewBox="0 0 300 820" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4a52"/><stop offset=".45" stop-color="#d40f1f"/><stop offset="1" stop-color="#5a0008"/></linearGradient>
    <linearGradient id="gn" x1="0" x2="1"><stop offset="0" stop-color="#7a4a24"/><stop offset=".5" stop-color="#c58a4c"/><stop offset="1" stop-color="#6a3c1a"/></linearGradient>
    <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#9aa0aa"/><stop offset="1" stop-color="#eef0f4"/></linearGradient></defs>
    <path d="M128 8 h44 l6 70 h-56 z" fill="#1a0c0c" stroke="#3a1a1a" stroke-width="3"/>${[20, 36, 52].map((y) => `<circle cx="120" cy="${y}" r="7" fill="url(#gc)"/><circle cx="180" cy="${y}" r="7" fill="url(#gc)"/>`).join('')}
    <rect x="134" y="74" width="32" height="370" rx="6" fill="url(#gn)"/>${Array.from({length: 14}).map((_, k) => `<rect x="134" y="${96 + k * 24}" width="32" height="2.5" fill="#e8e0d0"/>`).join('')}
    ${[3, 5, 7, 9].map((k) => `<circle cx="150" cy="${84 + k * 24}" r="4" fill="#f4efe6"/>`).join('')}
    <path d="M150 420 C 70 400, 40 470, 70 540 C 20 580, 10 690, 70 760 C 120 815, 190 815, 240 760 C 295 690, 285 580, 235 545 C 262 480, 240 400, 150 420 Z" fill="url(#gb)" stroke="#2a0004" stroke-width="5"/>
    <path d="M120 470 C 90 480, 85 530, 105 560 C 80 600, 85 690, 140 720 L 205 700 C 230 640, 222 585, 200 560 C 215 520, 200 470, 170 465 Z" fill="#f4f1ee" opacity=".92"/>
    ${[505, 575, 640].map((y) => `<rect x="118" y="${y}" width="64" height="20" rx="6" fill="#151515" stroke="url(#gc)" stroke-width="3"/>`).join('')}
    <rect x="112" y="690" width="76" height="16" rx="4" fill="url(#gc)"/>${[0, 1, 2, 3, 4, 5].map((k) => `<line x1="${141 + k * 3.6}" y1="74" x2="${131 + k * 7.6}" y2="700" stroke="#e9e9f0" stroke-width="1.3" opacity=".85"/>`).join('')}
    <circle cx="215" cy="700" r="11" fill="url(#gc)"/><circle cx="235" cy="665" r="11" fill="url(#gc)"/><path d="M70 560 C 50 600, 52 660, 80 720" stroke="#ff8a8a" stroke-width="6" fill="none" opacity=".45"/></svg>`;
  // pedaços: triângulos sobre a caixa da guitarra
  const PEDACOS = (() => {
    const cols = 4, rows = 8, pts = [];
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const j = r > 0 && r < rows && c > 0 && c < cols;
      pts.push([(c / cols) * 100 + (j ? (rnd(r * 9 + c) - 0.5) * 16 : 0), (r / rows) * 100 + (j ? (rnd(r * 7 + c + 3) - 0.5) * 8 : 0)]);
    }
    const P = (r, c) => pts[r * (cols + 1) + c], out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = P(r, c), b = P(r, c + 1), d = P(r + 1, c), e = P(r + 1, c + 1);
      out.push([a, b, e], [a, e, d]);
    }
    return out.map((tri, k) => {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      const ang = Math.atan2(cy - 55, cx - 50) + (rnd(k + 4) - 0.5) * 0.8;
      return {clip: `polygon(${tri.map(([x, y]) => `${x}% ${y}%`).join(',')})`, ang, v: 500 + rnd(k + 11) * 900, rz: (rnd(k + 2) - 0.5) * 900, rx: (rnd(k + 5) - 0.5) * 700, ry: (rnd(k + 8) - 0.5) * 700};
    });
  })();
  const Gancho = (t, f, P) => {
    const ev = P.ev, fim = P.fim;
    // tremor de câmera nos impactos
    const shk = [ev.como, ev.produzir, ev.fisico, ev.nada].reduce((s, a) => { const d = t - a; return d >= 0 && d < 0.3 ? s + (1 - d / 0.3) : s; }, 0);
    const sx = (rnd(f * 3) - 0.5) * 18 * shk, sy = (rnd(f * 5 + 1) - 0.5) * 18 * shk;
    const flash = Math.max(0, ...[ev.produzir, ev.fisico, ev.nada].map((a) => { const d = t - a; return d >= 0 && d < 0.18 ? 1 - d / 0.18 : 0; }));
    const sai = E.inCubic(clamp((t - (fim - 0.22)) / 0.22));
    const slam = (ini, base = 1) => { const s = sp(t, ini, 11, 260); return {opacity: clamp((t - ini) * 30 / 3), transform: `scale(${base * (2.2 - 1.2 * s)})`, filter: t - ini < 0.12 ? `blur(${(1 - (t - ini) / 0.12) * 10}px)` : 'none', display: 'inline-block'}; };
    const fase1 = t < ev.produzir;
    const fase3 = t >= ev.ate - 0.05;
    // fundo: preto com pulso vermelho e linhas de velocidade
    const pulso = Math.max(...[ev.como, ev.produzir, ev.fisico, ev.nada].map((a) => (t >= a ? Math.exp(-(t - a) * 3) : 0)));
    const linhas = Array.from({length: 26}).map((_, k) => {
      const a = rnd(k) * Math.PI * 2, q = ((t * (0.9 + rnd(k + 3)) + rnd(k + 7)) % 1);
      const r0 = 120 + q * 900, len = 80 + q * 260;
      return html`<div style=${{position: 'absolute', left: 540 + Math.cos(a) * r0, top: 900 + Math.sin(a) * r0, width: len, height: 3, background: `linear-gradient(90deg, transparent, rgba(255,${80 + k * 4},${80 + k * 3},${0.7 * q}))`, transform: `rotate(${a}rad)`, transformOrigin: '0 50%'}} />`;
    });
    // PRODUZIR
    const pz = t >= ev.produzir, pzSobe = prog(t, ev.sem - 0.05, 0.3, E.inOutCubic), pzSai = prog(t, ev.ate - 0.08, 0.25);
    // guitarra
    const gEntra = prog(t, ev.nenhum - 0.05, 0.55, E.outCubic);
    const quebrou = t >= ev.fisico;
    const gx = lerp(1300, 540, gEntra), gy = 1120, gRot = lerp(70, -12, gEntra) + Math.sin(t * 3) * 3 * (1 - (quebrou ? 1 : 0));
    const dtq = t - ev.fisico;
    const guitarra = !quebrou ? (t >= ev.nenhum - 0.05 && html`<div style=${{position: 'absolute', left: gx - 150, top: gy - 410, width: 300, height: 820, perspective: '1200px'}}>
        <div style=${{transform: `rotateY(${lerp(-80, 0, gEntra)}deg) rotateZ(${gRot}deg) scale(${lerp(0.6, 1, gEntra)})`, filter: `drop-shadow(0 0 ${30 + 20 * Math.sin(t * 8)}px rgba(255,30,40,.8))`}} dangerouslySetInnerHTML=${{__html: GUITARRA}} /></div>`)
      : dtq < 0.9 && html`<div style=${{position: 'absolute', left: 540 - 150, top: gy - 410, width: 300, height: 820, perspective: '1000px'}}>
        ${PEDACOS.map((p, k) => {
          const d = p.v * (1 - Math.exp(-dtq * 4)) / 4 * 3.2;
          return html`<div style=${{position: 'absolute', inset: 0, clipPath: p.clip, transform: `translate(${Math.cos(p.ang) * d}px, ${Math.sin(p.ang) * d + 260 * dtq * dtq}px) rotateZ(${p.rz * (1 - Math.exp(-dtq * 3)) - 12}deg) rotateX(${p.rx * dtq}deg) rotateY(${p.ry * dtq}deg)`, opacity: 1 - clamp((dtq - 0.45) / 0.45)}}
            dangerouslySetInnerHTML=${{__html: GUITARRA}} />`;
        })}</div>`;
    const choque = quebrou && dtq < 0.5 ? dtq / 0.5 : -1;
    const faiscas = quebrou && dtq < 0.7 ? Array.from({length: 30}).map((_, k) => {
      const a = rnd(k + 300) * Math.PI * 2, d = (300 + rnd(k + 310) * 700) * (1 - Math.exp(-dtq * 5)) / 5 * 4;
      return html`<div style=${{position: 'absolute', left: 540 + Math.cos(a) * d, top: gy + Math.sin(a) * d, width: 10, height: 10, borderRadius: 2, background: k % 3 ? C.red : '#fff', opacity: 1 - dtq / 0.7, transform: `rotate(${k * 30 + dtq * 400}deg)`}} />`;
    }) : null;
    // teclado da fase 3
    const tecEntra = prog(t, ev.saber - 0.1, 0.4, E.outBack), tecSai = prog(t, ev.nada - 0.05, 0.2);
    const riscoT = clamp((t - ev.tocar - 0.25) / 0.2);
    const W = 'font-family:Montserrat';
    return html`<div style=${{position: 'absolute', inset: 0, overflow: 'hidden', background: '#000', opacity: 1 - sai, transform: `scale(${1 + 1.6 * sai})`, filter: sai > 0 ? `blur(${sai * 14}px)` : 'none'}}>
      <div style=${{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 50% at 50% 50%, rgba(255,20,35,${0.18 + 0.4 * pulso}), transparent 70%)`}} />
      ${fase1 && linhas}
      <div style=${{position: 'absolute', inset: 0, transform: `translate(${sx}px, ${sy}px)`}}>
        ${fase1 && html`<div style=${{position: 'absolute', left: 0, width: 1080, top: 640, textAlign: 'center', fontFamily: MONT, fontWeight: 900, color: '#fff', letterSpacing: -3, lineHeight: 1.02, opacity: 1 - prog(t, ev.produzir - 0.2, 0.2), transform: `scale(${1 + 0.4 * prog(t, ev.produzir - 0.2, 0.2)})`}}>
          <div style=${{fontSize: 124}}>${t >= ev.como && html`<span style=${slam(ev.como)}>COMO</span>`} ${t >= ev.como + 0.32 && html`<span style=${{...slam(ev.como + 0.32), color: C.red}}>É</span>`}</div>
          <div style=${{fontSize: 124, marginTop: 10}}>${t >= ev.como + 0.44 && html`<span style=${slam(ev.como + 0.44)}>POSSÍVEL</span>`}</div></div>`}
        ${pz && html`<div style=${{position: 'absolute', left: 0, width: 1080, top: lerp(700, 330, pzSobe), display: 'flex', justifyContent: 'center', opacity: 1 - pzSai, transform: `scale(${lerp(1, 0.7, pzSobe) * (1.25 - 0.25 * sp(t, ev.produzir, 10, 240))})`}}>
          <div style=${{filter: `drop-shadow(0 0 40px rgba(255,20,35,.9))`}}>${TextoG({txt: 'PRODUZIR', size: Math.min(160, 760 / (largura('PRODUZIR', 100) / 100)), grad: 'fogo'})}</div></div>`}
        ${pz && !fase3 && html`<div style=${{position: 'absolute', left: 0, width: 1080, top: 520, textAlign: 'center', fontFamily: MONT, fontWeight: 900, color: '#fff', letterSpacing: -2}}>
          <div style=${{fontSize: 84}}>${t >= ev.sem && html`<span style=${slam(ev.sem)}>SEM</span>`} ${t >= ev.nenhum && html`<span style=${slam(ev.nenhum)}>NENHUM</span>`}</div>
          <div style=${{fontSize: 84, marginTop: -6}}>${t >= ev.instrumento && html`<span style=${slam(ev.instrumento)}>INSTRUMENTO</span>`}</div>
          <div style=${{marginTop: 4, display: 'flex', justifyContent: 'center'}}>${t >= ev.fisico && html`<div style=${slam(ev.fisico)}>${TextoG({txt: 'FÍSICO', size: 126, grad: 'fogo'})}</div>`}</div></div>`}
        ${!fase3 && guitarra}
        ${choque >= 0 && html`<div style=${{position: 'absolute', left: 540 - 900 * choque, top: gy - 900 * choque, width: 1800 * choque, height: 1800 * choque, borderRadius: '50%', border: `${4 + 10 * (1 - choque)}px solid rgba(255,60,60,${1 - choque})`, boxShadow: `0 0 40px rgba(255,30,40,${1 - choque})`}} />`}
        ${faiscas}
        ${fase3 && html`<div style=${{position: 'absolute', left: 0, width: 1080, top: 380, textAlign: 'center', fontFamily: MONT, fontWeight: 900, color: '#fff', letterSpacing: -2, opacity: prog(t, ev.ate - 0.05, 0.15)}}>
          <div style=${{fontSize: 78}}><span style=${slam(ev.ate)}>ATÉ MESMO SEM</span></div>
          <div style=${{position: 'relative', display: 'inline-block', fontSize: 112, marginTop: 6, color: t >= ev.tocar + 0.25 ? '#8a7a7a' : '#fff'}}>${t >= ev.saber && html`<span style=${slam(ev.saber)}>SABER</span>`} ${t >= ev.tocar && html`<span style=${slam(ev.tocar)}>TOCAR</span>`}
            ${riscoT > 0 && html`<div style=${{position: 'absolute', left: -14, top: '52%', height: 16, width: `${riscoT * 106}%`, background: C.red, borderRadius: 8, boxShadow: `0 0 20px ${C.red}`}} />`}</div></div>
          ${tecSai < 1 && t >= ev.saber - 0.1 && html`<div style=${{position: 'absolute', left: 90, top: 920, width: 900, height: 300, perspective: '900px', opacity: 1 - tecSai, transform: `translateY(${tecSai * 200}px)`}}>
            <div style=${{position: 'absolute', inset: 0, transform: `rotateX(${lerp(60, 28, tecEntra)}deg) scale(${tecEntra})`, borderRadius: 24, background: '#120405', border: `3px solid ${C.bordaForte}`, boxShadow: `0 0 50px ${C.brilho}`, padding: 18, display: 'flex', gap: 6}}>
              ${Array.from({length: 14}).map((_, k) => { const on = t < ev.tocar + 0.25 && Math.floor((t - ev.saber) * 10 + k * 3) % 7 === 0; return html`<div style=${{flex: 1, borderRadius: '0 0 10px 10px', background: on ? C.red : '#f2ecea', boxShadow: on ? `0 0 26px ${C.red}` : 'none', transform: `translateY(${on ? 8 : 0}px)`}} />`; })}
            </div></div>`}
          ${t >= ev.nada && html`<div style=${{position: 'absolute', left: 0, width: 1080, top: 900, display: 'flex', justifyContent: 'center'}}>
            <div style=${{...slam(ev.nada), filter: 'drop-shadow(0 0 50px rgba(255,20,35,.95))', transform: `${slam(ev.nada).transform} translateX(${(rnd(f * 2) - 0.5) * 20 * Math.exp(-(t - ev.nada) * 4)}px)`}}>${TextoG({txt: 'NADA?', size: 230, grad: 'fogo'})}</div></div>`}`}
      </div>
      ${flash > 0 && html`<div style=${{position: 'absolute', inset: 0, background: t >= ev.nada ? C.red : '#fff', opacity: flash * 0.85, mixBlendMode: 'screen'}} />`}
      <div style=${{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 85% 75% at 50% 50%, transparent 55%, rgba(0,0,0,.85) 100%)'}} />
    </div>`;
  };

  // ============ PROFUNDIDADE E LIGAÇÕES ============
  // ícones voando em 3D em volta do card: vêm do fundo (translateZ -1400) e ficam flutuando; z < 0 fica ATRÁS do card do Lúcio
  // itens: [icone, nome, x, y, z, atraso]
  const Orbita3D = (t, ini, itens, camada, fim = Infinity) => {
    const sai = prog(t, fim - 0.25, 0.25, E.inCubic);
    const els = itens.map(([ic, nome, x, y, z, at], k) => {
      if ((camada === 'back') !== (z < 0)) return null;
      const on = ini + at; if (t < on) return null;
      const s = sp(t, on, 10, 120), zz = lerp(-1400, z, s) - 900 * sai;
      const fx = x + 14 * Math.sin(t * 1.1 + k * 1.7), fy = y + 18 * Math.cos(t * 0.9 + k * 2.3);
      const ry = -(fx - 540) / 540 * 30 + 8 * Math.sin(t * 0.8 + k), rx = 7 * Math.cos(t * 0.7 + k), rz = 6 * Math.sin(t * 0.6 + k * 2);
      return html`<div style=${{position: 'absolute', left: fx - 85, top: fy - 95, width: 170, height: 190, transform: `translateZ(${zz}px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg)`, opacity: clamp(s * 3) * (1 - sai),
        filter: z < 0 ? 'brightness(.72) blur(1.2px)' : `drop-shadow(0 18px 30px rgba(0,0,0,.6)) drop-shadow(0 0 ${14 + 8 * Math.sin(t * 5 + k)}px rgba(255,30,45,.55))`}}>
        <${Painel} t=${t} ini=${on} ativo=${z >= 0} raio=${32} style=${{inset: 0}}><div style=${{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
          <div style=${{filter: 'drop-shadow(0 0 10px rgba(255,40,40,.9))'}}>${I(ic, 92)}</div><div style=${{fontFamily: MONT, fontWeight: 900, fontSize: 22, color: '#fff', letterSpacing: 1}}>${nome}</div></div></${Painel}></div>`;
    });
    return html`<div style=${{position: 'absolute', inset: 0, perspective: '1300px', perspectiveOrigin: '540px 820px', transformStyle: 'preserve-3d'}}>${els}</div>`;
  };
  // linha que liga uma coisa a outra: desenha-se, acende a ponta e manda pulsos de luz pelo caminho
  const bez = (a, b, c, d, u) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
  const Liga = (t, {x1, y1, x2, y2, ini, fim = Infinity, cor = C.red, v = false, reto = false, dur = 0.35}) => {
    if (t < ini) return null;
    const op = 1 - clamp((t - fim) * 6); if (op <= 0) return null;
    const p = prog(t, ini, dur, E.inOutCubic);
    const [a1, b1, a2, b2] = reto ? [x1, y1, x2, y2] : v ? [x1, (y1 + y2) / 2, x2, (y1 + y2) / 2] : [(x1 + x2) / 2, y1, (x1 + x2) / 2, y2];
    const d = `M${x1} ${y1} C${a1} ${b1} ${a2} ${b2} ${x2} ${y2}`, len = Math.hypot(x2 - x1, y2 - y1) * 1.3 + 30;
    const chega = t - ini - dur, anel = chega >= 0 && chega < 0.4 ? chega / 0.4 : -1;
    const pulsos = chega >= 0 ? [0, 0.5].map((o) => { const u = ((chega * 0.9 + o) % 1); return html`<circle cx=${bez(x1, a1, a2, x2, u)} cy=${bez(y1, b1, b2, y2, u)} r="6" fill="#fff" opacity=${Math.sin(u * Math.PI)} />`; }) : null;
    return html`<svg width="1080" height="1920" style=${{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, zIndex: 25, filter: `drop-shadow(0 0 8px ${cor})`}}>
      <path d=${d} fill="none" stroke=${cor} stroke-width="10" opacity=".22" stroke-linecap="round" stroke-dasharray=${len} stroke-dashoffset=${len * (1 - p)} />
      <path d=${d} fill="none" stroke=${cor} stroke-width="3.5" stroke-linecap="round" stroke-dasharray=${len} stroke-dashoffset=${len * (1 - p)} />
      ${pulsos}
      <circle cx=${x1} cy=${y1} r="7" fill=${cor} stroke="#fff" stroke-width="2.5" />
      ${chega >= 0 && html`<circle cx=${x2} cy=${y2} r=${9 * Math.min(1.2, sp(t, ini + dur, 12))} fill="#fff" stroke=${cor} stroke-width="3" />`}
      ${anel >= 0 && html`<circle cx=${x2} cy=${y2} r=${10 + 34 * anel} fill="none" stroke=${cor} stroke-width="3" opacity=${1 - anel} />`}</svg>`;
  };

  // ============ CENAS ============
  // instrumentos em volta do card: piano e cordas na frente, guitarra e bateria atrás
  const INSTR = [['teclado', 'PIANO', 160, 560, 90, 0], ['guitarra', 'GUITARRA', 1085, 700, -240, 0.12], ['bateria', 'BATERIA', -5, 1000, -240, 0.24], ['violino', 'CORDAS', 935, 1090, 90, 0.36]];
  const Mentira = (t, P, L) => {
    const l = Lucio(t, L, {ini: P.ini, x: 150, y: 290, w: 780, h: 1050, tag: 'TOMADA 01', dir: html`<${Tag} t=${t} cor=${C.verde}>AO VIVO</${Tag}>`, saiEm: P.fim - 0.12});
    return {back: html`${Orbita3D(t, P.ini + 0.2, INSTR, 'back', P.fim)}${l.back}`, front: html`${l.front}${Orbita3D(t, P.ini + 0.2, INSTR, 'front', P.fim)}
      <${Chip} t=${t} ini=${P.ev.mentira} x=${820} y=${420} rot=${6}>?! MENTIRA</${Chip}>
      <${Chip} t=${t} ini=${P.ev.nome} x=${300} y=${1240} rot=${-4} cor="#fff" size=${32}><span style=${{fontFamily: MONO, fontSize: 28}}>NOME:</span> <span style=${{color: C.red}}>VST</span></${Chip}>`};
  };
  const Chip3D = (s) => html`<img src="assets/img/vst_chip.png" style=${{width: s, height: s, objectFit: 'contain', filter: `drop-shadow(0 ${s * 0.05}px ${s * 0.08}px rgba(255,30,40,.55))`}} />`;
  const VstCena = (t, P) => {
    const ev = P.ev, daw = ev.programa;
    const m = prog(t, daw - 0.1, 0.5, E.inOutCubic);
    const cx = lerp(540, 200, m), cy = lerp(760, 400, m), cs = lerp(560, 190, m);
    const sChip = sp(t, ev.vst, 11), rot = (t - ev.vst) * 50;
    const icos = ['teclado', 'guitarra', 'bateria', 'violino'];
    const letras = Math.min(3, Math.floor((t - ev.vst) * 12) + 1);
    const trilhas = [['Piano', C.red], ['Guitarra', C.laranja], ['Bateria', C.amarelo], ['Cordas', C.rosa]];
    const rec = t >= ev.gravacao, ph = clamp((t - daw) / (P.fim - daw));
    const tit = prog(t, ev.sao + 0.1, 0.3);
    return {front: html`
      <div style=${{position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - tit, transform: `translateY(${-80 * tit}px)`}}>
        <div style=${{fontFamily: MONT, fontWeight: 900, fontSize: 46, color: C.lilas, letterSpacing: 4, opacity: clamp((t - ev.vst) * 6)}}>SE CHAMA</div>
        <div style=${{filter: 'drop-shadow(0 0 26px rgba(255,20,35,.75))'}}>${TextoG({txt: 'VST', size: 170, grad: 'fogo', visiveis: letras})}</div></div>
      <div style=${{position: 'absolute', inset: 0, opacity: clamp((t - ev.vst) * 8)}}>
        <${Halo} t=${t} x=${cx} y=${cy} r=${cs * 0.75} />
        <svg width=${cs * 1.9} height=${cs * 1.9} viewBox="-100 -100 200 200" style=${{position: 'absolute', left: cx - cs * 0.95, top: cy - cs * 0.95, opacity: 1 - m}}>
          <ellipse rx="92" ry="30" fill="none" stroke=${C.red} stroke-width="1.6" transform=${`rotate(${rot * 0.5 - 15})`} />
          <ellipse rx="84" ry="24" fill="none" stroke="rgba(255,225,225,.6)" stroke-width="1" transform=${`rotate(${-rot * 0.4 + 20})`} />
          <circle r="2.6" fill="#fff" transform=${`rotate(${rot * 0.5 - 15}) translate(${92 * Math.cos(t * 2)} ${30 * Math.sin(t * 2)})`} /></svg>
        <div style=${{position: 'absolute', left: cx - cs / 2, top: cy - cs / 2, width: cs, height: cs, transform: `scale(${sChip * (1 + 0.025 * Math.sin(t * 3))}) translateY(${Math.sin(t * 2) * 8}px) rotateZ(${Math.sin(t * 1.3) * 3}deg)`}}>${Chip3D(cs)}</div>
        ${m < 1 && html`<${Cantos} t=${t} x=${cx - cs * 0.62} y=${cy - cs * 0.62} w=${cs * 1.24} h=${cs * 1.24} ini=${ev.vst + 0.2} />`}
        <${Brilhos} t=${t} x=${cx - 320} y=${cy - 320} w=${640} h=${640} n=${12} seed=${3} ini=${ev.vst} /></div>
      ${t < daw + 0.6 && icos.map((n, k) => {
        const on = ev.sao + 0.12 + k * 0.16;
        if (t < on) return null;
        const a = (k / 4) * Math.PI * 2 + (t - ev.sao) * 0.5 - 0.6, s = sp(t, on, 12), voa = prog(t, daw + 0.35 + k * 0.08, 0.35, E.inCubic);
        const x = lerp(540 + Math.cos(a) * 400, 175, voa), y = lerp(760 + Math.sin(a) * 300, 680 + k * 150, voa);
        const lg = t < daw ? Liga(t, {x1: cx + Math.cos(a) * cs * 0.34, y1: cy + Math.sin(a) * cs * 0.34, x2: x - Math.cos(a) * 92, y2: y - Math.sin(a) * 92, ini: on + 0.08, fim: daw - 0.15, reto: true}) : null;
        return html`${lg}<div style=${{position: 'absolute', left: x - 85, top: y - 85, width: 170, height: 170, transform: `scale(${s * (1 - 0.55 * voa)})`, opacity: 1 - voa * 0.6}}>
          <${Painel} t=${t} style=${{inset: 0}} raio=${34} ativo=${t >= ev.virtuais && t < ev.virtuais + 0.6}><div style=${{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', filter: 'drop-shadow(0 0 10px rgba(255,40,40,.8))'}}>${I(n, 100)}</div></${Painel}></div>`;
      })}
      <${Chip} t=${t} ini=${ev.virtuais} fim=${daw} x=${540} y=${1150} cheio size=${40}>INSTRUMENTOS VIRTUAIS</${Chip}>
      <${Ent} t=${t} ini=${daw} style=${{left: 60, top: 540, width: 960, height: 700}} dy=${120}>
        <${Painel} t=${t} ini=${daw} ativo=${rec} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>PROJETO · DAW</${Tag}>`}
          dir=${html`<div style=${{display: 'flex', gap: 12}}><${Tag} t=${t} cor=${C.cinza} ponto=${false}>120 BPM</${Tag}>
            <div style=${{display: 'flex', alignItems: 'center', gap: 10, padding: '7px 14px', borderRadius: 10, background: rec ? 'rgba(255,30,45,.25)' : 'rgba(0,0,0,.5)', border: `1.5px solid ${rec ? C.red : 'rgba(255,255,255,.15)'}`, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: rec ? '#fff' : C.cinza, letterSpacing: 2}}>
            <div style=${{width: 16, height: 16, borderRadius: 8, background: C.red, boxShadow: rec ? `0 0 ${12 + 10 * Math.sin(t * 12)}px ${C.red}` : 'none', opacity: rec ? 1 : 0.4}} />REC ${rec ? `00:0${Math.floor((t - ev.gravacao) * 3)}` : ''}</div></div>`}>
          ${trilhas.map(([nome, cor], k) => {
            const slot = daw + 0.45 + k * 0.1, cheio = t >= slot;
            return html`<div style=${{position: 'absolute', left: 24, right: 24, top: 100 + k * 140, height: 120, display: 'flex', alignItems: 'center', gap: 18}}>
              <div style=${{width: 118, height: 100, borderRadius: 18, border: cheio ? `2.5px solid ${cor}` : '2px dashed rgba(255,255,255,.25)', background: cheio ? 'rgba(255,40,40,.12)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: cheio ? `0 0 18px ${cor}66` : 'none', transform: `scale(${cheio ? 0.8 + 0.2 * sp(t, slot, 9) : 1})`}}>
                ${cheio ? (k === 0 ? Chip3D(80) : html`<div style=${{filter: 'drop-shadow(0 0 6px rgba(255,40,40,.8))'}}>${I(icos[k], 64)}</div>`) : html`<span style=${{fontFamily: MONO, color: C.cinza, fontSize: 22}}>VST</span>`}</div>
              <div style=${{width: 150, fontFamily: MONT, fontWeight: 900, fontSize: 30, color: '#fff'}}>${nome}</div>
              <div style=${{position: 'relative', flex: 1, height: 84, background: 'rgba(255,255,255,.035)', borderRadius: 12, overflow: 'hidden'}}>
                ${[[0.02, 0.3], [0.36, 0.64], [0.7, 0.98]].map(([a, b], j) => { const g = clamp((t - slot - 0.1 - j * 0.1) * 30 / 8); return html`<div style=${{position: 'absolute', left: `${a * 100}%`, width: `${(b - a) * 100 * g}%`, top: 8, bottom: 8, borderRadius: 10, background: `linear-gradient(180deg, ${cor}, ${cor}99)`, boxShadow: `0 0 12px ${cor}66`}} />`; })}
                ${rec && k === 0 && html`<div style=${{position: 'absolute', left: 0, width: `${ph * 100}%`, top: 0, bottom: 0, background: 'rgba(255,30,45,.25)', borderRight: `3px solid ${C.red}`}} />`}</div></div>`;
          })}
          <div style=${{position: 'absolute', left: 310 + ph * 610, top: 84, bottom: 30, width: 3, background: '#fff', boxShadow: '0 0 12px #fff'}} /></${Painel}></${Ent}>
      <${CursorRota} t=${t} rota=${[[daw + 0.3, 700, 1300], [daw + 0.7, 150, 680, true], [ev.gravacao - 0.35, 880, 600], [ev.gravacao, 880, 590, true]]} />`};
  };
  const Samples = (t, P) => {
    const ev = P.ev, am = Math.floor(clamp((t - ev.muitos) / 4.6) * 88);
    const notas = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];
    return {front: html`
      <${Ent} t=${t} ini=${ev.muitos - 0.1} style=${{left: 60, top: 290, width: 960, height: 560}} dy=${80}>
        <${Painel} t=${t} ini=${ev.muitos} ativo style=${{inset: 0}} tag=${html`<${Tag} t=${t}>SAMPLER · GRAVANDO</${Tag}>`} dir=${html`<${Tag} t=${t} cor=${C.red}>REC</${Tag}>`}>
          <div style=${{position: 'absolute', left: 50, top: 120, width: 240, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            ${[0, 1, 2].map((k) => { const p = (t * 0.9 + k / 3) % 1; return html`<div style=${{position: 'absolute', width: 120 + 220 * p, height: 120 + 220 * p, borderRadius: '50%', border: `3px solid rgba(255,50,60,${0.8 * (1 - p)})`}} />`; })}
            <div style=${{filter: 'drop-shadow(0 0 14px rgba(255,40,40,.9))'}}>${I('mic', 170)}</div></div>
          <div style=${{position: 'absolute', left: 340, top: 110}}><div style=${{fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.cinza, letterSpacing: 3}}>AMOSTRAS</div>
            <div style=${{fontFamily: MONO, fontWeight: 700, fontSize: 130, color: '#fff', lineHeight: 1, textShadow: '0 0 24px rgba(255,40,40,.6)'}}>${String(am).padStart(4, '0')}</div></div>
          <div style=${{position: 'absolute', left: 340, top: 330}}><${Onda} t=${t} w=${580} h=${150} n=${70} seed=${7} ativo=${ev.muitos} playhead=${clamp((t - ev.muitos) / 4.6)} /></div>
          <${Chip} t=${t} ini=${ev.reais} x=${640} y=${470} cor=${C.verde} size=${28}><${Check} t=${t} on=${ev.reais + 0.1} size=${34} />INSTRUMENTO REAL</${Chip}></${Painel}></${Ent}>
      <${Ent} t=${t} ini=${ev.gravados} style=${{left: 60, top: 890, width: 960, height: 330}} dy=${80}>
        <${Painel} t=${t} ini=${ev.gravados} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>NOTA POR NOTA</${Tag}>`} dir=${html`<${Tag} t=${t} cor=${C.cinza} ponto=${false}>${Math.min(14, Math.max(0, Math.floor((t - ev.nota) / 0.08) + 1))}/14</${Tag}>`}>
          <div style=${{position: 'absolute', left: 24, right: 24, top: 80, bottom: 22, display: 'flex', gap: 5}}>
            ${notas.map((n, k) => { const on = t >= ev.nota + k * 0.08, b = on ? clamp(1 - (t - ev.nota - k * 0.08) * 1.5) : 0, sobe = on ? clamp((t - ev.nota - k * 0.08) / 0.8) : 0;
              return html`<div style=${{position: 'relative', flex: 1, borderRadius: '0 0 10px 10px', background: on ? `linear-gradient(180deg, ${C.laranja}, ${C.red})` : '#f2ecea', boxShadow: on ? `0 0 ${8 + b * 30}px ${C.red}` : 'none', opacity: on ? 0.75 + 0.25 * b : 1}}>
                ${on && sobe < 1 && html`<div style=${{position: 'absolute', left: '50%', top: -30 - 90 * sobe, transform: 'translateX(-50%)', fontFamily: MONO, fontWeight: 700, fontSize: 24, color: '#fff', opacity: 1 - sobe}}>${n}</div>`}</div>`; })}
            ${[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((k) => html`<div style=${{position: 'absolute', left: `${((k + 1) / 14) * 100 - 2.3}%`, width: '4.6%', top: 0, height: '56%', background: '#120405', borderRadius: '0 0 6px 6px'}} />`)}</div></${Painel}></${Ent}>`};
  };
  // card de print com entrada em 3D (gira no eixo Y e se acomoda)
  const Card3D = (t, {src, ar, nome, on, x, y, w, sc = 1, rot = 0, atras = 0, ok, lado = 1, cover = true, z = 1}) => {
    if (t < on) return null;
    const s = sp(t, on, 13), hh = Math.min(560, w / ar);
    const ry = lerp(-55 * lado, 0, s) + Math.sin((t - on) * 1.3) * 4 + rot * 0.6 * atras;
    return html`<div style=${{position: 'absolute', left: x - w / 2, top: y - hh / 2, width: w, height: hh + 70, zIndex: z, perspective: '1400px', opacity: clamp(s * 3) * (1 - 0.35 * atras)}}>
      <div style=${{position: 'absolute', inset: 0, transform: `scale(${(0.7 + 0.3 * s) * sc}) rotateY(${ry}deg) rotateX(${Math.cos((t - on) * 1.1) * 3}deg) rotateZ(${rot * atras}deg)`, filter: atras > 0 ? `brightness(${1 - 0.35 * atras})` : 'none'}}>
        <${Painel} t=${t} ini=${on} ativo=${!atras} ok=${ok} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>${nome}</${Tag}>`}
          dir=${ok !== undefined && html`<div style=${{display: 'flex', alignItems: 'center', gap: 8, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.verde}}><${Check} t=${t} on=${ok} size=${30} />${t >= ok ? 'INSTALADA' : ''}</div>`}>
          <div style=${{position: 'absolute', left: 16, right: 16, top: 66, bottom: 16, borderRadius: 16, overflow: 'hidden', background: '#000'}}><${Img} src=${src} style=${{width: '100%', height: '100%', objectFit: cover ? 'cover' : 'contain'}} /></div>
        </${Painel}></div></div>`;
  };
  const Baterias = (t, P) => {
    const ev = P.ev;
    const cards = [['ratoje.png', 1028 / 720, 'RATOJE DRUMS', ev.ratoje, -1, true], ['hdc.png', 500 / 480, 'HDC DRUMS', ev.hdc, 1, false], ['leo.png', 1028 / 720, 'LEO BATERA', ev.leo, 0, true]];
    const n = cards.filter((c) => t >= c[3]).length;
    return {front: html`
      <${Ent} t=${t} ini=${ev.bateria - 0.1} style=${{left: 60, top: 280, width: 960, height: 130}} dy=${-40}>
        <${Painel} t=${t} ok=${ev.leo + 0.6} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>BIBLIOTECAS · BATERIA</${Tag}>`} dir=${html`<${Tag} t=${t} cor=${n === 3 ? C.verde : C.lilas} ponto=${false}>${n}/3</${Tag}>`}>
          <div style=${{position: 'absolute', left: 24, right: 24, bottom: 26, height: 12, borderRadius: 6, background: 'rgba(255,255,255,.08)'}}><div style=${{width: `${(n / 3) * 100}%`, height: '100%', borderRadius: 6, background: n === 3 ? C.verde : `linear-gradient(90deg, ${C.red2}, ${C.red})`, boxShadow: `0 0 12px ${C.red}`}} /></div></${Painel}></${Ent}>
      ${n === 0 && html`<${Ent} t=${t} ini=${ev.bateria} style=${{left: 450, top: 600, width: 180}}><div style=${{filter: 'drop-shadow(0 0 14px rgba(255,40,40,.9))', transform: `rotate(${Math.sin(t * 6) * 6}deg)`}}>${I('bateria', 180)}</div></${Ent}>`}
      ${cards.map(([src, ar, nome, on, lado, cover], k) => {
        const ativo = k === n - 1, atras = ativo || !cards[k + 1] ? 0 : prog(t, cards[k + 1][3], 0.35, E.inOutCubic);
        return Card3D(t, {src, ar, nome, on, lado: lado || 1, cover, x: 540 + lado * 250 * atras, y: 860 - 90 * atras, w: 820, sc: 1 - 0.4 * atras, rot: lado * 9, atras, ok: on + 0.45, z: k});
      })}
      ${cards.map(([, , , on], k) => Liga(t, {x1: 84 + 912 * (k + 1) / 3 - 8, y1: 384, x2: 540, y2: 600, ini: on + 0.3, fim: cards[k + 1] ? cards[k + 1][3] : Infinity, v: true}))}
      <${CursorRota} t=${t} rota=${[[ev.ratoje - 0.3, 900, 1300], [ev.ratoje + 0.2, 760, 900, true], [ev.hdc + 0.2, 640, 950, true], [ev.leo + 0.2, 700, 880, true], [ev.leo + 1, 960, 1250]]} />`};
  };
  const Estudio = (t, P, L) => {
    const l = Lucio(t, L, {ini: P.ini, x: 170, y: 290, w: 740, h: 1040, tag: 'ESTÚDIO', dir: html`<${Tag} t=${t} cor=${C.red}>REC</${Tag}>`, saiEm: P.fim - 0.12, lado: -1});
    const OB = [['mic', 'MICROFONE', 175, 480, 90, 0.1], ['fone', 'FONE', 1080, 560, -230, 0.25]];
    const Med = (x, fs) => { const v = 0.35 + 0.55 * Math.abs(Math.sin(t * 7 + fs) * Math.sin(t * 2.3 + fs * 2));
      return html`<${Ent} t=${t} ini=${P.ini + 0.3} style=${{left: x, top: 760, width: 70, height: 440}}><${Painel} t=${t} style=${{inset: 0}} raio=${20}>
        <div style=${{position: 'absolute', inset: 14, display: 'flex', flexDirection: 'column-reverse', gap: 4}}>${Array.from({length: 18}).map((_, k) => html`<div style=${{flex: 1, borderRadius: 3, background: k / 18 < v ? (k > 14 ? C.red : k > 10 ? C.laranja : '#ffd6d2') : 'rgba(255,255,255,.07)'}} />`)}</div></${Painel}></${Ent}>`; };
    return {back: html`${Orbita3D(t, P.ini, OB, 'back', P.fim)}${l.back}`, front: html`${l.front}${Orbita3D(t, P.ini, OB, 'front', P.fim)}${Med(66, 0)}${Med(944, 1.4)}
      <${Chip} t=${t} ini=${P.ev.estudio} x=${540} y=${1240} cheio size=${40}><div style=${{width: 22, height: 22, borderRadius: 11, background: '#fff', opacity: Math.floor(t * 3) % 2 ? 0.4 : 1}} />GRAVADO EM ESTÚDIO</${Chip}>`};
  };
  const Groove = (t, P, L) => {
    const ev = P.ev;
    const l = Lucio(t, L, {ini: P.ini, x: 60, y: 290, w: 420, h: 560, tag: 'PRÉVIA', ok: ev.pronto});
    const rows = ['Rock 01', 'Pop Groove 07', 'Funk 03', 'Balada 02', 'Samba Rock 05'], sel = 1, escolhido = t >= ev.groove;
    const pad = [[1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1]];
    const passo = t >= ev.levada ? Math.floor((t - ev.levada) / 0.125) % 16 : -1;
    const rowY = (k) => 290 + 92 + k * 88 + 34;
    return {back: l.back, front: html`${l.front}
      <${Ent} t=${t} ini=${ev.escolho - 0.1} style=${{left: 510, top: 290, width: 510, height: 560}}>
        <${Painel} t=${t} ini=${ev.escolho} ok=${ev.pronto} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>GROOVES</${Tag}>`} dir=${html`<${Tag} t=${t} cor=${C.cinza} ponto=${false}>124</${Tag}>`}>
          ${rows.map((r, k) => { const on = k === sel && escolhido, hover = k === sel && t >= ev.seleciono + 0.4, d = entra(t, ev.escolho + k * 0.06, Infinity, 16);
            return html`<div style=${{position: 'absolute', left: 18, right: 18, top: 78 + k * 88, height: 76, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px',
              background: on ? `linear-gradient(90deg, ${C.red2}, ${C.red})` : hover ? 'rgba(255,40,40,.18)' : 'rgba(255,255,255,.04)', boxShadow: on ? `0 0 26px ${C.brilho}` : 'none', fontFamily: MONT, fontWeight: 900, fontSize: 32, color: '#fff', opacity: d ? d.opacity : 0, transform: d ? d.transform : 'none'}}>
              <svg width="26" height="26" viewBox="0 0 26 26"><path d="M6 3 L23 13 L6 23 Z" fill=${on ? '#fff' : C.red} /></svg>${r}
              ${on && html`<div style=${{marginLeft: 'auto', display: 'flex', gap: 4, alignItems: 'flex-end', height: 30}}>${[0, 1, 2, 3].map((j) => html`<div style=${{width: 6, height: 8 + 20 * Math.abs(Math.sin(t * 8 + j)), background: '#fff', borderRadius: 2}} />`)}</div>`}</div>`; })}
        </${Painel}></${Ent}>
      <${Ent} t=${t} ini=${ev.seleciono} style=${{left: 60, top: 880, width: 960, height: 430}} dy=${80}>
        <${Painel} t=${t} ini=${ev.seleciono} ok=${ev.pronto} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>SEQUENCER · LEVADA</${Tag}>`}
          dir=${html`<div style=${{display: 'flex', gap: 10}}>${['VERSO', 'REFRÃO', 'VIRADA'].map((n, k) => html`<${Tag} t=${t} ponto=${false} cor=${k === Math.floor(Math.max(0, t - ev.levada) / 0.9) % 3 && t >= ev.levada ? '#fff' : C.cinza}>${n}</${Tag}>`)}</div>`}>
          ${['KICK', 'SNARE', 'HAT', 'TOM'].map((n, r) => html`<div style=${{position: 'absolute', left: 22, right: 22, top: 82 + r * 84, height: 72, display: 'flex', alignItems: 'center', gap: 7}}>
            <div style=${{width: 120, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.red}}>${n}</div>
            ${pad[r].map((v, c) => { const aceso = v === 1 && t >= ev.levada + (c + r * 4) * 0.025, toca = c === passo;
              return html`<div style=${{flex: 1, height: 62, borderRadius: 10, background: aceso ? (toca ? '#fff' : r === 2 ? C.laranja : C.red) : toca ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.06)', boxShadow: aceso && toca ? `0 0 24px ${C.red}` : 'none', transform: `scale(${aceso && toca ? 1.08 : 1})`}} />`; })}</div>`)}
        </${Painel}></${Ent}>
      ${Liga(t, {x1: 480, y1: 700, x2: 530, y2: rowY(sel), ini: ev.seleciono + 0.3})}
      ${Liga(t, {x1: 765, y1: 846, x2: 600, y2: 908, ini: ev.levada - 0.05, v: true})}
      <${CursorRota} t=${t} ate=${ev.baterista} rota=${[[ev.seleciono - 0.2, 980, 1250], [ev.seleciono + 0.4, 900, rowY(sel)], [ev.groove, 900, rowY(sel), true], [ev.pronto + 0.3, 940, 1260]]} />
      <${Chip} t=${t} ini=${ev.baterista} x=${540} y=${1095} cor=${C.verde} size=${52}><${Check} t=${t} on=${ev.baterista + 0.05} size=${56} />BATERISTA PRONTO</${Chip}>
      <${Brilhos} t=${t} x=${160} y=${980} w=${760} h=${240} n=${10} seed=${9} ini=${ev.baterista} />`};
  };
  const PianoRoll = (t, P) => {
    const ev = P.ev, X0 = 150, Y0 = 170, GW = 780, ROWS = 16, RH = 40, COLS = 16, CW = GW / COLS;
    const notas = [...[[13, 0, 3], [13, 4, 2], [11, 6, 2], [12, 8, 3], [13, 12, 4]].map(([r, c, l], k) => [r, c, l, C.laranja, ev.baixo + 0.08 + k * 0.08]),
      ...[[7, 0, 2], [6, 2, 1], [5, 3, 2], [7, 6, 2], [4, 8, 3], [6, 12, 2]].map(([r, c, l], k) => [r, c, l, C.red, ev.guitarra + 0.05 + k * 0.08]),
      ...[[2, 0, 4], [1, 0, 4], [0, 0, 4], [2, 8, 4], [1, 8, 4], [0, 8, 4]].map(([r, c, l], k) => [r, c, l, C.azul, ev.harmonia + 0.05 + k * 0.06])];
    const g = prog(t, ev.desenho + 0.1, 0.9, E.inOutQuad), ph = ((t - ev.baixo) * 0.32) % 1;
    const abas = [['BAIXO', C.laranja, ev.baixo], ['GUITARRA', C.red, ev.guitarra], ['HARMONIA', C.azul, ev.harmonia]];
    // inclinação 3D leve que muda a cada palavra
    const ry = Math.sin((t - P.ini) * 0.8) * 6, rx = 8 - 6 * prog(t, ev.desenho, 0.6);
    return {front: html`<${Ent} t=${t} ini=${ev.baixo - 0.15} style=${{left: 60, top: 290, width: 960, height: 900}} dy=${100}>
      <div style=${{position: 'absolute', inset: 0, perspective: '1600px'}}><div style=${{position: 'absolute', inset: 0, transform: `rotateX(${rx}deg) rotateY(${ry}deg)`}}>
      <${Painel} t=${t} ini=${ev.baixo} ativo=${t >= ev.piano} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>PIANO ROLL</${Tag}>`} dir=${html`<${Tag} t=${t} cor=${C.cinza} ponto=${false}>4/4 · 120</${Tag}>`}>
        <div style=${{position: 'absolute', left: 24, top: 76, display: 'flex', gap: 12}}>${abas.map(([n, cor, on]) => html`<div style=${{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 14, fontFamily: MONT, fontWeight: 900, fontSize: 28,
          color: t >= on ? '#fff' : C.cinza, background: t >= on ? `${cor}33` : 'rgba(255,255,255,.04)', border: `2px solid ${t >= on ? cor : 'rgba(255,255,255,.1)'}`, boxShadow: t >= on && t < on + 0.5 ? `0 0 24px ${cor}` : 'none', transform: `scale(${t >= on ? 1 + 0.08 * clamp(1 - (t - on) * 3) : 1})`}}>
          <div style=${{width: 16, height: 16, borderRadius: 8, background: cor}} />${n}</div>`)}</div>
        ${Array.from({length: ROWS}).map((_, r) => html`<div style=${{position: 'absolute', left: 24, top: Y0 + r * RH, width: X0 - 34, height: RH - 2, background: [1, 3, 6, 8, 10].includes((ROWS - r) % 12) ? '#1a0607' : '#efe9e7', borderRadius: 4}} />`)}
        <div style=${{position: 'absolute', left: X0, top: Y0, width: GW, height: ROWS * RH, borderRadius: 8, background: 'rgba(255,255,255,.025)', backgroundImage: 'linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)', backgroundSize: `${CW}px ${RH}px`}} />
        ${notas.map(([r, c, l, cor, on]) => { if (t < on) return null; const p = prog(t, on, 0.18), toc = ph * COLS >= c && ph * COLS < c + l;
          return html`<div style=${{position: 'absolute', left: X0 + c * CW + 2, top: Y0 + r * RH + 3, width: (l * CW - 4) * p, height: RH - 6, borderRadius: 6, background: cor, boxShadow: `0 0 ${toc ? 22 : 10}px ${cor}`, border: '1.5px solid rgba(255,255,255,.6)', filter: toc ? 'brightness(1.4)' : 'none'}} />`; })}
        ${g > 0 && html`<div style=${{position: 'absolute', left: X0 + 2 * CW + 2, top: Y0 + 9 * RH + 3, width: (9 * CW - 4) * g, height: RH - 6, borderRadius: 6, background: `linear-gradient(90deg, ${C.red2}, ${C.red})`, boxShadow: `0 0 24px ${C.red}`, border: '2px solid #fff'}} />`}
        ${g > 0 && g < 1 && html`<div style=${{position: 'absolute', left: X0 + 2 * CW + 9 * CW * g - 8, top: Y0 + 9 * RH - 46}}>${I('lapis', 58)}</div>`}
        <div style=${{position: 'absolute', left: X0 + ph * GW, top: Y0 - 10, height: ROWS * RH + 20, width: 3, background: '#fff', boxShadow: '0 0 10px #fff'}} />
      </${Painel}></div></div></${Ent}>`};
  };
  const Saber = (t, P, L) => {
    const ev = P.ev;
    const l = Lucio(t, L, {ini: P.ini, x: 150, y: 290, w: 780, h: 900, tag: 'TOMADA 02', saiEm: P.fim - 0.12});
    const linhas = [['SABER TOCAR', ev.tocar, ev.apenas, false, 'guitarra'], ['DESENHAR A NOTA', ev.desenhar, ev.nota + 0.1, true, 'lapis'], ['SABER O QUE QUER OUVIR', ev.dizer, ev.ouvir, true, 'fone']];
    return {back: l.back, front: html`${l.front}<${Ent} t=${t} ini=${ev.tocar - 0.1} style=${{left: 80, top: 1010, width: 920, height: 330}} dy=${60}>
      <${Painel} t=${t} ini=${ev.tocar} ok=${ev.ouvir + 0.1} style=${{inset: 0}}>
        ${linhas.map(([txt, on, marca, ok, ico], k) => { const d = entra(t, on, Infinity, 14); if (!d) return null; const risco = !ok ? clamp((t - marca) * 30 / 6) : 0;
          return html`<div style=${{position: 'absolute', left: 28, right: 28, top: 22 + k * 100, height: 90, display: 'flex', alignItems: 'center', gap: 20, ...d}}>
            <div style=${{width: 60, display: 'flex', justifyContent: 'center'}}>${I(ico, ico === 'lapis' ? 46 : 56)}</div>
            <div style=${{position: 'relative', flex: 1, fontFamily: MONT, fontWeight: 900, fontSize: 44, color: !ok && t >= marca ? C.cinza : '#fff'}}>${txt}
              ${risco > 0 && html`<div style=${{position: 'absolute', left: -6, top: '50%', height: 7, width: `${risco * 62}%`, background: C.red, borderRadius: 4, boxShadow: `0 0 12px ${C.red}`}} />`}</div>
            <${Check} t=${t} on=${marca} size=${58} ok=${ok} /></div>`; })}
      </${Painel}></${Ent}>`};
  };
  const Kontakt = (t, P) => {
    const ev = P.ev, vai = prog(t, ev.kontakt - 0.05, 0.4, E.inCubic);
    const tiles = [['teclado', 'TECLADOS', ev.teclados], ['violino', 'CORDAS', ev.cordas], ['trompete', 'METAIS', ev.metais]];
    const libs = ['Piano de Cauda', 'Orquestra', 'Cordas', 'Metais', 'Synths', 'Coral'], libCor = [C.red, C.laranja, C.rosa, C.amarelo, C.azul, '#c9ced8'];
    const piano = t >= ev.piano, orq = t >= ev.orquestras;
    return {front: html`
      ${vai < 1 && tiles.map(([ic, nome, on], k) => { if (t < on) return null; const s = sp(t, on, 11);
        return html`<div style=${{position: 'absolute', left: lerp(70 + k * 320, 390, vai), top: lerp(520, 600, vai) + Math.sin(t * 2.4 + k) * 10, width: 300, height: 360, transform: `scale(${s * (1 - 0.7 * vai)}) rotateY(${(1 - s) * 60}deg)`, opacity: 1 - vai}}>
          <${Halo} t=${t} x=${150} y=${150} r=${170} />
          <${Painel} t=${t} ini=${on} ativo=${t < on + 0.5} raio=${34} style=${{inset: 0}}><div style=${{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24}}>
            <div style=${{filter: `drop-shadow(0 0 ${10 + 8 * Math.sin(t * 6 + k)}px rgba(255,40,40,.9))`}}>${I(ic, 150)}</div><div style=${{fontFamily: MONT, fontWeight: 900, fontSize: 36, color: '#fff'}}>${nome}</div></div></${Painel}></div>`; })}
      <${Ent} t=${t} ini=${ev.kontakt} style=${{left: 60, top: 290, width: 960, height: 940}} dy=${100}>
        <${Painel} t=${t} ini=${ev.kontakt} ativo style=${{inset: 0}} tag=${html`<div style=${{display: 'flex', alignItems: 'center', gap: 14}}><div style=${{width: 18, height: 18, borderRadius: 9, background: C.red, boxShadow: `0 0 12px ${C.red}`}} />${TextoG({txt: 'KONTAKT', size: 46})}</div>`}
          dir=${html`<${Tag} t=${t} cor=${C.verde}>${t >= ev.tudo ? 'BIBLIOTECA PRA TUDO' : 'BIBLIOTECAS'}</${Tag}>`}>
          <div style=${{position: 'absolute', left: 24, right: 24, top: 90, height: 64, borderRadius: 14, background: 'rgba(0,0,0,.45)', border: '1.5px solid rgba(255,255,255,.12)', display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: MONO, fontSize: 26, color: C.cinza}}>⌕ ${'Buscar instrumento'.slice(0, Math.floor(clamp((t - ev.kontakt - 0.3) / 0.8) * 18))}</div>
          ${libs.map((n, k) => { const d = entra(t, ev.kontakt + 0.3 + k * 0.09, Infinity, 30); if (!d) return null; const c = k % 2, r = Math.floor(k / 2), br = (k === 0 && piano && !orq) || (k === 1 && orq);
            return html`<div style=${{position: 'absolute', left: 24 + c * 462, top: 180 + r * 250, width: 440, height: 228, borderRadius: 22, overflow: 'hidden', ...d, border: `2px solid ${br ? '#fff' : 'rgba(255,255,255,.12)'}`, boxShadow: br ? `0 0 30px ${libCor[k]}` : 'none', background: `linear-gradient(135deg, ${libCor[k]}55, rgba(10,3,3,.9) 70%)`}}>
              <div style=${{position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(circle, ${libCor[k]}aa, transparent 70%)`, transform: `scale(${1 + 0.15 * Math.sin(t * 3 + k)})`}} />
              <div style=${{position: 'absolute', left: 22, bottom: 20, fontFamily: MONT, fontWeight: 900, fontSize: 36, color: '#fff'}}>${n}</div>
              <div style=${{position: 'absolute', left: 22, top: 18}}><${Tag} t=${t} ponto=${false} cor="#fff" size=${20}>KONTAKT</${Tag}></div></div>`; })}
        </${Painel}></${Ent}>
      ${Card3D(t, {src: 'piano.png', ar: 1028 / 720, nome: 'PIANO DE CAUDA', on: ev.piano, lado: -1, x: 540 + 200 * (orq ? prog(t, ev.orquestras, 0.35) : 0) * -1, y: 640 - 60 * (orq ? prog(t, ev.orquestras, 0.35) : 0), w: 860, sc: 1 - 0.3 * (orq ? prog(t, ev.orquestras, 0.35) : 0), rot: -8, atras: orq ? prog(t, ev.orquestras, 0.35) : 0, z: 5})}
      ${Card3D(t, {src: 'orquestras.png', ar: 942 / 735, nome: 'ORQUESTRAS', on: ev.orquestras, lado: 1, x: 540, y: 640, w: 860, z: 6})}
      <${CursorRota} t=${t} rota=${[[ev.kontakt + 1, 960, 1300], [ev.piano - 0.1, 300, 570, true], [ev.orquestras - 0.1, 760, 570, true], [ev.orquestras + 0.8, 940, 1250]]} />`};
  };
  const Segredo = (t, P, L) => {
    const ev = P.ev, hum = prog(t, ev.humanizacao, 0.6);
    const l = Lucio(t, L, {ini: P.ini, x: 150, y: 290, w: 780, h: 920, tag: 'O SEGREDO', saiEm: P.fim - 0.12, ok: ev.humanizacao + 0.2});
    return {back: l.back, front: html`${l.front}<${Ent} t=${t} ini=${ev.robotico - 0.15} style=${{left: 80, top: 1040, width: 920, height: 270}} dy=${60}>
      <${Painel} t=${t} ok=${ev.humanizacao + 0.2} style=${{inset: 0}} tag=${html`<${Tag} t=${t} cor=${hum > 0.5 ? C.verde : C.lilas}>${hum > 0.5 ? 'MIDI · HUMANIZADO' : 'MIDI · QUANTIZADO 100%'}</${Tag}>`}>
        <div style=${{position: 'absolute', left: 24, right: 24, top: 70, bottom: 22, display: 'flex', alignItems: 'flex-end', gap: 9}}>
          ${Array.from({length: 24}).map((_, k) => { const v = 0.72 + hum * 0.26 * (rnd(k + 4) * 2 - 1) * (k % 4 === 0 ? 1.2 : 1);
            return html`<div style=${{flex: 1, height: `${v * 100}%`, borderRadius: 6, background: hum > 0.5 ? `linear-gradient(0deg, #1d8f50, ${C.verde})` : `linear-gradient(0deg, ${C.red2}, ${C.red})`, transform: `translateX(${hum * (rnd(k + 9) - 0.5) * 8}px)`}} />`; })}</div>
      </${Painel}></${Ent}>`};
  };
  const Humanizar = (t, P) => {
    const ev = P.ev, X0 = 30, Y0 = 90, GW = 900, ROWS = 8, RH = 40, N = 12;
    const iI = prog(t, ev.intensidade, 0.5), iV = prog(t, ev.variacao, 0.5), iL = prog(t, ev.ligaduras, 0.6), iD = prog(t, ev.destacados, 0.4);
    const play = t >= ev.assim ? ((t - ev.assim) * 0.33) % 1 : -1, vivo = t >= ev.vivo;
    const notas = Array.from({length: N}).map((_, k) => ({r: [5, 4, 3, 4, 2, 3, 1, 2, 3, 4, 5, 3][k], x: X0 + k * (GW / N) + (rnd(k + 2) - 0.5) * 22 * iV, l: (GW / N) * (0.92 - 0.5 * iD * (k % 3 === 2 ? 1 : 0.2)), vel: 0.7 + (rnd(k + 7) - 0.4) * 0.6 * iI}));
    const knobs = [['INTENSIDADE', ev.intensidade, 0.72], ['VARIAÇÃO', ev.variacao, 0.45], ['LIGADURAS', ev.ligaduras, 0.6], ['STACCATO', ev.destacados, 0.38]];
    const cor = vivo ? C.verde : C.red;
    return {front: html`
      <${Ent} t=${t} ini=${ev.intensidade - 0.4} style=${{left: 60, top: 290, width: 960, height: 620}} dy=${100}>
        <${Painel} t=${t} ini=${ev.intensidade - 0.4} ok=${ev.vivo} style=${{inset: 0}} tag=${html`<${Tag} t=${t} cor=${vivo ? C.verde : C.lilas}>${t >= ev.pessoa ? 'TOCANDO AO VIVO' : 'EDITOR MIDI'}</${Tag}>`} dir=${vivo ? html`<${Tag} t=${t} cor=${C.verde}>AO VIVO</${Tag}>` : html`<${Tag} t=${t} cor=${C.cinza} ponto=${false}>PIANO</${Tag}>`}>
          <div style=${{position: 'absolute', left: X0, top: Y0, width: GW, height: ROWS * RH, borderRadius: 8, background: 'rgba(255,255,255,.025)', backgroundImage: 'linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)', backgroundSize: `${GW / N}px ${RH}px`}} />
          ${iL > 0 && html`<svg width=${GW + 60} height=${ROWS * RH + 40} style=${{position: 'absolute', left: 0, top: Y0 - 30, overflow: 'visible'}}>${notas.slice(0, -1).map((n, k) => k % 2 === 0 && html`<path d=${`M${n.x + 20} ${n.r * RH + 26} Q${(n.x + notas[k + 1].x) / 2 + 30} ${Math.min(n.r, notas[k + 1].r) * RH - 4} ${notas[k + 1].x + 40} ${notas[k + 1].r * RH + 26}`} fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="300" stroke-dashoffset=${300 * (1 - iL)} />`)}</svg>`}
          ${notas.map((n) => { const toc = play >= 0 && Math.abs(play * GW - (n.x - X0) - n.l / 2) < n.l / 2;
            return html`<div style=${{position: 'absolute', left: n.x + 2, top: Y0 + n.r * RH + 4, width: n.l - 6, height: RH - 8, borderRadius: 6, background: vivo ? C.verde : `linear-gradient(90deg, ${C.red2}, ${C.red})`, opacity: 0.55 + 0.45 * n.vel, boxShadow: `0 0 ${toc ? 26 : 10}px ${cor}`, border: '1.5px solid rgba(255,255,255,.55)', filter: toc ? 'brightness(1.5)' : 'none'}} />`; })}
          <div style=${{position: 'absolute', left: X0, top: Y0 + ROWS * RH + 30, width: GW, height: 150, borderTop: '1.5px solid rgba(255,255,255,.12)'}}>
            <div style=${{position: 'absolute', left: 0, top: 8, fontFamily: MONO, fontWeight: 700, fontSize: 20, color: C.cinza, letterSpacing: 2}}>VELOCITY</div>
            ${notas.map((n) => html`<div style=${{position: 'absolute', left: n.x + n.l / 2 - 8, bottom: 6, width: 16, height: 110 * n.vel, borderRadius: 4, background: vivo ? C.verde : C.laranja, boxShadow: `0 0 8px ${cor}`}} />`)}</div>
          ${play >= 0 && html`<div style=${{position: 'absolute', left: X0 + play * GW, top: Y0 - 10, height: ROWS * RH + 190, width: 3, background: '#fff', boxShadow: '0 0 10px #fff'}} />`}
        </${Painel}></${Ent}>
      ${knobs.map(([, on], k) => Liga(t, {x1: 190 + k * 228, y1: 1004, x2: 160 + k * 250, y2: 896, ini: on + 0.05, v: true, dur: 0.25}))}
      <${Ent} t=${t} ini=${ev.intensidade - 0.2} style=${{left: 60, top: 940, width: 960, height: 330}} dy=${80}>
        <${Painel} t=${t} ok=${ev.vivo} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>HUMANIZAR</${Tag}>`}>
          ${knobs.map(([n, on, alvo], k) => { const p = E.outBack(clamp((t - on) / 0.45)), a = -130 + 260 * alvo * p, r = 52, ac = (d) => [Math.cos((d - 90) * Math.PI / 180) * r, Math.sin((d - 90) * Math.PI / 180) * r], [x0, y0] = ac(-130), [x1, y1] = ac(a);
            return html`<div style=${{position: 'absolute', left: 24 + k * 228, top: 70, width: 212, height: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: t >= on ? 1 : 0.35}}>
              <svg width="140" height="140" viewBox="-70 -70 140 140"><circle r="52" fill="#170507" stroke="rgba(255,255,255,.15)" stroke-width="9" />
                ${p > 0.01 && html`<path d=${`M${x0} ${y0} A${r} ${r} 0 ${a + 130 > 180 ? 1 : 0} 1 ${x1} ${y1}`} stroke=${C.red} stroke-width="9" fill="none" stroke-linecap="round" />`}
                <line x1="0" y1="0" x2="0" y2="-36" stroke="#fff" stroke-width="7" stroke-linecap="round" transform=${`rotate(${a})`} /></svg>
              <div style=${{fontFamily: MONO, fontWeight: 700, fontSize: 34, color: '#fff'}}>${Math.round(alvo * 100 * clamp((t - on) / 0.45))}%</div>
              <div style=${{fontFamily: MONT, fontWeight: 900, fontSize: 24, color: t >= on ? C.lilas : C.cinza}}>${n}</div></div>`; })}
        </${Painel}></${Ent}>`};
  };
  const Escuta = (t, P, L) => {
    const l = Lucio(t, L, {ini: P.ini, x: 150, y: 290, w: 780, h: 1050, tag: 'ESCUTA', zoom: 1 + 0.1 * prog(t, P.ini, 0.25), saiEm: P.fim - 0.1});
    return {back: l.back, front: html`${l.front}${[0, 1, 2].map((k) => { const q = (t * 1.4 + k / 3) % 1; return html`<div style=${{position: 'absolute', left: 540 - 60 - 260 * q, top: 1240 - 60 - 260 * q, width: 120 + 520 * q, height: 120 + 520 * q, borderRadius: '50%', border: `4px solid rgba(255,40,50,${0.7 * (1 - q)})`}} />`; })}
      <${Ent} t=${t} ini=${P.ini + 0.1} style=${{left: 470, top: 1170, width: 140}}><div style=${{filter: 'drop-shadow(0 0 16px rgba(255,40,40,1))'}}>${I('fone', 140)}</div></${Ent}>`};
  };
  // Notebook 3D: o vídeo fica no HTML (#nb-video dentro da tampa); aqui só o que está em volta. A geometria 3D é aplicada por K.notebook3D.
  const Notebook = (t, P) => {
    const ev = P.ev, toca = t < ev.tudo - 0.1;
    return {front: html`
      <${Cantos} t=${t} x=${60} y=${300} w=${960} h=${760} ini=${ev.tudo} />
      <${Ent} t=${t} ini=${P.ini + 0.3} style=${{left: 90, top: 1130, width: 900, height: 190}} dy=${60}>
        <${Painel} t=${t} style=${{inset: 0}} tag=${html`<${Tag} t=${t}>MASTER</${Tag}>`} dir=${html`<${Tag} t=${t} cor=${toca ? C.verde : C.cinza}>${toca ? 'TOCANDO' : 'PRONTO'}</${Tag}>`}>
          <div style=${{position: 'absolute', left: 24, right: 24, top: 66, bottom: 18, display: 'flex', alignItems: 'flex-end', gap: 6}}>
            ${Array.from({length: 32}).map((_, k) => { const v = toca ? 0.2 + 0.78 * Math.abs(Math.sin(t * (5 + rnd(k) * 4) + k) * Math.cos(t * 2.1 + k * 1.3)) : 0.08;
              return html`<div style=${{flex: 1, height: `${v * 100}%`, borderRadius: 4, background: `linear-gradient(0deg, ${C.red2}, ${C.red} 60%, #fff)`, boxShadow: `0 0 8px ${C.brilho}`}} />`; })}</div></${Painel}></${Ent}>
      ${toca && Array.from({length: 10}).map((_, k) => { const q = ((t - P.ini) * 0.5 + rnd(k)) % 1; return html`<div style=${{position: 'absolute', left: 150 + rnd(k + 3) * 780, top: 950 - q * 650, fontSize: 54, color: k % 2 ? C.red : '#fff', opacity: Math.sin(q * Math.PI), fontFamily: MONT, fontWeight: 900, transform: `rotate(${(rnd(k + 5) - 0.5) * 40}deg)`, textShadow: `0 0 12px ${C.red}`}}>${k % 3 ? '♪' : '♫'}</div>`; })}
      <${Chip} t=${t} ini=${ev.notebook} x=${540} y=${1040} cheio size=${60} rot=${-3}>SÓ UM NOTEBOOK</${Chip}>
      <${Brilhos} t=${t} x=${120} y=${360} w=${840} h=${640} n=${14} seed=${5} ini=${ev.notebook} />`};
  };
  const Verdade = (t, P, L) => {
    const ev = P.ev, l = Lucio(t, L, {ini: P.ini, x: 150, y: 290, w: 780, h: 1050, tag: 'TOMADA 03', lado: -1});
    return {back: html`${Orbita3D(t, P.ini + 0.3, INSTR, 'back', P.fim)}${l.back}`, front: html`${l.front}${Orbita3D(t, P.ini + 0.3, INSTR, 'front', P.fim)}
      <${Chip} t=${t} ini=${P.ini + 0.1} x=${640} y=${300} size=${34} cor="#fff">${I('guitarra', 44)}INSTRUMENTO FÍSICO</${Chip}>
      <${Chip} t=${t} ini=${ev.ajuda} x=${300} y=${1230} size=${36} cor=${C.verde} rot=${-4}><${Check} t=${t} on=${ev.ajuda + 0.05} size=${40} />AJUDA</${Chip}>
      <${Chip} t=${t} ini=${ev.impede} x=${770} y=${1240} size=${36} cor=${C.red} rot=${4}><${Check} t=${t} on=${ev.impede + 0.05} size=${40} ok=${false} />NÃO TE IMPEDE</${Chip}>`};
  };
  // fim: carrossel 3D de ferramentas girando atrás do Lúcio + FERRAMENTAS CORRETAS
  const Fim = (t, P, L) => {
    const ev = P.ev;
    const l = Lucio(t, L, {ini: P.ini, x: 360, y: 400, w: 360, h: 620, tag: 'VOCÊ', cantos: false});
    const cartas = [['pianoroll.png', 'PIANO ROLL'], ['ratoje.png', 'BATERIA'], ['piano.png', 'KONTAKT'], ['intensidade.png', 'HUMANIZAR'], ['vst_chip.png', 'VST'], ['leo.png', 'BIBLIOTECA']];
    const abre = sp(t, ev.impede, 14), giro = (t - ev.impede) * 32;
    const ring = cartas.map(([src, n], k) => {
      const a = (k / cartas.length) * 360 + giro, rad = a * Math.PI / 180;
      const z = Math.cos(rad), x = Math.sin(rad) * 420 * abre;
      if (t < ev.impede + k * 0.05) return null;
      return html`<div style=${{position: 'absolute', left: 540 - 140 + x, top: 470 - z * 30, width: 280, height: 440, zIndex: Math.round(z * 10) + 10, transform: `rotateY(${a}deg) scale(${0.75 + 0.25 * (z + 1) / 2})`, opacity: (0.45 + 0.55 * (z + 1) / 2) * clamp((t - ev.impede - k * 0.05) * 6), filter: `brightness(${0.5 + 0.5 * (z + 1) / 2})`}}>
        <${Painel} t=${t} ativo=${t >= ev.saber} style=${{inset: 0}} tag=${html`<${Tag} t=${t} size=${20}>${n}</${Tag}>`}>
          <div style=${{position: 'absolute', left: 12, right: 12, top: 58, bottom: 12, borderRadius: 14, overflow: 'hidden', background: '#000'}}><${Img} src=${src} style=${{width: '100%', height: '100%', objectFit: src === 'vst_chip.png' ? 'contain' : 'cover'}} /></div></${Painel}></div>`;
    });
    const W = 'FERRAMENTAS', n = Math.min(W.length, Math.floor((t - ev.ferramentas) * 30 / 9 * W.length) + 1), s = sp(t, ev.ferramentas, 12), p2 = clamp((t - ev.corretas) * 30 / 6), fl = clamp((t - ev.ferramentas) / 0.35);
    const sz = Math.min(120, 720 / (largura(W, 100) / 100));
    return {back: html`<div style=${{position: 'absolute', inset: 0, perspective: '1400px'}}>${ring}</div>${l.back}`, front: html`${l.front}
      <${Brilhos} t=${t} x=${100} y=${330} w=${880} h=${700} n=${14} seed=${11} ini=${ev.ferramentas} />
      ${t >= ev.ferramentas && html`<div style=${{position: 'absolute', left: 0, width: 1080, top: 1090, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 30}}>
        <div style=${{position: 'absolute', left: 540 - 520 * fl, width: 1040 * fl, top: 92, height: 5, background: 'linear-gradient(90deg, transparent, #fff, transparent)', boxShadow: '0 0 20px rgba(255,60,60,.9)'}} />
        <div style=${{transform: `scale(${1.3 - 0.3 * s})`, filter: 'drop-shadow(0 0 30px rgba(255,20,35,.85))'}}>${TextoG({txt: W, size: sz, grad: 'fogo', visiveis: n})}</div>
        <div style=${{opacity: p2, transform: `translateY(${(1 - p2) * 20}px)`, filter: p2 < 1 ? `blur(${10 * (1 - p2)}px)` : 'drop-shadow(0 6px 14px rgba(0,0,0,.8))', marginTop: -10}}>${TextoG({txt: 'CORRETAS', size: 80, grad: 'cromo', ls: 14})}</div></div>`}`};
  };

  // ============ CTA: só texto, a voz vem do áudio do WhatsApp. Um bloco novo a cada 1,5–2,5 s ============
  const tam = (txt, max, w) => Math.min(max, w / (largura(txt, 100) / 100));
  const PCTA = R.planos.find((p) => p.cena === 'cta');
  if (PCTA) { const e = PCTA.ev; [e.producao, e.zero, e.aula, e.gratuita, e.saber, e.produzir, e.saiba].forEach((x) => window.K.SOCOS.push(x)); }
  const Cta = (t, P) => {
    const ev = P.ev, f = Math.round(t * 30);
    const W = (ini, fim, kids, dy = 50) => html`<${Ent} t=${t} ini=${ini} fim=${fim} dy=${dy} style=${{left: 0, top: 0, width: 1080, height: 1920}}>${kids}</${Ent}>`;
    const abs = (top, kids, extra = {}) => html`<div style=${{position: 'absolute', left: 0, width: 1080, top, display: 'flex', flexDirection: 'column', alignItems: 'center', ...extra}}>${kids}</div>`;
    const Eq = (ini, y, hh) => t < ini ? null : html`<div style=${{position: 'absolute', left: 170, width: 740, top: y, height: hh, display: 'flex', alignItems: 'flex-end', gap: 8, opacity: clamp((t - ini) * 4) * 0.85}}>
      ${Array.from({length: 24}).map((_, k) => { const v = 0.15 + 0.85 * Math.abs(Math.sin(t * (4 + rnd(k) * 5) + k * 0.9) * Math.cos(t * 1.7 + k * 0.4));
        return html`<div style=${{flex: 1, height: `${Math.max(2, v * 100 * Math.min(1.1, sp(t, ini + k * 0.015, 12)))}%`, borderRadius: 6, background: `linear-gradient(0deg, ${C.red2}, ${C.red} 60%, #fff)`, boxShadow: `0 0 10px ${C.brilho}`}} />`; })}</div>`;
    // cortes entre blocos: faixa de luz vermelha atravessando
    const cortes = [ev.do, ev.eu, ev.onde, ev.voce3, ev.clique];
    const corte = Math.max(0, ...cortes.map((a) => { const d = t - a + 0.06; return d >= 0 && d < 0.22 ? 1 - d / 0.22 : 0; }));
    // A — SE VOCÊ QUER APRENDER / PRODUÇÃO MUSICAL
    const A = W(P.ini, ev.do - 0.06, html`
      ${abs(470, Linha(t, ['SE', 'VOCÊ', 'QUER', 'APRENDER'], [ev.se, ev.voce, ev.quer, ev.aprender], 50, true))}
      ${abs(560, html`${t >= ev.producao ? Grande(t, f, 'PRODUÇÃO', tam('PRODUÇÃO', 118, 740), ['fogo', 'flare'], ev.producao) : html`<div style=${{height: 140}} />`}
        ${t >= ev.musical && Grande(t, f, 'MUSICAL', tam('MUSICAL', 118, 600), ['cromo', 'glitch'], ev.musical)}`)}
      ${Eq(ev.producao, 900, 300)}`);
    // B — DO ABSOLUTO ZERO ATÉ O MAIS AVANÇADO: contador + barra de nível
    const pB = prog(t, ev.zero, ev.avancado + 0.35 - ev.zero, E.inOutCubic), nB = Math.round(pB * 100);
    const nivel = pB < 0.34 ? 'INICIANTE' : pB < 0.75 ? 'INTERMEDIÁRIO' : 'AVANÇADO';
    const B = W(ev.do, ev.eu - 0.06, html`
      ${abs(400, Linha(t, ['DO', 'ABSOLUTO', 'ZERO'], [ev.do, ev.absoluto, ev.zero], 50, true))}
      ${abs(500, html`<div style=${{transform: `scale(${1 + 0.06 * Math.exp(-((t - ev.zero) % 0.25) * 12) * (pB < 1 ? 1 : 0)})`, filter: 'drop-shadow(0 0 34px rgba(255,20,35,.85))'}}>${TextoG({txt: nB + '%', size: 210, grad: pB >= 1 ? 'verde' : 'fogo'})}</div>`)}
      <div style=${{position: 'absolute', left: 160, width: 760, top: 830, height: 46, borderRadius: 99, background: 'rgba(30,6,8,.9)', border: `2px solid ${C.borda}`, overflow: 'hidden'}}>
        <div style=${{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pB * 100}%`, borderRadius: 99, background: pB >= 1 ? `linear-gradient(90deg, #1a8a4a, ${C.verde})` : `linear-gradient(90deg, ${C.red2}, ${C.red} 70%, #fff)`, boxShadow: `0 0 24px ${pB >= 1 ? C.verde : C.red}`}} />
        ${Array.from({length: 9}).map((_, k) => html`<div style=${{position: 'absolute', left: `${(k + 1) * 10}%`, top: 10, bottom: 10, width: 2, background: 'rgba(255,255,255,.18)'}} />`)}</div>
      <div style=${{position: 'absolute', left: 160, width: 760, top: 896, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: C.lilas}}><span>ZERO</span><span style=${{color: pB >= 1 ? C.verde : C.cinza}}>AVANÇADO</span></div>
      <${Chip} t=${t} ini=${ev.zero + 0.1} x=${540} y=${1040} size=${40} cor=${pB >= 1 ? C.verde : C.red}>NÍVEL: ${nivel}</${Chip}>
      ${abs(1150, Linha(t, ['ATÉ', 'O', 'MAIS', 'AVANÇADO'], [ev.ate, ev.o, ev.mais, ev.avancado], 50, true))}`);
    // C — EU PREPAREI UMA AULA TOTALMENTE GRATUITA: ingresso 3D + carimbo
    const cG = Math.min(1.05, sp(t, ev.aula - 0.1, 12, 170)), stG = sp(t, ev.gratuita, 10, 260);
    const C3 = W(ev.eu, ev.onde - 0.06, html`
      ${abs(380, Linha(t, ['EU', 'PREPAREI', 'UMA'], [ev.eu, ev.preparei, ev.uma], 50, true))}
      <div style=${{position: 'absolute', left: 150, top: 500, width: 780, height: 500, perspective: '1400px'}}>
        <div style=${{position: 'absolute', inset: 0, transform: `rotateY(${lerp(-90, 0, cG) + Math.sin(t * 1.6) * 7}deg) rotateX(${Math.cos(t * 1.2) * 5}deg)`, opacity: clamp((t - ev.aula + 0.1) * 8)}}>
          <${Painel} t=${t} ini=${ev.aula} ativo style=${{inset: 0}} tag=${html`<${Tag} t=${t}>AULA ONLINE</${Tag}>`} dir=${html`<${Tag} t=${t} cor=${C.verde}>LIBERADA</${Tag}>`}>
            ${abs(96, html`${TextoG({txt: 'AULA', size: 170, grad: 'fogo'})}
              <div style=${{height: 70}}>${t >= ev.totalmente && Linha(t, ['TOTALMENTE'], [ev.totalmente], 54, true)}</div>`, {width: '100%'})}
            <div style=${{position: 'absolute', left: 0, right: 0, bottom: 30, display: 'flex', justifyContent: 'center', gap: 46, opacity: 0.8}}>${['mic', 'fone', 'teclado'].map((n, k) => html`<div style=${{transform: `translateY(${Math.sin(t * 4 + k) * 6}px)`}}>${I(n, 70)}</div>`)}</div>
          </${Painel}></div></div>
      ${t >= ev.gratuita && html`<div style=${{position: 'absolute', left: 540, top: 1110, transform: `translate(-50%,-50%) rotate(-7deg) scale(${2.2 - 1.2 * stG})`, opacity: clamp((t - ev.gratuita) * 12)}}>
        <div style=${{padding: '14px 40px', borderRadius: 22, border: `7px solid ${C.verde}`, background: 'rgba(6,30,16,.85)', boxShadow: `0 0 50px rgba(46,224,122,.6)`}}>${TextoG({txt: 'GRATUITA', size: tam('GRATUITA', 104, 600), grad: 'verde'})}</div></div>`}
      <${Brilhos} t=${t} x=${120} y=${460} w=${840} h=${760} n=${12} seed=${21} ini=${ev.gratuita} />`);
    // D — MESMO SEM SABER TOCAR NENHUM INSTRUMENTO
    const icos = ['teclado', 'guitarra', 'bateria', 'violino'];
    const D = W(ev.onde, ev.voce3 - 0.06, html`
      ${abs(360, Linha(t, ['ONDE', 'VOCÊ', 'VAI', 'ENTENDER', 'COMO'], [ev.onde, ev.voce2, ev.vai, ev.entender, ev.como], 42, false))}
      ${abs(470, html`${Linha(t, ['MESMO', 'SEM'], [ev.mesmo, ev.sem], 56, true)}
        ${t >= ev.saber ? Grande(t, f, 'SABER TOCAR', tam('SABER TOCAR', 112, 700), ['branco', 'risco'], ev.saber) : html`<div style=${{height: 130}} />`}`)}
      <div style=${{position: 'absolute', left: 120, width: 840, top: 820, display: 'flex', justifyContent: 'space-between'}}>
        ${icos.map((n, k) => { const a = ev.mesmo + k * 0.12, s = sp(t, a, 11), x = t >= ev.nenhum + k * 0.1, tr = x ? (rnd(f + k) - 0.5) * 8 * Math.exp(-(t - ev.nenhum - k * 0.1) * 6) : 0;
          return html`<div style=${{position: 'relative', width: 180, height: 180, borderRadius: 40, background: 'rgba(22,6,7,.86)', border: `2.5px solid ${x ? C.red : C.borda}`, boxShadow: x ? `0 0 30px ${C.brilho}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `translate(${tr}px, ${Math.sin(t * 3 + k) * 8}px) scale(${s})`, opacity: x ? 0.75 : 1}}>${I(n, 110)}
            <div style=${{position: 'absolute', right: -14, top: -14}}>${x && html`<${Check} t=${t} on=${ev.nenhum + k * 0.1} size=${56} ok=${false} />`}</div></div>`; })}</div>
      ${abs(1090, Linha(t, ['NENHUM', 'INSTRUMENTO'], [ev.nenhum, ev.instrumento], 58, true))}`);
    // E — VOCÊ TAMBÉM PODE PRODUZIR
    const dE = t - ev.produzir, onda = dE >= 0 && dE < 0.6 ? dE / 0.6 : -1;
    const E5 = W(ev.voce3, ev.clique - 0.06, html`
      <${Halo} t=${t} x=${540} y=${980} r=${360} />
      <div style=${{position: 'absolute', left: 540 - 210, top: 980 - 210, transform: `rotate(${(t - ev.voce3) * 40}deg) scale(${sp(t, ev.voce3, 12)})`}}><${Img} src="vst_chip.png" style=${{width: 420, height: 420, objectFit: 'contain', filter: 'drop-shadow(0 0 40px rgba(255,30,40,.7))'}} /></div>
      ${onda >= 0 && html`<div style=${{position: 'absolute', left: 540 - 700 * onda, top: 680 - 700 * onda, width: 1400 * onda, height: 1400 * onda, borderRadius: '50%', border: `${4 + 10 * (1 - onda)}px solid rgba(255,60,60,${1 - onda})`}} />`}
      ${abs(470, Linha(t, ['VOCÊ', 'TAMBÉM', 'PODE'], [ev.voce3, ev.tambem, ev.pode], 60, true))}
      ${abs(560, t >= ev.produzir && Grande(t, f, 'PRODUZIR', tam('PRODUZIR', 130, 760), ['fogo', 'flare'], ev.produzir))}`);
    // F — CLIQUE EM SAIBA MAIS / E EU TE VEJO DO OUTRO LADO
    const clk = ev.saiba, apertou = t >= clk && t < clk + 0.14, bS = sp(t, ev.clique, 11, 220);
    const rip = t >= clk && t < clk + 0.6 ? (t - clk) / 0.6 : -1;
    const fimF = clamp((t - (P.fim - 0.3)) / 0.3);
    const F = W(ev.clique, Infinity, html`
      ${abs(520, Linha(t, ['CLIQUE', 'EM'], [ev.clique, ev.em], 64, true))}
      <div style=${{position: 'absolute', left: 540, top: 760, transform: `translate(-50%,-50%) scale(${(apertou ? 0.93 : 1) * (0.5 + 0.5 * bS) * (1 + 0.03 * Math.sin(t * 8))})`}}>
        ${rip >= 0 && html`<div style=${{position: 'absolute', left: -60 * rip, right: -60 * rip, top: -60 * rip, bottom: -60 * rip, borderRadius: 999, border: `5px solid rgba(255,255,255,${1 - rip})`}} />`}
        <div style=${{display: 'flex', alignItems: 'center', gap: 26, padding: '34px 70px', borderRadius: 999, background: `linear-gradient(90deg, ${C.red2}, ${C.red} 60%, ${C.laranja})`, border: '4px solid #fff', boxShadow: `0 0 ${50 + 25 * Math.sin(t * 6)}px rgba(255,30,45,.9), 0 20px 50px rgba(0,0,0,.6)`,
          fontFamily: MONT, fontWeight: 900, fontSize: 88, color: '#fff', letterSpacing: -1, whiteSpace: 'nowrap'}}>SAIBA MAIS
          <svg width="70" height="70" viewBox="0 0 24 24" style=${{transform: `translateX(${Math.sin(t * 8) * 6}px)`}}><path d="M4 12 H19 M13 6 L19 12 L13 18" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" /></svg></div></div>
      <${CursorRota} t=${t} rota=${[[ev.clique + 0.1, 960, 1180], [clk - 0.05, 850, 790, false], [clk, 850, 790, true], [P.fim, 850, 790]]} />
      ${[0, 1, 2].map((k) => { const b = (t * 2.4 + k * 0.33) % 1; return html`<svg width="80" height="50" viewBox="0 0 40 24" style=${{position: 'absolute', left: 500, top: 930 + k * 50 + b * 16, opacity: (t >= ev.mais2 ? 1 : 0) * (0.3 + 0.7 * Math.sin(b * Math.PI))}}><path d="M6 6 L20 18 L34 6" fill="none" stroke=${C.red} stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>`; })}
      ${abs(1150, html`${Linha(t, ['E', 'EU', 'TE', 'VEJO', 'DO'], [ev.e, ev.eu2, ev.te, ev.vejo, ev.do2], 46, true)}
        ${t >= ev.outro && Grande(t, f, 'OUTRO LADO', tam('OUTRO LADO', 100, 640), ['fogo', 'onda'], ev.outro)}`)}
      ${fimF > 0 && html`<div style=${{position: 'absolute', inset: -200, background: '#000', opacity: fimF}} />`}`, 40);
    return {front: html`${A}${B}${C3}${D}${E5}${F}
      ${corte > 0 && html`<div style=${{position: 'absolute', left: 0, right: 0, top: 960 - 500 * corte, height: 1000 * corte, background: `linear-gradient(180deg, transparent, rgba(255,40,50,${0.35 * corte}), transparent)`}} />`}`};
  };

  // ============ REELS: CTA de seguir (no meio) e CTA "comenta PRODUÇÃO" (no fim) — só texto, voz do áudio ============
  { const ps = R.planos.find((p) => p.cena === 'seguir'); if (ps) window.K.SOCOS.push(ps.ev.curtindo, ps.ev.seguir); }
  { const pc = R.planos.find((p) => p.cena === 'ctaprod'); if (pc) { const e = pc.ev; [e.muito, e.zero, e.comenta, e.direct, e['7'], e.som].forEach((x) => x && window.K.SOCOS.push(x)); } }
  const CORACAO = (s, cor = C.red) => html`<svg width=${s} height=${s} viewBox="0 0 24 24"><path d="M12 21 C 5 15.5 2 12.5 2 8.5 C 2 5.5 4.3 3.5 7 3.5 C 9 3.5 10.8 4.6 12 6.3 C 13.2 4.6 15 3.5 17 3.5 C 19.7 3.5 22 5.5 22 8.5 C 22 12.5 19 15.5 12 21 Z" fill=${cor} stroke="#fff" stroke-width="1.2" /></svg>`;
  const AVIAO = (s) => html`<svg width=${s} height=${s} viewBox="0 0 24 24"><path d="M22 2 L11 13 M22 2 L15 22 L11 13 L2 9 Z" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" /></svg>`;
  const Avatar = (t, s, ini) => html`<div style=${{position: 'relative', width: s, height: s, flex: 'none'}}>
    <div style=${{position: 'absolute', inset: -7, borderRadius: '50%', background: `conic-gradient(from ${(t - ini) * 120}deg, ${C.red}, ${C.laranja}, #fff, ${C.red2}, ${C.red})`}} />
    <div style=${{position: 'absolute', inset: -2, borderRadius: '50%', background: '#0b0304'}} />
    <${Img} src="avatar.png" style=${{position: 'absolute', left: 3, top: 3, width: s - 6, height: s - 6, borderRadius: '50%', objectFit: 'cover'}} /></div>`;
  const blocoCta = (t, ini, fim, kids, dy = 50) => html`<${Ent} t=${t} ini=${ini} fim=${fim} dy=${dy} style=${{left: 0, top: 0, width: 1080, height: 1920}}>${kids}</${Ent}>`;
  const col = (top, kids, extra = {}) => html`<div style=${{position: 'absolute', left: 0, width: 1080, top, display: 'flex', flexDirection: 'column', alignItems: 'center', ...extra}}>${kids}</div>`;
  const tam2 = (txt, max, w) => Math.min(max, w / (largura(txt, 100) / 100));
  const faixa = (t, cortes) => { const c = Math.max(0, ...cortes.map((a) => { const d = t - a + 0.06; return d >= 0 && d < 0.22 ? 1 - d / 0.22 : 0; }));
    return c > 0 && html`<div style=${{position: 'absolute', left: 0, right: 0, top: 960 - 500 * c, height: 1000 * c, background: `linear-gradient(180deg, transparent, rgba(255,40,50,${0.35 * c}), transparent)`}} />`; };

  const Seguir = (t, P) => {
    const ev = P.ev, f = Math.round(t * 30);
    const dC = t - ev.curtindo, cS = sp(t, ev.curtindo, 9, 260);
    const A = blocoCta(t, P.ini, ev.nao - 0.06, html`
      ${col(430, Linha(t, ['SE', 'CHEGOU', 'ATÉ', 'AQUI'], [ev.se, ev.chegou, ev.ate, ev.aqui], 50, true))}
      ${col(505, Linha(t, ['E', 'TÁ'], [ev.e, ev.ta], 50, true))}
      ${col(570, t >= ev.curtindo ? Grande(t, f, 'CURTINDO', tam2('CURTINDO', 118, 700), ['fogo', 'flare'], ev.curtindo) : html`<div style=${{height: 140}} />`)}
      ${col(730, Linha(t, ['O', 'CONTEÚDO'], [ev.o, ev.conteudo], 50, true))}
      ${dC >= 0 && html`<${Halo} t=${t} x=${540} y=${1020} r=${260} />
        <div style=${{position: 'absolute', left: 540 - 130, top: 1020 - 130, transform: `scale(${cS * (1 + 0.06 * Math.sin(t * 9))})`, filter: 'drop-shadow(0 0 40px rgba(255,30,45,.9))'}}>${CORACAO(260)}</div>
        ${Array.from({length: 9}).map((_, k) => { const q = clamp((dC - k * 0.07) / 1.2); if (q <= 0 || q >= 1) return null;
          return html`<div style=${{position: 'absolute', left: 540 + (rnd(k + 40) - 0.5) * 520 + Math.sin(q * 6 + k) * 30, top: 1060 - q * 230, opacity: Math.sin(q * Math.PI), transform: `scale(${0.4 + 0.5 * rnd(k + 9)}) rotate(${(rnd(k) - 0.5) * 40}deg)`}}>${CORACAO(80, k % 3 ? C.red : '#fff')}</div>`; })}`}`);
    const seg = t >= ev.seguir, bS = sp(t, ev.nao - 0.05, 12, 170), clk = seg && t < ev.seguir + 0.14, rip = seg && t < ev.seguir + 0.6 ? (t - ev.seguir) / 0.6 : -1;
    const B = blocoCta(t, ev.nao - 0.06, Infinity, html`
      ${col(380, Linha(t, ['NÃO', 'ESQUECE', 'DE', 'ME'], [ev.nao, ev.esquece, ev.de, ev.me], 54, true))}
      <div style=${{position: 'absolute', left: 120, top: 470, width: 840, height: 627, perspective: '1500px'}}>
        <div style=${{position: 'absolute', inset: 0, transform: `rotateY(${lerp(-70, 0, Math.min(1, bS)) + Math.sin(t * 1.4) * 4}deg) rotateX(${Math.cos(t * 1.1) * 3}deg)`, opacity: clamp(bS * 4)}}>
          <div style=${{position: 'absolute', inset: 0, borderRadius: 34, overflow: 'hidden', background: '#0b0f14', border: `3px solid ${seg ? C.verde : C.bordaForte}`, boxShadow: seg ? '0 0 50px rgba(46,224,122,.5), 0 30px 60px rgba(0,0,0,.6)' : `0 0 ${40 + 16 * Math.sin(t * 6)}px rgba(255,30,45,.75), 0 30px 60px rgba(0,0,0,.6)`}}>
            <${Img} src="insta_perfil.png" style=${{width: 840, height: 627}} />
            ${!seg && html`<div style=${{position: 'absolute', left: 31, top: 548, width: 229, height: 59, borderRadius: 14, background: '#0095F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONT, fontWeight: 800, fontSize: 30, color: '#fff', boxShadow: `0 0 ${18 + 12 * Math.sin(t * 8)}px rgba(0,149,246,.8)`, transform: `scale(${clk ? 0.93 : 1})`}}>Seguir</div>`}
            ${rip >= 0 && html`<div style=${{position: 'absolute', left: 31 - 40 * rip, top: 548 - 40 * rip, width: 229 + 80 * rip, height: 59 + 80 * rip, borderRadius: 20, border: `5px solid rgba(46,224,122,${1 - rip})`}} />`}
            <div style=${{position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(255,255,255,.10), transparent 35%)'}} />
          </div>
          ${seg && html`<div style=${{position: 'absolute', left: 290, top: 520, transform: `translate(-50%,-50%) scale(${Math.min(1.15, sp(t, ev.seguir, 9, 260))})`}}><${Check} t=${t} on=${ev.seguir} size=${64} /></div>`}
        </div></div>
      <${CursorRota} t=${t} rota=${[[ev.nao + 0.2, 930, 1300], [ev.seguir - 0.05, 250, 1045, false], [ev.seguir, 250, 1045, true], [P.fim, 250, 1045]]} />
      ${col(1150, Linha(t, ['DESSA', 'MORAL'], [ev.dessa, ev.moral], 54, true))}
      <${Brilhos} t=${t} x=${140} y=${460} w=${800} h=${620} n=${12} seed=${31} ini=${ev.seguir} />`, 40);
    return {front: html`${A}${B}${faixa(t, [ev.nao])}`};
  };

  const CtaProd = (t, P) => {
    const ev = P.ev, f = Math.round(t * 30);
    const Eq = (ini, y, hh) => t < ini ? null : html`<div style=${{position: 'absolute', left: 170, width: 740, top: y, height: hh, display: 'flex', alignItems: 'flex-end', gap: 8, opacity: clamp((t - ini) * 4) * 0.85}}>
      ${Array.from({length: 24}).map((_, k) => { const v = 0.15 + 0.85 * Math.abs(Math.sin(t * (4 + rnd(k) * 5) + k * 0.9) * Math.cos(t * 1.7 + k * 0.4));
        return html`<div style=${{flex: 1, height: `${Math.max(2, v * 100 * Math.min(1.1, sp(t, ini + k * 0.015, 12)))}%`, borderRadius: 6, background: `linear-gradient(0deg, ${C.red2}, ${C.red} 60%, #fff)`, boxShadow: `0 0 10px ${C.brilho}`}} />`; })}</div>`;
    // A — SE VOCÊ QUER APRENDER ISSO E MUITO MAIS
    const A = blocoCta(t, P.ini, ev.do - 0.06, html`
      ${col(440, Linha(t, ['SE', 'VOCÊ', 'QUER', 'APRENDER'], [ev.se, ev.voce, ev.quer, ev.aprender], 50, true))}
      ${col(515, Linha(t, ['ISSO', 'E'], [ev.isso, ev.e], 54, true))}
      ${col(590, t >= ev.muito && Grande(t, f, 'MUITO MAIS', tam2('MUITO MAIS', 118, 720), ['fogo', 'flare'], ev.muito))}
      ${Eq(ev.muito, 860, 300)}`);
    // B — DO ABSOLUTO ZERO
    const zS = sp(t, ev.zero, 10, 220);
    const B = blocoCta(t, ev.do, ev.comenta - 0.06, html`
      ${col(470, Linha(t, ['DO', 'ABSOLUTO'], [ev.do, ev.absoluto], 60, true))}
      ${t >= ev.zero && html`<div style=${{position: 'absolute', left: 540 - 260, top: 820 - 260, width: 520, height: 520, borderRadius: '50%', border: `6px dashed ${C.red}`, boxShadow: `0 0 60px ${C.brilho}, inset 0 0 60px ${C.brilho}`, transform: `scale(${zS}) rotate(${(t - ev.zero) * 60}deg)`}} />`}
      ${col(640, t >= ev.zero && Grande(t, f, 'ZERO', 200, ['cromo', 'glitch'], ev.zero))}`);
    // C — COMENTA "PRODUÇÃO"
    const W = 'PRODUÇÃO', nT = Math.max(0, Math.min(W.length, Math.floor((t - ev.a + 0.08) / 0.04))), enviou = t >= ev.e2, bE = sp(t, ev.e2, 11, 200);
    const C3 = blocoCta(t, ev.comenta, ev.olha - 0.06, html`
      ${col(380, t >= ev.comenta && Grande(t, f, 'COMENTA', tam2('COMENTA', 120, 720), ['branco', 'flare'], ev.comenta))}
      ${enviou && html`<div style=${{position: 'absolute', left: 120, top: 600, width: 840, height: 150, transform: `translateY(${(1 - Math.min(1, bE)) * 60}px) scale(${0.85 + 0.15 * Math.min(1, bE)})`, opacity: clamp(bE * 4)}}>
        <${Painel} t=${t} ativo style=${{inset: 0}} raio=${30}><div style=${{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px'}}>
          ${Avatar(t, 86, ev.e2)}<div style=${{flex: 1}}>${TextoG({txt: W, size: 68, grad: 'fogo'})}</div>
          <div style=${{transform: `scale(${sp(t, ev.e2 + 0.15, 9, 260)})`}}>${CORACAO(58)}</div></div></${Painel}></div>`}
      <div style=${{position: 'absolute', left: 120, top: 800, width: 840, height: 130}}>
        <div style=${{position: 'absolute', inset: 0, borderRadius: 999, background: 'rgba(20,5,6,.92)', border: `2.5px solid ${enviou ? C.borda : C.bordaForte}`, boxShadow: enviou ? 'none' : `0 0 30px ${C.brilho}`, display: 'flex', alignItems: 'center', padding: '0 20px 0 40px', gap: 18}}>
          <div style=${{flex: 1, fontFamily: MONT, fontWeight: 900, fontSize: enviou ? 40 : 56, color: enviou ? C.cinza : '#fff', letterSpacing: 1, whiteSpace: 'nowrap'}}>${enviou ? 'Adicione um comentário' : W.slice(0, nT)}${!enviou && Math.floor(t * 3) % 2 === 0 ? '|' : ''}</div>
          <div style=${{width: 92, height: 92, borderRadius: '50%', background: `linear-gradient(135deg, ${C.red}, ${C.laranja})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: nT === W.length && !enviou ? `0 0 30px ${C.red}` : 'none', transform: `scale(${t >= ev.e2 - 0.1 && t < ev.e2 + 0.05 ? 0.88 : 1})`}}>${AVIAO(50)}</div></div></div>
      <${CursorRota} t=${t} rota=${[[ev.comenta + 0.1, 950, 1250], [ev.e2 - 0.15, 905, 870, false], [ev.e2 - 0.08, 905, 870, true], [ev.olha, 905, 870]]} />`);
    // D — E OLHA O TEU DIRECT
    const nS = sp(t, ev.direct - 0.05, 11, 200);
    const D = blocoCta(t, ev.olha, ev.que - 0.06, html`
      ${col(400, Linha(t, ['E', 'OLHA', 'O', 'TEU'], [ev.e2, ev.olha, ev.o, ev.teu], 54, true))}
      ${col(480, t >= ev.direct && Grande(t, f, 'DIRECT', tam2('DIRECT', 120, 640), ['fogo', 'flare'], ev.direct))}
      ${t >= ev.direct - 0.05 && html`<div style=${{position: 'absolute', left: 120, top: 760, width: 840, height: 190, transform: `translateY(${(1 - Math.min(1, nS)) * -120}px)`, opacity: clamp(nS * 4)}}>
        <${Painel} t=${t} ativo style=${{inset: 0}} raio=${34}><div style=${{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px'}}>
          <div style=${{position: 'relative', width: 120, height: 120, borderRadius: 30, background: `linear-gradient(135deg, ${C.red2}, ${C.red} 60%, ${C.laranja})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${C.brilho}`, flex: 'none'}}>${AVIAO(70)}
            <div style=${{position: 'absolute', right: -14, top: -14, width: 46, height: 46, borderRadius: 23, background: '#fff', color: C.red2, fontFamily: MONT, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(t, ev.direct + 0.2, 8, 280)})`}}>1</div></div>
          <div><div style=${{fontFamily: MONT, fontWeight: 900, fontSize: 46, color: '#fff'}}>Nova mensagem</div>
            <div style=${{fontFamily: MONT, fontWeight: 700, fontSize: 32, color: C.lilas, marginTop: 6}}>${'Sua aula chegou'.slice(0, Math.floor(clamp((t - ev.direct - 0.25) / 0.5) * 15))}</div></div></div></${Painel}></div>`}`);
    // E — QUE ATÉ EM 7 DIAS VOCÊ VAI ESTAR FAZENDO O SEU PRIMEIRO SOM
    const s7 = ev['7'], fimF = clamp((t - (P.fim - 0.3)) / 0.3);
    const E5 = blocoCta(t, ev.que, Infinity, html`
      ${col(360, Linha(t, ['QUE', 'ATÉ', 'EM'], [ev.que, ev.ate, ev.em], 54, true))}
      ${col(430, t >= s7 && html`<div style=${{transform: `scale(${1.3 - 0.3 * sp(t, s7, 11)})`, filter: 'drop-shadow(0 0 34px rgba(255,20,35,.85))'}}>${TextoG({txt: '7 DIAS', size: 170, grad: 'fogo'})}</div>`)}
      <div style=${{position: 'absolute', left: 120, width: 840, top: 680, display: 'flex', gap: 14}}>
        ${Array.from({length: 7}).map((_, k) => { const on = t >= s7 + k * 0.08, ult = k === 6, d = sp(t, s7 + k * 0.08, 11);
          return html`<div style=${{flex: 1, height: 120, borderRadius: 20, background: on ? (ult ? `linear-gradient(135deg, ${C.red}, ${C.laranja})` : 'rgba(255,40,40,.16)') : 'rgba(255,255,255,.04)', border: `2px solid ${on ? (ult ? '#fff' : C.borda) : 'rgba(255,255,255,.1)'}`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, transform: `scale(${on ? 0.8 + 0.2 * d : 0.9})`, boxShadow: on && ult ? `0 0 30px ${C.red}` : 'none'}}>
            <div style=${{fontFamily: MONO, fontWeight: 700, fontSize: 22, color: on ? '#fff' : C.cinza}}>DIA</div><div style=${{fontFamily: MONT, fontWeight: 900, fontSize: 40, color: '#fff'}}>${k + 1}</div></div>`; })}</div>
      ${col(860, Linha(t, ['VOCÊ', 'VAI', 'ESTAR', 'FAZENDO', 'O', 'SEU'], [ev.voce2, ev.vai, ev.estar, ev.fazendo, ev.o2, ev.seu], 42, true))}
      ${col(930, t >= ev.primeiro && Grande(t, f, 'PRIMEIRO SOM', tam2('PRIMEIRO SOM', 112, 760), ['fogo', 'onda'], ev.primeiro))}
      ${t >= ev.som && html`<div style=${{position: 'absolute', left: 170, top: 1120, opacity: clamp((t - ev.som) * 5)}}><${Onda} t=${t} w=${740} h=${130} n=${60} seed=${12} ativo=${ev.som} playhead=${clamp((t - ev.som) / 0.8)} /></div>`}
      <${Brilhos} t=${t} x=${120} y=${640} w=${840} h=${600} n=${12} seed=${41} ini=${ev.som} />
      ${fimF > 0 && html`<div style=${{position: 'absolute', inset: -200, background: '#000', opacity: fimF}} />`}`, 40);
    return {front: html`${A}${B}${C3}${D}${E5}${faixa(t, [ev.do, ev.comenta, ev.olha, ev.que])}`};
  };

  window.CENAS = {Mundo, HUD, Legenda, Gancho, mentira: Mentira, vst: VstCena, samples: Samples, baterias: Baterias, estudio: Estudio, groove: Groove, pianoroll: PianoRoll,
    saber: Saber, kontakt: Kontakt, segredo: Segredo, humanizar: Humanizar, escuta: Escuta, notebook: Notebook, verdade: Verdade, fim: Fim, cta: Cta, seguir: Seguir, ctaprod: CtaProd};
})();
