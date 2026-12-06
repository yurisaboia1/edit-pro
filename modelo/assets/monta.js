/* Liga uma composição ao relógio do HyperFrames: um tween GSAP com setter-função chama desenha(t) a cada quadro buscado. */
(function () {
  if (window.K.monta) return;
  const {render, camera, R} = window.K;
  const geo = (w, h, zoom) => { const k = Math.max(w / 1080, h / 1920) * 1.18 * zoom; return {k, left: w / 2 - 523 * k, top: h * 0.36 - 640 * k}; };
  window.K.monta = function (id, tipo, ini, dur) {
    const $ = (s) => document.getElementById(id + '-' + s);
    const back = $('back'), front = $('front'), cam = $('cam'), wrap = $('lucio');
    const P = R.planos.find((p) => p.cena === tipo) || {ini, fim: ini + dur, ev: {}};
    const desenha = (local) => {
      const T = local + ini, f = Math.round(T * 30);
      const C = window.CENAS;
      if (tipo === 'mundo') { render(C.Mundo(T), front); return; }
      if (tipo === 'hud') { render(C.HUD(T), front); return; }
      if (tipo === 'legenda') { render(C.Legenda(T, f), front); return; }
      if (tipo === 'gancho') { render(C.Gancho(T, f, P), front); return; }
      const L = {};
      const o = C[tipo](T, P, L);
      if (back) render(o.back || null, back);
      render(o.front || null, front);
      if (cam) cam.style.transform = camera(T, P.ini);
      if (wrap) {
        const l = L.lucio;
        if (!l) { wrap.style.opacity = 0; }
        else {
          Object.assign(wrap.style, {left: l.x + 'px', top: l.y + 'px', width: l.w + 'px', height: l.h + 'px', opacity: l.opacity, filter: l.filter, transform: l.transform});
          const g = geo(l.w, l.h, l.zoom);
          wrap.querySelectorAll('video').forEach((v) => Object.assign(v.style, {left: g.left + 'px', top: g.top + 'px', width: 1080 * g.k + 'px', height: 1920 * g.k + 'px'}));
        }
      }
      if (tipo === 'notebook') notebook3D(T, P, $);
    };
    const proxy = {_v: 0, v(x) { if (x === undefined) return this._v; this._v = x; desenha(x * dur); }};
    const tl = gsap.timeline({paused: true});
    tl.to(proxy, {v: 1, duration: dur, ease: 'none'}, 0);
    desenha(0);
    window.__timelines[id] = tl;
  };
  // notebook 3D: tampa abre, câmera orbita, flutua
  function notebook3D(T, P, $) {
    const {prog, E, lerp, sp, clamp} = window.K;
    const rig = $('rig'), lid = $('lid');
    const d = T - P.ini, n = P.fim - P.ini;
    const abre = sp(T, P.ini + 0.05, 16, 160);
    const orb = E.inOutCubic(clamp(d / n));
    const zoom = 1 + 0.04 * prog(T, P.ev.tudo, 0.6);
    rig.style.transform = `translate(-50%,-50%) translateY(${Math.sin(d * 1.6) * 12}px) scale(${lerp(0.6, 1, prog(T, P.ini, 0.6)) * zoom}) rotateX(${lerp(-10, -4, orb)}deg) rotateY(${lerp(-26, 10, orb)}deg)`;
    rig.style.opacity = clamp(d * 5);
    lid.style.transform = `translateZ(-190px) rotateX(${lerp(-88, 6, abre)}deg)`;
  }
})();
