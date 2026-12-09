// Idioma: lembra a escolha; na primeira visita segue o navegador.
(function () {
  const raiz = document.documentElement;
  const aplicar = (l) => { raiz.dataset.lang = l; raiz.lang = l === 'pt' ? 'pt-BR' : 'en'; };
  let salvo = null;
  try { salvo = localStorage.getItem('idioma'); } catch (e) { /* sem storage */ }
  const doNavegador = (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  aplicar(salvo === 'pt' || salvo === 'en' ? salvo : doNavegador);
  document.getElementById('idioma').addEventListener('click', () => {
    const novo = raiz.dataset.lang === 'pt' ? 'en' : 'pt';
    aplicar(novo);
    try { localStorage.setItem('idioma', novo); } catch (e) { /* sem storage */ }
  });
})();

// A chamada: 7.000 quadrados, um para cada 10 pessoas que usam o SGN.
(function () {
  const tela = document.getElementById('chamada');
  if (!tela) return;
  const ctx = tela.getContext('2d');
  const COLS = 100, ROWS = 70, TOTAL = COLS * ROWS;
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cor = getComputedStyle(document.documentElement);
  const FLORESTA = cor.getPropertyValue('--floresta').trim() || '#1f6b4f';
  const AMBAR = cor.getPropertyValue('--ambar').trim() || '#e0a42e';
  const VAZIO = '#e7ede9';

  // ordem de preenchimento: linha a linha, como quem faz a chamada, com um leve atraso aleatório
  const atraso = new Float32Array(TOTAL);
  for (let i = 0; i < TOTAL; i++) {
    const r = Math.floor(i / COLS), c = i % COLS;
    atraso[i] = (r / ROWS) * 0.75 + (c / COLS) * 0.15 + Math.random() * 0.1;
  }
  const tom = new Float32Array(TOTAL);
  for (let i = 0; i < TOTAL; i++) tom[i] = 0.55 + Math.random() * 0.45;
  const brilho = new Float32Array(TOTAL);

  let w = 0, h = 0, passo = 0, lado = 0, ox = 0, oy = 0;
  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = tela.getBoundingClientRect();
    w = r.width; h = r.height;
    tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pad = Math.max(10, w * 0.03);
    passo = Math.min((w - pad * 2) / COLS, (h - pad * 2) / ROWS);
    lado = Math.max(1, passo * 0.78);
    ox = (w - passo * COLS) / 2; oy = (h - passo * ROWS) / 2;
  }

  let inicio = null, rodando = false, progresso = quieto ? 1 : 0;
  function desenhar() {
    ctx.clearRect(0, 0, w, h);
    let ativo = false;
    for (let i = 0; i < TOTAL; i++) {
      const r = Math.floor(i / COLS), c = i % COLS;
      const x = ox + c * passo, y = oy + r * passo;
      const t = Math.min(1, Math.max(0, (progresso - atraso[i]) * 6));
      if (brilho[i] > 0.01) {
        ctx.fillStyle = AMBAR; ctx.globalAlpha = 0.35 + brilho[i] * 0.65;
        brilho[i] *= 0.93; ativo = true;
      } else if (t > 0) {
        ctx.fillStyle = FLORESTA; ctx.globalAlpha = t * tom[i];
      } else {
        ctx.fillStyle = VAZIO; ctx.globalAlpha = 1;
      }
      ctx.fillRect(x, y, lado, lado);
    }
    ctx.globalAlpha = 1;
    return ativo;
  }

  function quadro(agora) {
    if (inicio === null) inicio = agora;
    if (!quieto) progresso = Math.min(1.05, (agora - inicio) / 1800);
    const ativo = desenhar();
    if (progresso < 1.05 || ativo) requestAnimationFrame(quadro); else rodando = false;
  }
  function animar() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }

  // ao passar o mouse (ou o dedo), as turmas por perto acendem em âmbar
  tela.addEventListener('pointermove', (e) => {
    if (quieto) return;
    const r = tela.getBoundingClientRect();
    const c0 = Math.floor((e.clientX - r.left - ox) / passo), r0 = Math.floor((e.clientY - r.top - oy) / passo);
    for (let dr = -3; dr <= 3; dr++) for (let dc = -3; dc <= 3; dc++) {
      const rr = r0 + dr, cc = c0 + dc;
      if (rr < 0 || cc < 0 || rr >= ROWS || cc >= COLS || dr * dr + dc * dc > 10) continue;
      brilho[rr * COLS + cc] = 1;
    }
    animar();
  });

  medir();
  // começa quando a grade aparece na tela
  const obs = new IntersectionObserver((itens) => {
    if (itens.some((x) => x.isIntersecting)) { animar(); obs.disconnect(); }
  });
  obs.observe(tela);
  window.addEventListener('resize', () => { medir(); desenhar(); });
  desenhar();
})();
