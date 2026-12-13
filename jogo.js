/* ===== Ache o Mucuvinha — 5 pontos turísticos ilustrados ===== */
(() => {
  const canvas = document.getElementById('j-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const tela = canvas.parentElement;
  const $j = (id) => document.getElementById(id);
  const capa = $j('j-capa'), elFase = $j('j-fase'), elTempo = $j('j-tempo'), btDica = $j('j-dica'), aviso = $j('j-aviso');
  const btMais = $j('j-zoom-mais'), btMenos = $j('j-zoom-menos');
  const MUC = canvas.dataset.mucuvinha || 'assets/mucuvinha.png';

  // Posição do Mucuvinha em cada ilustração (centro do rosto, em pixels da imagem)
  const FASES = [
    { nome: 'Paris', local: 'Torre Eiffel', img: 'assets/jogo-paris.webp', mini: 'assets/jogo-paris-mini.webp', muc: [1084, 600], r: 26 },
    { nome: 'Rio de Janeiro', local: 'Cristo Redentor', img: 'assets/jogo-rio.webp', mini: 'assets/jogo-rio-mini.webp', muc: [312, 502], r: 26 },
    { nome: 'Egito', local: 'Pirâmides de Gizé', img: 'assets/jogo-egito.webp', mini: 'assets/jogo-egito-mini.webp', muc: [64, 657], r: 26 },
    { nome: 'China', local: 'Muralha da China', img: 'assets/jogo-china.webp', mini: 'assets/jogo-china-mini.webp', muc: [757, 462], r: 26 },
    { nome: 'Roma', local: 'Coliseu', img: 'assets/jogo-roma.webp', mini: 'assets/jogo-roma-mini.webp', muc: [1002, 567], r: 26 },
  ];
  FASES.forEach((f) => { f.el = new Image(); f.el.decoding = 'async'; });
  // as ilustrações só começam a baixar depois que o site terminou de carregar
  const baixar = () => FASES.forEach((f) => { if (!f.el.src) f.el.src = f.img; });

  const R = Math.random;
  let fase = 0, inicioFase = 0, acumulado = 0, penal = 0, penalFase = 0, dicas = 2, jogando = false, timer = null, anim = null, efeitos = [], estrelas = [];
  let W = 0, H = 0, dpr = 1;
  const vista = { b: 1, z: 1, x: 0, y: 0 }; // b = escala base, z = zoom, (x,y) = canto da imagem visível

  const img = () => FASES[fase].el;
  const iw = () => img().naturalWidth || 1344, ih = () => img().naturalHeight || 756;
  const esc = () => vista.b * vista.z;

  function medir() {
    W = tela.clientWidth;
    H = W < 600 ? Math.round(W * 1.25) : Math.round(W * ih() / iw());
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.height = H + 'px';
    vista.b = Math.max(W / iw(), H / ih()); // cobre a tela inteira
  }
  function limitar() {
    vista.z = Math.max(1, Math.min(4, vista.z));
    const s = esc();
    vista.x = Math.max(0, Math.min(iw() - W / s, vista.x));
    vista.y = Math.max(0, Math.min(ih() - H / s, vista.y));
    btMenos.disabled = vista.z <= 1.001; btMais.disabled = vista.z >= 3.999;
  }
  function centralizar() { vista.z = 1; const s = esc(); vista.x = (iw() - W / s) / 2; vista.y = (ih() - H / s) / 2; limitar(); }

  /* ---------- desenho ---------- */
  function quadro() {
    const s = esc();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0B2D5B'; ctx.fillRect(0, 0, W, H);
    if (img().complete) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img(), -vista.x * s, -vista.y * s, iw() * s, ih() * s); }
    const agora = performance.now();
    efeitos = efeitos.filter((e) => agora - e.t < e.dur);
    for (const e of efeitos) {
      const p = (agora - e.t) / e.dur;
      ctx.save();
      if (e.tipo === 'dica') {
        const cx = (e.x - vista.x) * s, cy = (e.y - vista.y) * s, r = e.r * s * (.94 + .06 * Math.sin(p * 20));
        ctx.globalAlpha = .95 * (1 - p * .5); ctx.strokeStyle = '#F7931E'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      }
      if (e.tipo === 'erro') {
        ctx.globalAlpha = 1 - p; ctx.strokeStyle = '#C0533A'; ctx.lineWidth = 4; const r = 12 + p * 8;
        ctx.beginPath(); ctx.moveTo(e.x - r, e.y - r); ctx.lineTo(e.x + r, e.y + r); ctx.moveTo(e.x + r, e.y - r); ctx.lineTo(e.x - r, e.y + r); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#C0533A'; ctx.lineWidth = 3; ctx.font = '800 15px "Plus Jakarta Sans",sans-serif'; ctx.strokeText('+2 s', e.x + r + 4, e.y - r); ctx.fillText('+2 s', e.x + r + 4, e.y - r);
      }
      if (e.tipo === 'achou') {
        const f = FASES[fase], cx = (f.muc[0] - vista.x) * s, cy = (f.muc[1] - vista.y) * s, r = Math.max(f.r * 1.5 * s, 36) * (1 + .08 * Math.sin(p * 12));
        ctx.fillStyle = `rgba(11,45,91,${.62 * Math.min(1, p * 3)})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, r, 0, Math.PI * 2, true); ctx.fill();
        ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 5; ctx.setLineDash([]); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        for (const c of e.confete) { const t = p * 1.2; ctx.fillStyle = c.c; ctx.save(); ctx.translate(cx + c.vx * t * 170, cy + c.vy * t * 170 + t * t * 140); ctx.rotate(t * c.g); ctx.fillRect(-4, -3, 8, 6); ctx.restore(); }
      }
      ctx.restore();
    }
    anim = efeitos.length ? requestAnimationFrame(quadro) : null;
  }
  const redesenhar = () => { if (!anim) anim = requestAnimationFrame(quadro); };

  /* ---------- zoom e arrastar ---------- */
  function zoomEm(fator, px = W / 2, py = H / 2) {
    const s0 = esc(), ax = px / s0 + vista.x, ay = py / s0 + vista.y;
    vista.z *= fator; vista.z = Math.max(1, Math.min(4, vista.z));
    const s = esc(); vista.x = ax - px / s; vista.y = ay - py / s; limitar(); redesenhar();
  }
  btMais.addEventListener('click', () => zoomEm(1.6));
  btMenos.addEventListener('click', () => zoomEm(1 / 1.6));
  canvas.addEventListener('wheel', (ev) => { if (!jogando) return; ev.preventDefault(); const r = canvas.getBoundingClientRect(); zoomEm(ev.deltaY < 0 ? 1.15 : 1 / 1.15, ev.clientX - r.left, ev.clientY - r.top); }, { passive: false });

  const toques = new Map(); let gesto = null;
  canvas.addEventListener('pointerdown', (ev) => {
    if (!jogando) return;
    canvas.setPointerCapture(ev.pointerId);
    toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (toques.size === 1) gesto = { tipo: 'toque', x0: ev.clientX, y0: ev.clientY, vx: vista.x, vy: vista.y, moveu: false };
    else if (toques.size === 2) { const [a, b] = [...toques.values()]; gesto = { tipo: 'pinca', d0: Math.hypot(a.x - b.x, a.y - b.y), z0: vista.z }; }
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (!toques.has(ev.pointerId) || !gesto) return;
    toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (gesto.tipo === 'toque') {
      const dx = ev.clientX - gesto.x0, dy = ev.clientY - gesto.y0;
      if (Math.hypot(dx, dy) > 8) gesto.moveu = true;
      if (gesto.moveu) { const s = esc(); vista.x = gesto.vx - dx / s; vista.y = gesto.vy - dy / s; limitar(); redesenhar(); canvas.style.cursor = 'grabbing'; }
    } else if (gesto.tipo === 'pinca' && toques.size === 2) {
      const [a, b] = [...toques.values()], r = canvas.getBoundingClientRect();
      zoomEm((gesto.z0 * Math.hypot(a.x - b.x, a.y - b.y) / gesto.d0) / vista.z, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    }
  });
  const soltar = (ev) => {
    if (!toques.has(ev.pointerId)) return;
    toques.delete(ev.pointerId); canvas.style.cursor = '';
    if (gesto && gesto.tipo === 'toque' && !gesto.moveu && ev.type === 'pointerup') tentar(ev);
    if (toques.size === 0) gesto = null; else if (gesto && gesto.tipo === 'pinca') gesto = { tipo: 'nada' };
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);

  /* ---------- regras ---------- */
  const fmt = (ms) => { const t = ms / 1000; if (t < 60) return t.toFixed(1).replace('.', ',') + ' s'; return `${Math.floor(t / 60)} min ${String(Math.floor(t % 60)).padStart(2, '0')} s`; };
  const tempoAtual = () => acumulado + (jogando ? performance.now() - inicioFase : 0) + penal;
  const recorde = () => { try { return Number(localStorage.getItem('mucuvinha-recorde-v3')) || 0; } catch { return 0; } };
  const salvarRecorde = (v) => { try { localStorage.setItem('mucuvinha-recorde-v3', String(v)); } catch {} };
  const nEstrelas = (ms) => (ms <= 15000 ? 3 : ms <= 35000 ? 2 : 1);
  const ESTRELA = (on) => `<svg class="jc-estrela${on ? ' on' : ''}" width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>`;
  const TROFEU = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1.2 1.8A5 5 0 0 1 7 8.6V7zm12 0h-1v1.6a5 5 0 0 1-.2 1.2A2 2 0 0 0 18 8z"/></svg>';
  const PLAY = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
  const mostrarCapa = (html, classe = '') => { capa.className = 'jogo-capa ' + classe; capa.innerHTML = html; capa.hidden = false; };

  function tentar(ev) {
    if (!jogando) return;
    const r = canvas.getBoundingClientRect(), s = esc(), f = FASES[fase];
    const px = ev.clientX - r.left, py = ev.clientY - r.top;
    const ix = px / s + vista.x, iy = py / s + vista.y;
    const raio = Math.max(f.r, 20 / s);
    if (Math.hypot(ix - f.muc[0], iy - f.muc[1]) <= raio) achou(); else errou(px, py);
  }

  function iniciarFase(f) {
    fase = f; medir(); centralizar(); efeitos = []; penalFase = 0;
    const comecar = () => {
      medir(); centralizar(); quadro();
      capa.hidden = true; jogando = true; inicioFase = performance.now();
      btDica.disabled = dicas <= 0; btDica.textContent = `Dica (${dicas})`;
      clearInterval(timer); timer = setInterval(() => { elTempo.textContent = fmt(tempoAtual()); }, 100);
    };
    elFase.textContent = `${f + 1}/${FASES.length} · ${FASES[f].nome}${W < 600 ? '' : ' · ' + FASES[f].local}`;
    aviso.textContent = `Fase ${f + 1}: ${FASES[f].nome}, ${FASES[f].local}. Procure o Mucuvinha no meio dos turistas.`;
    if (img().complete && img().naturalWidth) comecar(); else img().addEventListener('load', comecar, { once: true });
  }
  const novoJogo = () => { acumulado = 0; penal = 0; dicas = 2; estrelas = []; iniciarFase(0); };

  function achou() {
    jogando = false;
    const gasto = performance.now() - inicioFase;
    acumulado += gasto; clearInterval(timer); elTempo.textContent = fmt(tempoAtual());
    const est = nEstrelas(gasto + penalFase); estrelas[fase] = est;
    const cores = ['#F7931E', '#FFD166', '#00B4D8', '#4CAF50', '#FFF8E1'];
    efeitos.push({ tipo: 'achou', t: performance.now(), dur: 1500, confete: Array.from({ length: 46 }, () => ({ vx: (R() - .5) * 2.6, vy: -R() * 2.3, g: (R() - .5) * 12, c: cores[Math.floor(R() * cores.length)] })) });
    redesenhar(); aviso.textContent = `Achou o Mucuvinha! ${est} estrela${est > 1 ? 's' : ''}.`;
    setTimeout(() => {
      const est3 = [1, 2, 3].map((i) => ESTRELA(i <= est)).join('');
      if (fase < FASES.length - 1) {
        const prox = FASES[fase + 1];
        mostrarCapa(`<div class="jc-fundo" aria-hidden="true"></div>
          <div class="jc-conteudo">
            <span class="jc-tag">Fase ${fase + 1} concluída</span>
            <div class="jc-estrelas">${est3}</div>
            <h3 class="jc-t2">Achou!</h3>
            <p class="jc-sub">Tempo total: <strong>${fmt(tempoAtual())}</strong></p>
            <div class="jc-prox"><img src="${prox.mini}" alt="" width="96" height="54"><span><small>Próximo destino</small><strong>${prox.nome}</strong><em>${prox.local}</em></span></div>
            <button class="jc-play" type="button" data-acao="proxima">${PLAY}Partiu!</button>
          </div>`, 'entre');
      } else {
        const total = tempoAtual(), antes = recorde(), novo = !antes || total < antes, soma = estrelas.reduce((a, b) => a + (b || 0), 0);
        if (novo) salvarRecorde(Math.round(total));
        const texto = `Achei o Mucuvinha nos ${FASES.length} pontos turísticos em ${fmt(total)} (${soma}/${FASES.length * 3} estrelas)! Consegue mais rápido?`;
        mostrarCapa(`<div class="jc-fundo" aria-hidden="true"></div>
          <div class="jc-conteudo">
            <span class="jc-tag">Volta ao mundo completa</span>
            <img class="jc-masc" src="${MUC}" alt="" width="110" height="90">
            <h3 class="jc-t2">${soma} de ${FASES.length * 3} estrelas</h3>
            <p class="jc-sub">Você achou o Mucuvinha nos ${FASES.length} destinos em <strong>${fmt(total)}</strong></p>
            <p class="jc-rec-final">${TROFEU}${novo ? 'Novo recorde neste aparelho!' : 'Seu recorde: ' + fmt(antes)}</p>
            <div class="jc-bts"><button class="jc-play" type="button" data-acao="denovo">${PLAY}Jogar de novo</button><button class="jc-sec" type="button" data-acao="compartilhar" data-texto="${texto}">Desafiar amigos</button></div>
          </div>`, 'fim');
      }
      capa.querySelector('button')?.focus();
    }, 1400);
  }

  function errou(x, y) {
    penal += 2000; penalFase += 2000; elTempo.textContent = fmt(tempoAtual());
    efeitos.push({ tipo: 'erro', x, y, t: performance.now(), dur: 650 }); redesenhar();
    tela.classList.remove('treme'); void tela.offsetWidth; tela.classList.add('treme');
  }

  btDica.addEventListener('click', () => {
    if (!jogando || dicas <= 0) return;
    dicas--; penal += 5000; penalFase += 5000; btDica.textContent = `Dica (${dicas})`; btDica.disabled = dicas <= 0;
    const f = FASES[fase], r = dicas === 1 ? 170 : 90;
    const x = f.muc[0] + (R() - .5) * r * .9, y = f.muc[1] + (R() - .5) * r * .9;
    // leva a vista até a região da dica
    const s = esc(); vista.x = x - W / s / 2; vista.y = y - H / s / 2; limitar();
    efeitos.push({ tipo: 'dica', x, y, r, t: performance.now(), dur: 3400 });
    redesenhar(); aviso.textContent = 'Dica: ele está dentro do círculo laranja. Mais 5 segundos no tempo.';
  });

  capa.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    const acao = b.dataset.acao;
    if (acao === 'comecar' || acao === 'denovo') novoJogo();
    if (acao === 'proxima') iniciarFase(fase + 1);
    if (acao === 'compartilhar') {
      const dados = { title: 'Ache o Mucuvinha', text: b.dataset.texto, url: location.href.split('#')[0] + '#jogo' };
      try { if (navigator.share) await navigator.share(dados); else { await navigator.clipboard.writeText(dados.text + ' ' + dados.url); b.textContent = 'Link copiado!'; } } catch {}
    }
  });

  let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { if (Math.abs(tela.clientWidth - W) > 2) { medir(); limitar(); quadro(); } }, 150); });

  function capaInicial() {
    const rec = recorde();
    const cards = FASES.map((f, i) => `<li><img src="${f.mini}" alt="" width="120" height="68" loading="lazy"><span>${i + 1}</span><b>${f.nome}</b></li>`).join('');
    mostrarCapa(`<div class="jc-fundo" aria-hidden="true"></div>
      <div class="jc-conteudo">
        <div class="jc-topo"><span class="jc-tag">Desafio de viagem</span>${rec ? `<span class="jc-rec">${TROFEU}${fmt(rec)}</span>` : ''}</div>
        <img class="jc-masc" src="${MUC}" alt="" width="130" height="107">
        <h3 class="jc-titulo"><span>Ache o</span>Mucuvinha</h3>
        <p class="jc-sub">Ele se perdeu no meio dos turistas em ${FASES.length} pontos turísticos. Encontre o macaquinho o mais rápido que puder!</p>
        <ol class="jc-fases">${cards}</ol>
        <button class="jc-play" type="button" data-acao="comecar">${PLAY}Jogar</button>
        <p class="jc-dicas">Zoom com + e −, roda do mouse ou dois dedos · Arraste para explorar · Errou: +2 s · Dica: +5 s</p>
      </div>`, 'inicio');
  }

  function preparar() {
    fase = 0; medir(); centralizar(); quadro(); capaInicial();
    elFase.textContent = `${FASES.length} destinos`; elTempo.textContent = '0,0 s'; btDica.disabled = true; btDica.textContent = 'Dica (2)';
  }
  const iniciar = () => { baixar(); if (FASES[0].el.complete && FASES[0].el.naturalWidth) preparar(); else { FASES[0].el.onload = preparar; FASES[0].el.onerror = preparar; } };
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar, { once: true });
})();
