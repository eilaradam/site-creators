/* Chat dos agentes do Escritório. Só desenho: quem confere o acesso e grava é a função agente-chat.
   Nada muda sem o Confirmar. */
(() => {
  const MEXE = ['Cobradora', 'Entregas', 'Pauta', 'Saúde', 'Sorriso', 'Beleza', 'Personal', 'Nutri', 'Casal'], conversas = {};
  let D = null, depois = null;
  const css = document.createElement('style');
  css.textContent = `.cv{margin-top:20px;padding-top:18px;border-top:1px solid var(--line)}.cv-l{display:flex;flex-direction:column;gap:8px;max-height:min(56vh,460px);overflow-y:auto;padding:2px 2px 8px;overscroll-behavior:contain}
.cv-b{max-width:min(85%,52ch);padding:11px 16px;border-radius:20px;background:var(--areia);align-self:flex-start;white-space:pre-wrap;overflow-wrap:anywhere;font-size:16px}.cv-b.lara{align-self:flex-end;background:var(--ink);color:var(--bg)}
.cv-o,.cv-a{display:flex;flex-wrap:wrap;gap:8px}.cv-o{margin:10px 0}.cv-c{align-self:flex-start;max-width:min(100%,60ch);background:var(--creme);border-radius:20px;padding:16px 18px;font-size:16px}.cv-c b{display:block;margin-bottom:6px}.cv-c ul{margin:0 0 12px;padding-left:20px;display:grid;gap:5px;overflow-wrap:anywhere}.cv-c p{margin:0 0 10px}
.cv form{display:flex;gap:8px;margin-top:8px}.cv input{flex:1;font:inherit;font-size:16px;min-height:48px;padding:0 18px;border-radius:99px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}.cv .btn{margin:0}.cv .btn:disabled{opacity:.45;cursor:default}
.cv-p{display:inline-flex;gap:5px}.cv-p i{width:7px;height:7px;border-radius:50%;background:currentColor;animation:cvp .9s infinite alternate}.cv-p i:nth-child(2){animation-delay:.2s}.cv-p i:nth-child(3){animation-delay:.4s}@keyframes cvp{from{opacity:.25}}`;
  document.head.append(css);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const chamar = async (acao, extra) => {
    const { data, error } = await D.sb.functions.invoke('agente-chat', { body: { acao, ...extra } });
    if (error) { let m = ''; try { m = (await error.context.json()).erro; } catch (e) { /* sem corpo */ } throw new Error(m || 'Não consegui agora. Tenta de novo.'); }
    return data;
  };
  const pegar = n => conversas[n] || (conversas[n] = { linhas: [], opcoes: [], vistos: [], indo: false, aberto: false });
  const diz = (c, de, texto) => c.linhas.push({ de, texto });

  async function abrir(n) {
    const c = pegar(n); c.indo = true; c.aberto = true; pintar(n);
    try {
      const r = await chamar('abrir', { agente: n, vistos: c.vistos });
      c.item = r.id || null; diz(c, 'eu', r.fala); c.opcoes = r.opcoes || [];
    } catch (e) { diz(c, 'eu', e.message); c.opcoes = ['Tentar de novo']; }
    c.indo = false; pintar(n);
  }
  async function falar(n, texto) {
    const c = pegar(n); texto = texto.trim(); if (!texto || c.indo) return;
    if (texto === 'Tentar de novo' && !c.linhas.some(l => l.de === 'lara')) return abrir(n);
    if (texto === 'Pular' && c.item) { c.vistos.push(c.item); diz(c, 'lara', texto); return abrir(n); }
    c.linhas.forEach(l => { if (l.mudancas && !l.fim) l.fim = 'Deixei de lado.'; });
    diz(c, 'lara', texto); c.opcoes = []; c.indo = true; pintar(n);
    try {
      const msgs = c.linhas.filter(l => l.texto || l.mudancas).map(l => ({ de: l.de, texto: l.texto || `(proposta: ${l.mudancas.map(m => m.rotulo).join('; ')}. ${l.fim || ''})` }));
      const r = await chamar('conversar', { agente: n, mensagens: msgs });
      diz(c, 'eu', r.fala); c.opcoes = r.opcoes || [];
      if (r.mudancas && r.mudancas.length) { c.linhas.push({ de: 'eu', mudancas: r.mudancas }); c.opcoes = []; }
    } catch (e) { diz(c, 'eu', e.message); }
    c.indo = false; pintar(n);
  }
  async function confirmar(n, l) {
    const c = pegar(n); if (c.indo || l.fim) return; c.indo = true; pintar(n);
    try {
      const r = await chamar('confirmar', { agente: n, lista: l.mudancas });
      l.feitos = r.feitos; l.fim = r.feitos.length ? (r.feitos.every(f => f.pedido) ? 'Mandei pro Claude. A resposta aparece aqui na ficha.' : 'Feito ✓') : 'Não mudei nada.';
      if (r.erros.length) diz(c, 'eu', r.erros.join(' '));
      if (c.item) c.vistos.push(c.item);
      c.indo = false; await abrir(n); atualiza();
    } catch (e) { diz(c, 'eu', e.message); c.indo = false; pintar(n); }
  }
  async function desfazer(n, l) {
    const c = pegar(n); if (c.indo) return; c.indo = true; pintar(n);
    try {
      const r = await chamar('desfazer', { agente: n, lista: l.feitos });
      if (r.ok) l.fim = 'Desfeito.'; l.feitos = null;
      if (r.erros.length) diz(c, 'eu', r.erros.join(' '));
      atualiza();
    } catch (e) { diz(c, 'eu', e.message); }
    c.indo = false; pintar(n);
  }
  const atualiza = () => fetch('https://ugc.laradam.com/api/escritorio', { mode: 'no-cors', cache: 'no-store' }).catch(() => {}).then(() => depois && depois()).catch(() => {});

  function pintar(n) {
    const cx = document.querySelector('.cv'); if (!cx || cx.dataset.n !== n) return;
    const c = pegar(n), velho = cx.querySelector('input'), rascunho = velho ? velho.value : (c.rascunho || ''), foco = velho && document.activeElement === velho;
    cx.replaceChildren();
    if (!c.aberto) { const b = el('button', 'btn f', MEXE.includes(n) ? 'Responder ' + n : 'Conversar com ' + n); b.onclick = () => abrir(n); cx.append(b); return; }
    const lista = el('div', 'cv-l'); lista.setAttribute('role', 'log'); lista.tabIndex = 0; lista.setAttribute('aria-label', 'Conversa com ' + n);
    c.linhas.forEach(l => {
      if (!l.mudancas) { lista.append(el('div', 'cv-b' + (l.de === 'lara' ? ' lara' : ''), l.texto)); return; }
      const k = el('div', 'cv-c'); k.append(el('b', '', l.fim || 'Posso mudar?'));
      const u = el('ul'); l.mudancas.forEach(m => u.append(el('li', '', m.rotulo))); k.append(u);
      const a = el('div', 'cv-a'), bt = (t, f, cl) => { const b = el('button', 'btn' + (cl ? ' f' : ''), t); b.disabled = c.indo; b.onclick = f; a.append(b); };
      if (!l.fim) { bt('Confirmar', () => confirmar(n, l), 1); bt('Não', () => { l.fim = 'Não mudei nada.'; diz(c, 'eu', 'Tudo bem. Como fica, então?'); pintar(n); cx.querySelector('input').focus(); }); }
      else if (l.feitos && l.feitos.length) bt('Desfazer', () => desfazer(n, l));
      if (a.children.length) k.append(a); lista.append(k);
    });
    if (c.indo) { const p = el('div', 'cv-b'), s = el('span', 'cv-p'); s.append(el('i'), el('i'), el('i')); s.setAttribute('aria-label', 'Pensando'); p.append(s); lista.append(p); }
    cx.append(lista);
    if (!c.indo && c.opcoes.length) { const o = el('div', 'cv-o'); c.opcoes.forEach(t => { const b = el('button', 'btn', t); b.onclick = () => falar(n, t); o.append(b); }); cx.append(o); }
    const f = el('form'), i = el('input'), e = el('button', 'btn f', 'Enviar');
    i.placeholder = 'Escreve ou dita aqui'; i.maxLength = 600; i.value = rascunho; i.setAttribute('aria-label', 'Responder ' + n); i.autocomplete = 'off'; i.oninput = () => { c.rascunho = i.value; }; e.disabled = c.indo;
    f.onsubmit = ev => { ev.preventDefault(); const t = i.value; if (!t.trim() || c.indo) return; i.value = ''; c.rascunho = ''; falar(n, t); };
    f.append(i, e); cx.append(f); lista.scrollTop = lista.scrollHeight; if (foco) i.focus({ preventScroll: true });
  }
  window.Conversa = { async desfazer(dados, ag, lista, aoMudar) { D = dados; depois = aoMudar; const r = await chamar('desfazer', { agente: ag, lista }); atualiza(); return r; }, async acao(dados, ag, lista, aoMudar) { D = dados; depois = aoMudar; const r = await chamar('confirmar', { agente: ag, lista }); atualiza(); return r; }, montar(det, n, dados, aoMudar, alvo) { D = dados; depois = aoMudar; const cx = el('div', 'cv'); cx.dataset.n = n; (alvo || det.querySelector('.fich > div')).append(cx); pintar(n); } };
})();
