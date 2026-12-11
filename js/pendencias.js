/* Publis > Seu Influencer: um card por campanha. Só desenho: os dados vêm da linha _seuinfluencer
   da tabela escritorio_agentes, que só o admin lê (este repositório é público). */
(function () {
  if (!window.ADMIN_NOVO) return;
  var G = [['comigo', 'Comigo', 'Eu (Lara)'], ['cobrar', 'Cobrar', 'Cobrar marca/suporte'], ['marca', 'Com a marca', 'Aguardando marca'], ['pagamento', 'Pagamento', 'Aguardando pagamento'], ['recebido', 'Recebido', 'Recebido']];
  var ST = ['', 'A faturar', 'A receber', 'Recebido'], P = ['Urgente', 'Alta', 'Normal'];
  var SEG = { comigo: [['marca', '✓ Feito']], cobrar: [['marca', '✓ Cobrei']], marca: [['comigo', 'Voltou pra mim'], ['pagamento', '✓ Marca aprovou']], pagamento: [['recebido', '✓ Caiu na conta']], recebido: [] };
  var D = null, aba = 'comigo', desfaz = null, salvando = false;
  var hoje = function () { return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); };
  var br = function (d) { return d ? d.slice(8) + '/' + d.slice(5, 7) : ''; };
  var reais = function (v) { return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var dias = function (d) { return Math.round((new Date(d + 'T12:00') - new Date(hoje() + 'T12:00')) / 864e5); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var prio = function (c) { if (c.grupo === 'recebido') return 'Normal'; if (c.prazo) { var n = dias(c.prazo); if (n <= 0) return 'Urgente'; if (n <= 7) return 'Alta'; } return c.prioridade || 'Normal'; };
  var quando = function (c) { if (!c.prazo) return 'Sem prazo'; var n = dias(c.prazo); return n < 0 ? 'Atrasado · era ' + br(c.prazo) : n === 0 ? 'Vence hoje' : n === 1 ? 'Amanhã' : 'Até ' + br(c.prazo); };
  var ordena = function (a, b) { return P.indexOf(prio(a)) - P.indexOf(prio(b)) || (a.prazo || '9999').localeCompare(b.prazo || '9999'); };

  var css = el('style'); css.textContent = `
  .pd-topo{display:grid;grid-template-columns:1.1fr 2fr;gap:14px;margin-bottom:22px}
  .pd-hoje{background:#141414;color:#fff;border-radius:20px;padding:22px 24px}.pd-hoje b{font-size:54px;line-height:1;letter-spacing:-.04em;display:block}.pd-hoje p{margin:6px 0 0;font-size:16px}.pd-hoje small{display:block;margin-top:8px;font-size:14px;color:#D6D3C9}
  .pd-din{background:#fff;border-radius:20px;padding:22px 24px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.pd-din span{font-size:14px;color:#55534E;display:block}.pd-din b{font-size:clamp(20px,2.4vw,30px);letter-spacing:-.03em;display:block;margin-top:4px}.pd-din p{grid-column:1/-1;margin:0;font-size:14px;color:#55534E}
  .pd-g{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:18px}.pd-g button{background:#fff;border:0;border-radius:16px;padding:14px 16px;text-align:left;cursor:pointer;color:#141414;font-size:15px;font-weight:600;min-height:44px}.pd-g button b{display:block;font-size:28px;letter-spacing:-.03em;line-height:1.1}.pd-g button.on{background:#FDF6CF;box-shadow:inset 0 0 0 2px #141414}
  .pd-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px;align-items:start}
  .pd-c{background:#fff;border-radius:18px;padding:18px 20px;display:flex;flex-direction:column;gap:10px}.pd-c .t{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}.pd-c h3{font-size:19px;letter-spacing:-.02em;margin:0;line-height:1.2}.pd-c h3 small{display:block;font-size:14px;font-weight:500;color:#55534E;letter-spacing:0;margin-top:2px}
  .pd-c .p{font-size:13px;font-weight:700;border-radius:99px;padding:5px 12px;background:#EFEDE5;color:#55534E}.pd-c .p.Urgente{background:#FBE3DE;color:#9B2413}.pd-c .p.Alta{background:#FDF6CF;color:#6B5300}.pd-c .q{font-size:14px;color:#55534E;font-weight:600}.pd-c .q.Urgente{color:#9B2413}
  .pd-c .a{font-size:16px;line-height:1.4;margin:0;font-weight:500}.pd-c .v{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px;color:#55534E}.pd-c .v b{font-size:18px;color:#141414}.pd-c .v button{background:none;border:0;text-decoration:underline;cursor:pointer;font-size:14px;color:#141414;padding:8px 0}
  .pd-c details{font-size:15px;line-height:1.5;color:#3D3B37}.pd-c summary{cursor:pointer;font-weight:600;font-size:14px;color:#55534E;padding:8px 0}.pd-c .ed{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.pd-c label{font-size:13px;color:#55534E;display:flex;flex-direction:column;gap:4px}.pd-c label.w{grid-column:1/-1}.pd-c input,.pd-c select,.pd-c textarea{font-size:16px;padding:9px 10px;border:1px solid #D6D3C9;border-radius:10px;background:#fff;color:#141414;width:100%;min-width:0}
  .pd-b{display:flex;gap:8px;flex-wrap:wrap}.pd-b button{flex:1;min-height:44px;border-radius:12px;border:1px solid #141414;background:#fff;color:#141414;font-weight:600;font-size:15px;cursor:pointer;padding:0 12px}.pd-b button:last-child{background:#141414;color:#fff}
  .pd-av{position:fixed;left:50%;transform:translateX(-50%);bottom:96px;background:#141414;color:#fff;border-radius:14px;padding:12px 18px;z-index:60;display:flex;gap:16px;align-items:center;font-size:15px;max-width:calc(100vw - 32px)}.pd-av button{background:none;border:0;color:#FDF6CF;font-weight:700;font-size:15px;cursor:pointer;min-height:44px}
  @media(max-width:860px){.pd-topo{grid-template-columns:1fr}.pd-g{display:flex;overflow-x:auto;margin-right:-16px}.pd-g button{flex:0 0 116px}.pd-din{padding:18px;gap:8px}.pd-din b{font-size:19px}}`;
  document.head.appendChild(css);

  async function ler() { var r = await sb.from('escritorio_agentes').select('dados').eq('id', '_seuinfluencer').maybeSingle(); if (r.error) throw r.error; return (r.data && r.data.dados) || { cards: [] }; }
  async function muda(id, f, aviso) {
    if (salvando) return; salvando = true;
    try {
      var d = await ler(), c = d.cards.find(function (x) { return x.id === id; }); if (!c) return;
      var antes = JSON.parse(JSON.stringify(c)); f(c);
      var r = await sb.from('escritorio_agentes').upsert({ id: '_seuinfluencer', dados: d, rodou_em: new Date().toISOString() }); if (r.error) throw r.error;
      D = d; desfaz = aviso ? { id: id, antes: antes, texto: aviso } : null; desenha();
    } catch (e) { alert('Não consegui salvar. Recarregue a página e tente de novo.'); }
    finally { salvando = false; }
  }
  function move(c, g) {
    c.grupo = g;
    if (g === 'marca') { c.prazo = null; c.prioridade = 'Normal'; c.acao = 'Aguardar o retorno da marca'; }
    if (g === 'comigo') { c.acao = 'Ver o que a marca pediu e responder'; c.prioridade = 'Alta'; }
    if (g === 'pagamento') { c.prazo = null; c.prioridade = 'Normal'; c.acao = 'Conferir se o pagamento caiu'; if (c.status !== 'Recebido' && !c.status) c.status = 'A faturar'; }
    if (g === 'recebido') { c.prazo = null; c.status = 'Recebido'; c.recebido_em = hoje(); c.acao = 'Pagamento recebido'; }
    c.historico = (c.historico || []).concat([hoje() + ' → ' + g]);
  }
  function card(c) {
    var a = el('article', 'pd-c'), t = el('div', 't'), pr = prio(c);
    t.appendChild(el('span', 'p ' + pr, pr)); t.appendChild(el('span', 'q ' + pr, c.grupo === 'recebido' && c.recebido_em ? 'Caiu em ' + br(c.recebido_em) : quando(c))); a.appendChild(t);
    var h = el('h3', '', c.nome); if (c.sub) h.appendChild(el('small', '', c.sub)); a.appendChild(h);
    a.appendChild(el('p', 'a', c.acao));
    var v = el('div', 'v');
    if (c.valor != null) { v.appendChild(el('b', '', reais(c.valor))); v.appendChild(el('span', '', c.status || 'status: conferir')); }
    else { v.appendChild(el('span', '', 'Valor: conferir na plataforma')); if (c.sugestao) { var s = el('button', '', 'anotado ' + reais(c.sugestao) + ' · usar'); s.type = 'button'; s.onclick = function () { muda(c.id, function (x) { x.valor = c.sugestao; if (!x.status) x.status = 'A faturar'; }); }; v.appendChild(s); } }
    a.appendChild(v);
    var d = el('details'), sm = el('summary', '', 'Contexto e ajustes'); d.appendChild(sm); d.appendChild(el('div', '', c.contexto));
    d.appendChild(el('div', '', 'Responsável: ' + G.find(function (g) { return g[0] === c.grupo; })[2]));
    var ed = el('div', 'ed'), campo = function (rot, inp, k, w, conv) { var l = el('label', w ? 'w' : '', rot); l.appendChild(inp); inp.onchange = function () { var x = conv ? conv(inp.value) : inp.value; if (x !== undefined) muda(c.id, function (y) { if (k === 'grupo') move(y, x); else { y[k] = x; if (k === 'valor' && x != null && !y.status) y.status = 'A faturar'; if (k === 'status') y.recebido_em = x === 'Recebido' ? hoje() : null; } }, k === 'grupo' ? c.nome + ' mudou de lugar' : ''); }; ed.appendChild(l); };
    var sel = function (ops, at) { var s = el('select'); ops.forEach(function (o) { var p = el('option', '', o[1]); p.value = o[0]; s.appendChild(p); }); s.value = at || ''; return s; };
    var iv = el('input'); iv.inputMode = 'decimal'; iv.value = c.valor != null ? String(c.valor).replace('.', ',') : ''; iv.placeholder = 'R$';
    campo('Valor', iv, 'valor', 0, function (x) { x = x.replace(/[R$\s]/g, ''); if (!x) return null; if (/,/.test(x)) x = x.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, ''); return isFinite(x) && +x >= 0 ? +x : undefined; });
    campo('Dinheiro', sel(ST.map(function (s) { return [s, s || 'Conferir']; }), c.status), 'status');
    var ip = el('input'); ip.type = 'date'; ip.value = c.prazo || ''; campo('Prazo', ip, 'prazo', 0, function (x) { return x || null; });
    campo('Grupo', sel(G.map(function (g) { return [g[0], g[1]]; }), c.grupo), 'grupo');
    var ia = el('textarea'); ia.rows = 2; ia.value = c.acao; campo('Próxima ação', ia, 'acao', 1, function (x) { return x.trim() || undefined; });
    d.appendChild(ed); a.appendChild(d);
    if (SEG[c.grupo].length) { var b = el('div', 'pd-b'); SEG[c.grupo].forEach(function (s) { var k = el('button', '', s[1]); k.type = 'button'; k.onclick = function () { var nome = G.find(function (g) { return g[0] === s[0]; })[1]; muda(c.id, function (x) { move(x, s[0]); }, c.nome + ' foi pra ' + nome); }; b.appendChild(k); }); a.appendChild(b); }
    return a;
  }
  function desenha() {
    var box = document.getElementById('tabPendencias'); box.textContent = '';
    var cs = D.cards, ativos = cs.filter(function (c) { return c.grupo !== 'recebido'; });
    var hj = ativos.filter(function (c) { return c.prazo === hoje(); }), at = ativos.filter(function (c) { return c.grupo === 'comigo' && c.prazo && c.prazo < hoje(); });
    var nomes = function (l) { return l.map(function (c) { return c.nome; }).join(', '); };
    var top = el('div', 'pd-topo'), h = el('div', 'pd-hoje'); h.appendChild(el('b', '', hj.length)); h.appendChild(el('p', '', hj.length ? (hj.length > 1 ? 'vencem hoje: ' : 'vence hoje: ') + nomes(hj) : 'nada vence hoje')); if (at.length) h.appendChild(el('small', '', at.length + (at.length > 1 ? ' atrasadas: ' : ' atrasada: ') + nomes(at))); top.appendChild(h);
    var din = el('div', 'pd-din'), soma = function (s) { return cs.reduce(function (n, c) { return n + (c.status === s && c.valor != null && (s !== 'Recebido' || (c.recebido_em || '').slice(0, 7) === hoje().slice(0, 7)) ? c.valor : 0); }, 0); };
    [['A faturar', 'A faturar'], ['A receber', 'A receber'], ['Recebido', 'Recebido no mês']].forEach(function (s) { var x = el('div'); x.appendChild(el('span', '', s[1])); x.appendChild(el('b', '', reais(soma(s[0])))); din.appendChild(x); });
    var fv = ativos.filter(function (c) { return c.valor == null || !c.status; }).length; if (fv) din.appendChild(el('p', '', fv + ' de ' + ativos.length + ' campanhas fora da soma: falta confirmar o valor')); top.appendChild(din); box.appendChild(top);
    var gs = el('div', 'pd-g'); G.forEach(function (g) { var b = el('button', aba === g[0] ? 'on' : ''); b.type = 'button'; b.appendChild(el('b', '', cs.filter(function (c) { return c.grupo === g[0]; }).length)); b.appendChild(document.createTextNode(g[1])); b.setAttribute('aria-pressed', aba === g[0]); b.onclick = function () { aba = g[0]; desenha(); }; gs.appendChild(b); }); box.appendChild(gs);
    var l = cs.filter(function (c) { return c.grupo === aba; }).sort(ordena), li = el('div', 'pd-l'); l.forEach(function (c) { li.appendChild(card(c)); }); if (!l.length) li.appendChild(el('div', 'nv-vazio', 'Nada por aqui.')); box.appendChild(li);
    if (desfaz) { var av = el('div', 'pd-av'); av.setAttribute('role', 'status'); av.appendChild(el('span', '', desfaz.texto)); var u = el('button', '', 'Desfazer'); u.type = 'button'; var z = desfaz; u.onclick = function () { muda(z.id, function (x) { Object.keys(x).forEach(function (k) { delete x[k]; }); Object.assign(x, z.antes); }); }; av.appendChild(u); box.appendChild(av); setTimeout(function () { if (desfaz === z) desfaz = null; av.remove(); }, 8000); }
  }
  window.pendenciasAbrir = async function () { var d = document.getElementById('tabPendencias'); if (!D) d.textContent = 'Carregando…'; try { D = await ler(); desenha(); } catch (e) { d.textContent = 'Não consegui carregar. Recarregue a página.'; } };
})();
