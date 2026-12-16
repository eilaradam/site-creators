/* ADMIN NOVO: padrão desde 10/12/2026; admin.html?antigo=1 abre o antigo. Reorganiza o menu em 6 áreas por cima das
   telas que já existem; nada do admin antigo muda. Carregado logo depois da barra lateral. */
(function () {
  if (/[?&]antigo=1/.test(location.search)) return;
  window.ADMIN_NOVO = true;
  document.documentElement.classList.add('nv');
  var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var AREAS = [
    ['inicio', 'Escritório', ic('<path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="M2.5 8v8l9.5 5 9.5-5V8"/><path d="M12 13v8"/>'), [['escritorio', 'Escritório']]],
    ['instagram', 'Instagram', ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'), [['calendario', 'Calendário'], ['redes', 'Redes'], ['instagram', 'Números'], ['referencias', 'Referências'], ['instagram', 'Automações', 'automacoes'], ['url', 'Pauta', 'https://ugc.laradam.com/rotina']]],
    ['publis', 'Publis', ic('<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>'), [['pendencias', 'Seu Influencer'], ['conteudos', 'Entregas e pagamentos'], ['marcas', 'Marcas'], ['disparo', 'Disparo de e-mail'], ['roteiros', 'Roteiros'], ['robo', 'Robô']]],
    ['cursos', 'Cursos', ic('<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.5V17c3 2.5 9 2.5 12 0v-5.5"/>'), [['edicaoclaude', 'Aula de edição'], ['imersao', 'Imersão e alunas']]],
    ['agencia', 'Agência', ic('<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/><path d="M17 4.5a4 4 0 0 1 0 7M22 21v-1a6 6 0 0 0-4-5.600"/>'), [['creators', 'Creators'], ['candidaturas', 'Campanhas'], ['triagem', 'Triagem']]],
    ['arquivo', 'Arquivo', ic('<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v11h14V9M10 13h4"/>'), [['portfolio', 'Portfólio'], ['bio', 'Link na bio'], ['objetivos', 'Objetivos'], ['vibeturma', 'Vibe da turma'], ['direct', 'Direct'], ['aulabonus', 'Aula bônus'], ['turmavivo', 'Turma ao vivo'], ['imersaoblack', 'Imersão Black'], ['admin', 'Site'], ['painel', 'Painel do dia'], ['carrossel', 'Carrossel'], ['url', 'Seguidores', 'seguidores/']]]
  ];
  var ultima = {}, area = AREAS[0];

  var st = document.createElement('link'); st.rel = 'stylesheet';
  st.href = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap'; document.head.appendChild(st);
  var css = document.createElement('style');
  css.textContent = `
  html.nv{--bege:#F1F0EA;--cream:#F1F0EA}
  html.nv *{font-family:'Be Vietnam Pro',system-ui,sans-serif}
  html.nv .sidebar{background:#F1F0EA;border:0;width:216px}
  html.nv .sidebar-nav,html.nv .sidebar-collapse,html.nv .sidebar-logo small{display:none}
  html.nv .sidebar-top{border:0;padding:26px 24px 18px}html.nv .sidebar-logo{font-size:21px;letter-spacing:-.03em}
  html.nv .sidebar-foot{border:0}
  .nv-nav{flex:1;display:flex;flex-direction:column;gap:4px;padding:8px 12px;overflow:auto}
  .nv-nav button{display:flex;align-items:center;gap:13px;min-height:50px;padding:0 16px;border:0;border-radius:14px;background:none;color:#55534E;font-size:16px;font-weight:600;cursor:pointer;text-align:left}
  .nv-nav svg{width:21px;height:21px;flex:none}
  .nv-nav button:hover{background:#E6E3D8;color:#141414}.nv-nav button.on{background:#141414;color:#fff}
  .nv-nav button[data-a=arquivo]{margin-top:auto}
  html.nv .topbar{position:static!important;border:0!important;box-shadow:none!important;background:none!important;backdrop-filter:none!important;overflow:visible;height:auto;background:none;border:0;padding:26px 24px 0;max-width:1400px;width:100%;margin:0 auto;min-height:0}
  html.nv .topbar-title{font-size:clamp(28px,4vw,40px);letter-spacing:-.035em;line-height:1.1}
  html.nv[data-aba=escritorio] .topbar{padding-top:0}html.nv[data-aba=escritorio] .topbar-title{display:none}
  .nv-abas{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:16px 24px 4px;max-width:1400px;width:100%;margin:0 auto}
  .nv-abas button,.nv-abas a{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:99px;border:1px solid #D6D3C9;background:none;color:#141414;font-size:15px;font-weight:600;cursor:pointer;text-decoration:none}
  .nv-abas button:hover,.nv-abas a:hover{background:#E6E3D8}.nv-abas button.on{background:#141414;border-color:#141414;color:#fff}
  html.nv[data-aba=escritorio] #escritorioFrame{height:calc(100dvh - 72px)!important}
  html.nv .capa,html.nv .ds-capa{background:none;box-shadow:none;border-radius:0;padding:0;color:#141414;overflow:visible}
  html.nv .capa::after,html.nv .ds-capa::after,html.nv .ds-capa::before,html.nv .capa-mark,html.nv .ds-capa .mark,html.nv .capa h2,html.nv .ds-capa h2,html.nv .ds-chips{display:none}
  html.nv .capa .sub,html.nv .ds-capa p{color:#55534E;font-size:15px;max-width:70ch;margin:0}html.nv .capa .sub a{color:#141414}
  html.nv .ds-capa .num b{color:#141414}html.nv .ds-capa .num span{color:#55534E;letter-spacing:0;text-transform:none;font-size:13px}
  html.nv .capa-abas{border:0;margin-top:12px;padding:0}
  html.nv .capa .ig-hchip,html.nv .capa-abas button,html.nv .capa .subnav-btn,html.nv .capa .bio-subbtn,html.nv .capa .admin-subtab-btn,html.nv .capa .pf-range-btn{background:#fff;border:1px solid #D6D3C9;color:#141414}
  html.nv .capa-abas button.active,html.nv .capa .bio-subbtn.active,html.nv .capa .admin-subtab-btn.active,html.nv .capa .pf-range-btn.active{background:#141414;border-color:#141414;color:#fff}
  html.nv .capa-abas button:not(.active){color:#141414!important}html.nv .capa-abas .ig-subtab-btn[data-ig-sub=automacoes]{display:none}
  html.nv .subnav,html.nv .capa .capa-abas:has(.subnav-btn){display:none!important}
  html.nv .dashboard{padding-top:20px}html.nv #tabEscritorio{padding:0}
  .nv-volta{display:block;text-align:center;font-size:14px;color:#55534E;padding:10px}
  .nv-ref{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:14px}
  .nv-ref article{background:#fff;border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:10px}
  .nv-ref p{font-size:15px;line-height:1.5;color:#55534E;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
  .nv-ref .q{display:flex;justify-content:space-between;font-size:14px;color:#55534E}.nv-ref .q b{color:#141414}
  .nv-ref .n{background:#FDF6CF;color:#141414;border-radius:10px;padding:8px 12px;display:block}
  .nv-ref a{margin-top:auto;display:inline-flex;align-items:center;min-height:44px;font-weight:600;color:#141414}
  .nv-vazio{background:#fff;border-radius:16px;padding:28px;font-size:16px;color:#55534E;max-width:60ch}
  html.nv :focus-visible{outline:3px solid #141414;outline-offset:2px}
  @media(min-width:861px){html.nv .topbar-burger{display:none}}
  @media(max-width:860px){
    html.nv .sidebar{transform:none;top:auto;bottom:0;width:100%;height:auto;flex-direction:row;background:#fff;border-top:1px solid #D6D3C9;padding-bottom:env(safe-area-inset-bottom)}
    html.nv .sidebar-top,html.nv .sidebar-foot,html.nv .topbar-burger{display:none}
    .nv-nav{flex-direction:row;padding:6px;gap:0}.nv-nav button{flex:1 1 0;flex-direction:column;justify-content:center;gap:3px;padding:0;min-height:54px;font-size:11px;border-radius:10px}
    .nv-nav button[data-a=arquivo]{margin:0}
    html.nv .app-main{padding-bottom:84px}html.nv .topbar,.nv-abas{padding-left:16px;padding-right:16px}
    html.nv[data-aba=escritorio] #escritorioFrame{height:calc(100dvh - 146px)!important}
  }`;
  document.head.appendChild(css);

  var barra = document.querySelector('.sidebar-nav');
  var nav = document.createElement('nav'); nav.className = 'nv-nav'; nav.setAttribute('aria-label', 'Áreas');
  nav.innerHTML = AREAS.map(function (a) { return '<button type="button" data-a="' + a[0] + '">' + a[2] + '<span>' + a[1] + '</span></button>'; }).join('');
  barra.after(nav);
  /* aba nova: precisa existir antes do script principal registrar os cliques */
  var fake = document.createElement('button'); fake.className = 'tab'; fake.type = 'button'; fake.hidden = true; fake.dataset.tab = 'referencias'; barra.appendChild(fake);
  var fake2 = fake.cloneNode(); fake2.dataset.tab = 'pendencias'; barra.appendChild(fake2);
  var fake3 = fake.cloneNode(); fake3.dataset.tab = 'calendario'; barra.appendChild(fake3);
  var fake4 = fake.cloneNode(); fake4.dataset.tab = 'redes'; barra.appendChild(fake4);
  var volta = document.createElement('a'); volta.href = 'admin.html?antigo=1'; volta.className = 'nv-volta'; volta.textContent = 'Ver o antigo';
  document.querySelector('.sidebar-foot').appendChild(volta);

  function acha(t, jump) {
    var l = [].slice.call(document.querySelectorAll('.tab[data-tab="' + t + '"]'));
    return l.find(function (b) { return (b.dataset.igJump || '') === (jump || ''); }) || l[0];
  }
  function abre(a, it) { area = a; ultima[a[0]] = it; var b = acha(it[0], it[2]); if (b) b.click(); if (it[0] === 'instagram' && !it[2] && window.igSetSub) setTimeout(function () { try { igSetSub('visao'); } catch (e) {} }, 0); marca(it); window.scrollTo(0, 0); }
  function marca(it) {
    nav.querySelectorAll('button').forEach(function (b) { var on = b.dataset.a === area[0]; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var box = document.querySelector('.nv-abas'); box.innerHTML = '';
    box.style.display = area[3].length > 1 ? '' : 'none';
    area[3].forEach(function (x) {
      var el;
      if (x[0] === 'url') { el = document.createElement('a'); el.href = x[2]; el.target = '_blank'; el.rel = 'noopener'; el.textContent = x[1] + ' ↗'; }
      else { el = document.createElement('button'); el.type = 'button'; el.textContent = x[1]; el.className = x === it ? 'on' : ''; el.onclick = function () { abre(area, x); }; }
      box.appendChild(el);
    });
    document.documentElement.dataset.aba = it[0];
    document.getElementById('pageTitle').textContent = it[1];
    var r = document.getElementById('tabReferencias'); if (r) r.classList.toggle('show', it[0] === 'referencias');
    if (it[0] === 'referencias') refs();
    var pd = document.getElementById('tabPendencias'); if (pd) pd.classList.toggle('show', it[0] === 'pendencias');
    if (it[0] === 'pendencias' && window.pendenciasAbrir) pendenciasAbrir();
    var cl = document.getElementById('tabCalendario'); if (cl) cl.classList.toggle('show', it[0] === 'calendario');
    if (it[0] === 'calendario' && window.calAbrir) calAbrir();
    var rd = document.getElementById('tabRedes'); if (rd) rd.classList.toggle('show', it[0] === 'redes');
    if (it[0] === 'redes' && window.redesAbrir) redesAbrir();
  }
  nav.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var a = AREAS.find(function (x) { return x[0] === b.dataset.a; }); abre(a, ultima[a[0]] || a[3][0]); };
  /* cliques que nascem nas próprias telas (atalhos internos) também acendem a área certa */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tab'); if (!b) return;
    var t = b.dataset.tab, j = b.dataset.igJump || '';
    for (var i = 0; i < AREAS.length; i++) { var it = AREAS[i][3].find(function (x) { return x[0] === t && (x[2] || '') === j; }); if (it) { area = AREAS[i]; ultima[area[0]] = it; return marca(it); } }
  });
  document.addEventListener('DOMContentLoaded', function () {
    /* abas que a Lara não usa: escondidas aqui, seguem no admin antigo */
    ['ideias', 'pendentes', 'sorteio'].forEach(function (k) { var b = document.querySelector('.ig-subtab-btn[data-ig-sub="' + k + '"]'); if (b) b.style.display = 'none'; });
    var ab = document.createElement('div'); ab.className = 'nv-abas'; document.querySelector('.topbar').after(ab);
    var d = document.createElement('div'); d.className = 'dashboard'; d.id = 'tabReferencias'; document.querySelector('.app-content').appendChild(d);
    var pd = document.createElement('div'); pd.className = 'dashboard'; pd.id = 'tabPendencias'; document.querySelector('.app-content').appendChild(pd);
    var cl = document.createElement('div'); cl.className = 'dashboard'; cl.id = 'tabCalendario'; document.querySelector('.app-content').appendChild(cl);
    var rd = document.createElement('div'); rd.className = 'dashboard'; rd.id = 'tabRedes'; document.querySelector('.app-content').appendChild(rd);
  });

  async function refs() {
    var d = document.getElementById('tabReferencias'); d.textContent = 'Carregando…';
    var r = await sb.from('escritorio_agentes').select('id,dados,rodou_em').like('id', '\\_salvo:%').order('rodou_em', { ascending: false }).limit(200);
    if (r.error) { d.textContent = 'Não consegui carregar. Recarregue a página.'; return; }
    d.textContent = '';
    var mk = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    if (!r.data.length) { d.appendChild(mk('div', 'nv-vazio', 'Nenhuma referência ainda. Compartilhe um post com o @meumanager pelo direct e ele aparece aqui.')); return; }
    var g = mk('div', 'nv-ref');
    r.data.forEach(function (l) {
      var x = l.dados || {}, a = mk('article'), q = mk('div', 'q');
      q.appendChild(mk('b', '', x.quem || 'Lara')); q.appendChild(mk('span', '', new Date(x.quando || l.rodou_em).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }))); a.appendChild(q);
      if (x.nota) a.appendChild(mk('span', 'n', x.nota));
      a.appendChild(mk('p', '', x.titulo || 'Sem legenda'));
      if (/^https:\/\/(www\.)?instagram\.com\//.test(x.url || '')) { var k = mk('a', '', 'Ver no Instagram ↗'); k.href = x.url; k.target = '_blank'; k.rel = 'noopener'; a.appendChild(k); }
      g.appendChild(a);
    });
    d.appendChild(g);
  }
})();
