/* Instagram > Calendário: grade do mês com os posts da tabela conteudo_perfil (só o admin lê e escreve, pela RLS).
   Este repositório é público: nenhum texto de post fica aqui, tudo vem do banco na hora. */
(function () {
  if (!window.ADMIN_NOVO) return;
  var TZ = 'America/Sao_Paulo';
  var MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var SEM = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  var ST = [['pendente', 'Pendente'], ['gravado', 'Gravado'], ['editado', 'Editado'], ['agendado', 'Agendado'], ['postado', 'Postado']];
  var SERIES = [['claude', 'Claude'], ['dica', 'Dica'], ['aluna', 'Aluna'], ['bastidor', 'Bastidor']];
  var FORMATOS = ['Reels', 'Carrossel', 'Reels teste'];
  var hoje = function () { return new Date().toLocaleDateString('sv-SE', { timeZone: TZ }); };
  var iso = function (d) { return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
  var utc = function (s) { return new Date(s + 'T12:00:00Z'); };
  var soma = function (s, n) { var d = utc(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var ehCarrossel = function (f) { return /carross/i.test(f || ''); };
  var ICO = {
    reels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m10 8.5 5 3.5-5 3.5z"/></svg>',
    carrossel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="13" height="14" rx="3"/><path d="M19 7v10M22 9v6"/></svg>'
  };

  var mes = hoje().slice(0, 7), posts = [], arrastando = null, carregou = false;

  var css = el('style'); css.textContent = `
  .cx-p,.cx-p *,.cx-d,.cx-c{box-sizing:border-box}
  .cx-topo{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}
  .cx-topo h2{font-size:clamp(26px,3.4vw,36px);letter-spacing:-.035em;margin:0 8px 0 0;line-height:1.1;color:#141414}
  .cx-topo button{min-height:44px;min-width:44px;padding:0 16px;border-radius:99px;border:1px solid #D6D3C9;background:#fff;color:#141414;font-size:15px;font-weight:600;cursor:pointer}
  .cx-topo button:hover{background:#E6E3D8}.cx-topo .cx-seta{font-size:22px;padding:0;line-height:1}
  .cx-topo .cx-novo{margin-left:auto;background:#141414;border-color:#141414;color:#fff}.cx-topo .cx-novo:hover{background:#333}
  .cx-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:#55534E;margin-bottom:12px}.cx-leg span{display:inline-flex;align-items:center;gap:6px}
  .cx-dot{width:10px;height:10px;border-radius:99px;flex:none;background:#B9B5AA}
  .cx-st-pendente{--c:#B9B5AA}.cx-st-gravado,.cx-st-editado{--c:#CDBB6A}.cx-st-agendado{--c:#141414}.cx-st-postado{--c:#2E7D4F}
  .cx-dot[class*=cx-st-]{background:var(--c)}
  .cx-sem{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-bottom:6px;font-size:13px;font-weight:600;color:#55534E;padding:0 4px}
  .cx-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
  .cx-d{background:#fff;border:1px solid #D6D3C9;border-radius:14px;min-height:128px;padding:8px;display:flex;flex-direction:column;gap:5px;cursor:pointer;min-width:0;transition:background .15s}
  .cx-d:hover{background:#FAF9F5}.cx-d.fora{background:transparent;border-style:dashed}.cx-d.fora .cx-n{color:#9C988D}
  .cx-d.hoje{box-shadow:inset 0 0 0 2px #141414}.cx-d.hoje .cx-n b{background:#141414;color:#fff}
  .cx-d.alvo{background:#FDF6CF}
  .cx-n{font-size:14px;font-weight:600;color:#141414;display:flex;align-items:center;gap:6px}.cx-n b{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;border-radius:99px;padding:0 6px}.cx-n small{display:none;font-weight:500;color:#55534E;font-size:14px}
  .cx-c{display:flex;align-items:center;gap:6px;width:100%;text-align:left;background:#F1F0EA;border:0;border-left:4px solid var(--c);border-radius:8px;padding:7px 8px;font-size:13px;font-weight:500;color:#141414;cursor:grab;min-height:36px;min-width:0}
  .cx-c:hover{background:#E6E3D8}.cx-c svg{width:16px;height:16px;flex:none}.cx-c span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .cx-c.postado span{color:#55534E}.cx-c.arrasta{opacity:.4}
  .cx-vazio{font-size:13px;color:#9C988D;display:none}
  .cx-msg{background:#fff;border-radius:16px;padding:22px;font-size:16px;color:#55534E;max-width:60ch}
  .cx-fundo{position:fixed;inset:0;background:rgba(20,20,20,.35);z-index:80;display:flex;justify-content:flex-end}
  .cx-p{background:#F1F0EA;width:min(480px,100%);height:100%;overflow:auto;padding:24px;display:flex;flex-direction:column;gap:14px;box-shadow:-8px 0 30px rgba(0,0,0,.12)}
  .cx-p .cx-pt{display:flex;justify-content:space-between;align-items:center;gap:10px}.cx-p h3{margin:0;font-size:22px;letter-spacing:-.02em;color:#141414}
  .cx-p .cx-x{min-width:44px;min-height:44px;border-radius:99px;border:1px solid #D6D3C9;background:#fff;font-size:20px;cursor:pointer;color:#141414}
  .cx-p label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#55534E}
  .cx-p input,.cx-p select,.cx-p textarea{font-size:16px;padding:11px 12px;border:1px solid #D6D3C9;border-radius:14px;background:#fff;color:#141414;width:100%;min-width:0;font-weight:500}
  .cx-p textarea{resize:vertical;line-height:1.5}.cx-p .cx-l2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .cx-p .cx-st{font-weight:700}
  .cx-p .cx-link{color:#141414;font-weight:600;font-size:15px;display:inline-flex;align-items:center;min-height:44px}
  .cx-p .cx-cp{align-self:flex-start;min-height:40px;padding:0 16px;border-radius:99px;border:1px solid #D6D3C9;background:#fff;font-weight:600;font-size:14px;cursor:pointer;color:#141414}
  .cx-p .cx-bt{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}
  .cx-p .cx-bt button{min-height:48px;padding:0 22px;border-radius:99px;font-weight:600;font-size:15px;cursor:pointer;border:1px solid #141414;background:#141414;color:#fff;flex:1}
  .cx-p .cx-bt .cx-apaga{flex:0 0 auto;background:#fff;color:#141414;border-color:#D6D3C9}
  .cx-p .cx-ok{font-size:14px;color:#2E7D4F;font-weight:600;min-height:20px}.cx-p .cx-ok.erro{color:#9B2413}
  .cx-av{position:fixed;left:50%;transform:translateX(-50%);bottom:96px;background:#141414;color:#fff;border-radius:14px;padding:12px 18px;z-index:90;font-size:15px;max-width:calc(100vw - 32px)}
  @media(max-width:860px){
    .cx-sem{display:none}.cx-g{display:flex;flex-direction:column;gap:8px}
    .cx-d{min-height:0;padding:12px}.cx-d.fora{display:none}.cx-n{font-size:16px}.cx-n small{display:inline}
    .cx-c{font-size:15px;min-height:44px}.cx-vazio{display:block}
    .cx-topo .cx-novo{margin-left:0}
    .cx-p{padding:18px}.cx-p .cx-l2{grid-template-columns:1fr}
  }`;
  document.head.appendChild(css);

  function aviso(t) { var a = el('div', 'cx-av', t); a.setAttribute('role', 'status'); document.body.appendChild(a); setTimeout(function () { a.remove(); }, 3200); }

  function grade() {
    var ini = utc(mes + '-01'), dow = (ini.getUTCDay() + 6) % 7, primeiro = soma(mes + '-01', -dow);
    var ult = utc(mes + '-01'); ult.setUTCMonth(ult.getUTCMonth() + 1); ult.setUTCDate(0);
    var fimDow = (ult.getUTCDay() + 6) % 7, ultimo = soma(iso(ult), 6 - fimDow);
    return [primeiro, ultimo];
  }

  async function carrega() {
    var g = grade();
    var r = await sb.from('conteudo_perfil').select('id,data,serie,formato,titulo,gancho,legenda,takes_url,status').gte('data', g[0]).lte('data', g[1]).order('data').order('created_at');
    if (r.error) throw r.error;
    posts = r.data || [];
  }

  function chip(p) {
    var b = el('button', 'cx-c cx-st-' + (p.status || 'pendente') + (p.status === 'postado' ? ' postado' : ''));
    b.type = 'button'; b.draggable = true;
    var car = ehCarrossel(p.formato);
    b.innerHTML = car ? ICO.carrossel : ICO.reels;
    b.appendChild(el('span', '', p.titulo || 'Sem título'));
    var stl = (ST.find(function (s) { return s[0] === p.status; }) || ST[0])[1];
    b.title = (p.formato || '') + ' · ' + (p.titulo || '') + ' · ' + stl;
    b.setAttribute('aria-label', (car ? 'Carrossel' : (p.formato || 'Reels')) + ': ' + (p.titulo || 'Sem título') + ', ' + stl);
    b.onclick = function (e) { e.stopPropagation(); painel(p); };
    b.ondragstart = function (e) { arrastando = p; b.classList.add('arrasta'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', p.id); } catch (x) {} };
    b.ondragend = function () { b.classList.remove('arrasta'); arrastando = null; };
    return b;
  }

  function desenha() {
    var d = document.getElementById('tabCalendario'); d.textContent = '';
    var m = Number(mes.slice(5, 7)) - 1, a = mes.slice(0, 4), h = hoje();
    var topo = el('div', 'cx-topo');
    topo.appendChild(el('h2', '', MESES[m] + ' ' + a));
    var ant = el('button', 'cx-seta', '‹'); ant.type = 'button'; ant.setAttribute('aria-label', 'Mês anterior'); ant.onclick = function () { muda(-1); };
    var prox = el('button', 'cx-seta', '›'); prox.type = 'button'; prox.setAttribute('aria-label', 'Próximo mês'); prox.onclick = function () { muda(1); };
    var hj = el('button', '', 'Hoje'); hj.type = 'button'; hj.onclick = function () { mes = hoje().slice(0, 7); abrir(); };
    var nv = el('button', 'cx-novo', '+ Novo post'); nv.type = 'button'; nv.onclick = function () { painel(null, mes === h.slice(0, 7) ? h : mes + '-01'); };
    [ant, prox, hj, nv].forEach(function (x) { topo.appendChild(x); });
    d.appendChild(topo);

    var leg = el('div', 'cx-leg');
    [['pendente', 'Pendente'], ['gravado', 'Gravado ou editado'], ['agendado', 'Agendado'], ['postado', 'Postado']].forEach(function (s) { var x = el('span'); x.appendChild(el('i', 'cx-dot cx-st-' + s[0])); x.appendChild(document.createTextNode(s[1])); leg.appendChild(x); });
    var doMes = posts.filter(function (p) { return p.data.slice(0, 7) === mes; }).length;
    leg.appendChild(el('span', '', doMes + (doMes === 1 ? ' post no mês' : ' posts no mês')));
    d.appendChild(leg);

    var sem = el('div', 'cx-sem'); SEM.forEach(function (s) { sem.appendChild(el('div', '', s)); }); d.appendChild(sem);
    var g = el('div', 'cx-g'), lim = grade();
    for (var dia = lim[0]; dia <= lim[1]; dia = soma(dia, 1)) {
      (function (dia) {
        var c = el('div', 'cx-d' + (dia.slice(0, 7) !== mes ? ' fora' : '') + (dia === h ? ' hoje' : ''));
        c.setAttribute('role', 'button'); c.tabIndex = 0;
        var n = el('div', 'cx-n'); n.appendChild(el('b', '', String(Number(dia.slice(8))))); n.appendChild(el('small', '', SEM[(utc(dia).getUTCDay() + 6) % 7] + (dia === h ? ' · hoje' : '')));
        c.appendChild(n);
        var doDia = posts.filter(function (p) { return p.data === dia; });
        c.setAttribute('aria-label', 'Dia ' + Number(dia.slice(8)) + ', ' + doDia.length + ' posts. Clique pra criar um post');
        doDia.forEach(function (p) { c.appendChild(chip(p)); });
        if (!doDia.length) c.appendChild(el('span', 'cx-vazio', 'Sem post. Toque pra criar'));
        c.onclick = function () { painel(null, dia); };
        c.onkeydown = function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); painel(null, dia); } };
        c.ondragover = function (e) { if (!arrastando) return; e.preventDefault(); c.classList.add('alvo'); };
        c.ondragleave = function () { c.classList.remove('alvo'); };
        c.ondrop = function (e) { e.preventDefault(); c.classList.remove('alvo'); var p = arrastando; arrastando = null; if (p && p.data !== dia) move(p, dia); };
        g.appendChild(c);
      })(dia);
    }
    d.appendChild(g);
  }

  async function move(p, dia) {
    var antes = p.data; p.data = dia; desenha();
    var r = await sb.from('conteudo_perfil').update({ data: dia, updated_at: new Date().toISOString() }).eq('id', p.id);
    if (r.error) { p.data = antes; desenha(); aviso('Não consegui mudar a data. Tente de novo.'); }
    else aviso('Mudou pro dia ' + dia.slice(8) + '/' + dia.slice(5, 7));
  }

  function muda(n) { var d = utc(mes + '-01'); d.setUTCMonth(d.getUTCMonth() + n); mes = iso(d).slice(0, 7); abrir(); }

  function campo(rot, no) { var l = el('label', '', rot); l.appendChild(no); return l; }
  function opcoes(sel, lista, atual) {
    lista.forEach(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; var x = el('option', '', t); x.value = v; sel.appendChild(x); });
    if (atual && !lista.some(function (o) { return (Array.isArray(o) ? o[0] : o) === atual; })) { var x = el('option', '', atual); x.value = atual; sel.appendChild(x); }
    sel.value = atual || (Array.isArray(lista[0]) ? lista[0][0] : lista[0]);
  }

  function fecha() { var f = document.querySelector('.cx-fundo'); if (f) f.remove(); document.removeEventListener('keydown', esc); }
  function esc(e) { if (e.key === 'Escape') fecha(); }

  function painel(p, diaNovo) {
    fecha();
    var novo = !p;
    var f = el('div', 'cx-fundo'), pn = el('div', 'cx-p');
    pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-modal', 'true'); pn.setAttribute('aria-label', novo ? 'Novo post' : 'Editar post');
    f.onclick = function (e) { if (e.target === f) fecha(); };
    var t = el('div', 'cx-pt'); t.appendChild(el('h3', '', novo ? 'Novo post' : 'Post'));
    var x = el('button', 'cx-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar'); x.onclick = fecha; t.appendChild(x); pn.appendChild(t);

    var ok = el('div', 'cx-ok'); ok.setAttribute('role', 'status');
    var titulo = el('input'); titulo.value = novo ? '' : (p.titulo || ''); titulo.required = true;
    var data = el('input'); data.type = 'date'; data.value = novo ? diaNovo : p.data;
    var fmt = el('select'); opcoes(fmt, FORMATOS, novo ? 'Reels' : p.formato);
    var ser = el('select'); opcoes(ser, SERIES, novo ? 'dica' : p.serie);
    var gan = el('textarea'); gan.rows = 2; gan.value = novo ? '' : (p.gancho || '');
    var leg = el('textarea'); leg.rows = 9; leg.value = novo ? '' : (p.legenda || '');

    pn.appendChild(campo('Título', titulo));
    if (!novo) {
      var st = el('select', 'cx-st'); opcoes(st, ST, p.status || 'pendente');
      st.onchange = async function () {
        var antes = p.status; p.status = st.value; ok.className = 'cx-ok'; ok.textContent = 'Salvando…';
        var r = await sb.from('conteudo_perfil').update({ status: st.value, updated_at: new Date().toISOString() }).eq('id', p.id);
        if (r.error) { p.status = antes; st.value = antes; ok.className = 'cx-ok erro'; ok.textContent = 'Não consegui salvar o status. Tente de novo.'; }
        else { ok.textContent = 'Status salvo'; desenha(); }
      };
      pn.appendChild(campo('Status', st));
    }
    var l2 = el('div', 'cx-l2'); l2.appendChild(campo('Data', data)); l2.appendChild(campo('Formato', fmt)); pn.appendChild(l2);
    pn.appendChild(campo('Série', ser));
    pn.appendChild(campo('Gancho', gan));
    pn.appendChild(campo('Legenda', leg));
    var cp = el('button', 'cx-cp', 'Copiar legenda'); cp.type = 'button';
    cp.onclick = async function () { try { await navigator.clipboard.writeText(leg.value); cp.textContent = 'Copiada ✓'; } catch (e) { leg.select(); cp.textContent = 'Selecionei, é só copiar'; } setTimeout(function () { cp.textContent = 'Copiar legenda'; }, 2200); };
    pn.appendChild(cp);
    if (!novo && /^https?:\/\//.test(p.takes_url || '')) { var k = el('a', 'cx-link', 'Abrir os takes ↗'); k.href = p.takes_url; k.target = '_blank'; k.rel = 'noopener'; pn.appendChild(k); }

    var bt = el('div', 'cx-bt');
    var salva = el('button', '', novo ? 'Criar post' : 'Salvar'); salva.type = 'button';
    salva.onclick = async function () {
      if (!titulo.value.trim()) { ok.className = 'cx-ok erro'; ok.textContent = 'Coloque um título.'; titulo.focus(); return; }
      if (!data.value) { ok.className = 'cx-ok erro'; ok.textContent = 'Escolha a data.'; data.focus(); return; }
      var row = { titulo: titulo.value.trim(), data: data.value, formato: fmt.value, serie: ser.value, gancho: gan.value.trim() || null, legenda: leg.value.trim() || null };
      salva.disabled = true; ok.className = 'cx-ok'; ok.textContent = 'Salvando…';
      var r = novo ? await sb.from('conteudo_perfil').insert(Object.assign({ status: 'pendente' }, row))
                   : await sb.from('conteudo_perfil').update(Object.assign({ updated_at: new Date().toISOString() }, row)).eq('id', p.id);
      salva.disabled = false;
      if (r.error) { ok.className = 'cx-ok erro'; ok.textContent = 'Não consegui salvar. Tente de novo.'; return; }
      fecha(); aviso(novo ? 'Post criado' : 'Salvo');
      if (row.data.slice(0, 7) !== mes) mes = row.data.slice(0, 7);
      abrir();
    };
    bt.appendChild(salva);
    if (!novo) {
      var ap = el('button', 'cx-apaga', 'Apagar'); ap.type = 'button';
      ap.onclick = async function () {
        if (!confirm('Apagar este post do calendário? Não dá pra desfazer.')) return;
        var r = await sb.from('conteudo_perfil').delete().eq('id', p.id);
        if (r.error) { ok.className = 'cx-ok erro'; ok.textContent = 'Não consegui apagar. Tente de novo.'; return; }
        fecha(); aviso('Post apagado'); abrir();
      };
      bt.appendChild(ap);
    }
    pn.appendChild(bt); pn.appendChild(ok);
    f.appendChild(pn); document.body.appendChild(f);
    document.addEventListener('keydown', esc);
    (novo ? titulo : x).focus();
  }

  window.calAbrir = async function () {
    var d = document.getElementById('tabCalendario'); if (!d) return;
    if (!carregou) d.textContent = 'Carregando…';
    try { await carrega(); carregou = true; desenha(); }
    catch (e) { d.textContent = ''; d.appendChild(el('div', 'cx-msg', 'Não consegui carregar o calendário. Recarregue a página e tente de novo.')); }
  };
  function abrir() { window.calAbrir(); }
})();
