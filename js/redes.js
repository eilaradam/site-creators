/* Instagram > Redes: o que a cópia automática levou pro YouTube, TikTok e Pinterest.
   Contas vêm da função crosspost_status() (só admin, sem token); posts da tabela crosspost_posts (RLS admin).
   Repositório público: nenhum dado fica aqui, tudo vem do banco na hora. */
(function () {
  if (!window.ADMIN_NOVO) return;
  var REDES = [
    ['youtube', 'YouTube', '#C4302B', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="m10 9 5 3-5 3z" fill="#fff"/></svg>'],
    ['tiktok', 'TikTok', '#141414', '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.5 3c.3 2.2 1.6 3.6 3.8 3.8v3.1c-1.4.1-2.7-.3-3.8-1.1v5.9c0 3.4-2.5 5.6-5.6 5.6S5.3 18 5.3 14.8c0-3.3 2.8-5.7 6.3-5.3v3.2c-1.6-.4-3.1.6-3.1 2.1 0 1.3 1 2.3 2.4 2.3 1.4 0 2.4-.9 2.4-2.6V3z"/></svg>'],
    ['pinterest', 'Pinterest', '#B7081B', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path fill="#fff" d="M12.4 6C9 6 7.3 8.4 7.3 10.4c0 1.2.5 2.3 1.4 2.7.2.1.3 0 .4-.2l.1-.6c.1-.2 0-.3-.1-.5-.3-.3-.4-.8-.4-1.4 0-1.9 1.4-3.5 3.6-3.5 2 0 3 1.2 3 2.8 0 2.1-.9 3.9-2.3 3.9-.8 0-1.3-.6-1.2-1.4.2-.9.6-1.9.6-2.6 0-.6-.3-1.1-1-1.1-.8 0-1.4.8-1.4 1.9 0 .7.2 1.2.2 1.2l-1 4.1c-.3 1.2 0 2.7 0 2.8 0 .1.1.1.2 0 .1-.1 1-1.3 1.3-2.4l.5-2c.3.5 1 .9 1.8.9 2.4 0 4-2.2 4-5.1C17 8 15.1 6 12.4 6z"/></svg>']
  ];
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var dia = function (s) { return new Date(s).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }); };

  var css = el('style'); css.textContent = `
  .rd *{box-sizing:border-box}
  .rd h2{font-size:clamp(26px,3.4vw,36px);letter-spacing:-.035em;margin:0 0 6px;line-height:1.1;color:#141414}
  .rd .sub{color:#55534E;font-size:15px;margin:0 0 20px}
  .rd-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:28px}
  .rd-card{background:#fff;border:1px solid #D6D3C9;border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:10px;min-width:0}
  .rd-nome{display:flex;align-items:center;gap:10px;font-weight:700;font-size:17px;color:#141414}
  .rd-nome svg{width:28px;height:28px;flex:none}
  .rd-num{font-size:44px;font-weight:700;letter-spacing:-.04em;line-height:1;color:#141414;font-variant-numeric:tabular-nums}
  .rd-num small{font-size:14px;font-weight:500;letter-spacing:0;color:#55534E;margin-left:6px}
  .rd-st{display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:600;color:#141414}
  .rd-st i{width:10px;height:10px;border-radius:99px;flex:none;background:#B9B5AA}
  .rd-st.ok i{background:#2E7D4F}.rd-st.priv i{background:#CDBB6A}.rd-st.esp i{background:#B9B5AA}
  .rd-obs{font-size:13px;color:#55534E;line-height:1.4;margin:0}
  .rd h3{font-size:20px;letter-spacing:-.02em;margin:0 0 12px;color:#141414}
  .rd-lista{display:flex;flex-direction:column;gap:8px}
  .rd-item{background:#fff;border:1px solid #D6D3C9;border-radius:14px;padding:12px 14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
  .rd-item .q{flex:1 1 260px;min-width:0}
  .rd-item .q b{display:block;font-size:13px;color:#55534E;font-weight:600;margin-bottom:2px}
  .rd-item .q p{margin:0;font-size:15px;color:#141414;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .rd-chips{display:flex;gap:6px;flex-wrap:wrap}
  .rd-chip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border-radius:99px;border:1px solid #D6D3C9;font-size:13px;font-weight:600;color:#141414;background:#FAF9F5;text-decoration:none}
  .rd-chip svg{width:16px;height:16px}
  a.rd-chip:hover{background:#E6E3D8}
  .rd-chip.erro{background:#FBEAEA;border-color:#E9B8B8}.rd-chip.pulado{color:#9C988D}
  .rd-vazio{background:#fff;border:1px dashed #D6D3C9;border-radius:14px;padding:22px;color:#55534E;font-size:15px}
  `;
  document.head.appendChild(css);

  window.redesAbrir = async function () {
    var d = document.getElementById('tabRedes'); if (!d) return;
    d.textContent = 'Carregando…';
    var r1 = await sb.rpc('crosspost_status');
    var r2 = await sb.from('crosspost_posts').select('ig_media_id,rede,status,url,erro,legenda,ig_permalink,criado_em').order('criado_em', { ascending: false }).limit(150);
    if (r1.error || r2.error) { d.textContent = 'Não consegui carregar. Recarregue a página.'; return; }
    var contas = {}; (r1.data || []).forEach(function (c) { contas[c.rede] = c; });
    var posts = r2.data || [];
    d.textContent = '';
    var w = el('div', 'rd'); d.appendChild(w);
    w.appendChild(el('h2', '', 'Cópia pras redes'));
    w.appendChild(el('p', 'sub', 'Todo Reel novo do Instagram vai sozinho pras redes conectadas, uns 15 minutos depois de postar.'));

    var cards = el('div', 'rd-cards'); w.appendChild(cards);
    REDES.forEach(function (R) {
      var c = contas[R[0]], card = el('div', 'rd-card');
      var nome = el('div', 'rd-nome'); var ic = el('span'); ic.innerHTML = R[3]; ic.style.color = R[2]; ic.style.display = 'flex';
      nome.appendChild(ic); nome.appendChild(el('span', '', R[1])); card.appendChild(nome);
      var n = posts.filter(function (p) { return p.rede === R[0] && p.status === 'postado'; }).length;
      var num = el('div', 'rd-num', String(n)); num.appendChild(el('small', '', n === 1 ? 'post copiado' : 'posts copiados')); card.appendChild(num);
      var st, obs;
      if (!c) { st = ['esp', 'Esperando aprovação']; obs = R[0] === 'pinterest' ? 'O Pinterest está analisando o app. Quando aprovar, a gente conecta.' : 'Ainda não conectado.'; }
      else if (!c.ativo) { st = ['esp', 'Pausado']; obs = ''; }
      else if (R[0] === 'tiktok' && !c.publico) { st = ['priv', 'No ar, privado']; obs = 'Entra só pra você ver até o TikTok aprovar o app.'; }
      else if (R[0] === 'pinterest' && !c.publico) { st = ['priv', 'No ar, teste']; obs = 'Pins visíveis só pra você até o Pinterest liberar.'; }
      else { st = ['ok', 'No ar, público']; obs = ''; }
      var s = el('span', 'rd-st ' + st[0]); s.appendChild(el('i')); s.appendChild(el('span', '', st[1])); card.appendChild(s);
      if (c && c.canal) card.appendChild(el('p', 'rd-obs', 'Conta: ' + c.canal + ' · desde ' + dia(c.desde)));
      if (obs) card.appendChild(el('p', 'rd-obs', obs));
      cards.appendChild(card);
    });

    w.appendChild(el('h3', '', 'Últimos posts'));
    var lista = el('div', 'rd-lista'); w.appendChild(lista);
    var grupos = [], idx = {};
    posts.forEach(function (p) { if (!idx[p.ig_media_id]) { idx[p.ig_media_id] = { p: p, redes: [] }; grupos.push(idx[p.ig_media_id]); } idx[p.ig_media_id].redes.push(p); });
    if (!grupos.length) { lista.appendChild(el('div', 'rd-vazio', 'Nenhum post copiado ainda. O próximo Reel que você postar aparece aqui.')); return; }
    grupos.slice(0, 40).forEach(function (g) {
      var it = el('div', 'rd-item'), q = el('div', 'q');
      q.appendChild(el('b', '', dia(g.p.criado_em)));
      var leg = (g.p.legenda || '').split('\n').filter(function (l) { return l.trim() && !/^siga\s+@/i.test(l.trim()); })[0] || 'Sem legenda';
      q.appendChild(el('p', '', leg)); it.appendChild(q);
      var ch = el('div', 'rd-chips');
      if (/^https:\/\/(www\.)?instagram\.com\//.test(g.p.ig_permalink || '')) { var a0 = el('a', 'rd-chip', 'Instagram ↗'); a0.href = g.p.ig_permalink; a0.target = '_blank'; a0.rel = 'noopener'; ch.appendChild(a0); }
      REDES.forEach(function (R) {
        var x = g.redes.find(function (y) { return y.rede === R[0]; }); if (!x) return;
        var ok = x.status === 'postado', link = ok && /^https:\/\//.test(x.url || '') ? x.url.split(' ')[0] : '';
        var c = el(link ? 'a' : 'span', 'rd-chip' + (x.status === 'erro' ? ' erro' : x.status === 'pulado' ? ' pulado' : ''));
        var ic = el('span'); ic.innerHTML = R[3]; ic.style.color = R[2]; ic.style.display = 'flex'; c.appendChild(ic);
        var txt = ok ? (/privado/.test(x.url || '') ? 'Postado, privado' : 'Postado') : x.status === 'erro' ? 'Deu erro' : x.status === 'pulado' ? 'Não vai (carrossel)' : 'Enviando…';
        c.appendChild(el('span', '', txt + (link ? ' ↗' : '')));
        if (link) { c.href = link; c.target = '_blank'; c.rel = 'noopener'; }
        if (x.erro && x.status === 'erro') c.title = x.erro;
        ch.appendChild(c);
      });
      it.appendChild(ch); lista.appendChild(it);
    });
  };
})();
