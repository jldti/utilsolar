/* Painel de briefings (só o dono; o nginx pede senha em /painel/ e /api/admin/).
 * GET /api/admin/sessoes  e  GET /api/admin/sessao/:id  — ver sites/briefing-agente/CONTRATO.md.
 * Atualiza sozinho a cada 30 s. Sem dependências, nada inline.
 */
(function () {
  'use strict';
  var INTERVALO = 30000;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var negrito = function (t) { return esc(t).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>'); };
  var largo = function () { return window.matchMedia('(min-width: 900px)').matches; };

  var lista = [], filtro = 'todos', busca = '', atualId = '', detalhe = null, assinaturaLista = '', assinaturaDet = '';

  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  var IC = {
    resumo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.200 6.200L20.500 11l-6.300 1.800L12 19l-2.200-6.200L3.500 11l6.300-1.800Z"/></svg>',
    numeros: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
    pontos: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
    pend: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.400v.100"/></svg>',
    passos: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    temas: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6.500h11M9 12h11M9 17.500h11M4 6.500h.100M4 12h.100M4 17.500h.100"/></svg>',
    relogio: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    mic: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>'
  };
  var ST = { coberto: 'coberto', parcial: 'parcial', pendente: 'pendente' };
  var ST_T = { coberto: 'conversado', parcial: 'em parte', pendente: 'ainda não conversado' };

  /* ---------- datas ---------- */
  var hora = function (d) { return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  var diaCurto = function (d) { return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''); };
  function relativo(iso) {
    if (!iso) return '';
    var d = new Date(iso), s = (Date.now() - d) / 1000;
    if (s < 60) return 'agora';
    if (s < 3600) return 'há ' + Math.floor(s / 60) + ' min';
    if (s < 86400) return 'há ' + Math.floor(s / 3600) + ' h';
    if (s < 172800) return 'ontem, ' + hora(d);
    return diaCurto(d);
  }
  var completo = function (iso) { if (!iso) return ''; var d = new Date(iso); return diaCurto(d) + ', ' + hora(d); };
  function rotuloDia(d) {
    var h = new Date(); h.setHours(0, 0, 0, 0);
    var x = new Date(d); x.setHours(0, 0, 0, 0);
    var dif = Math.round((h - x) / 864e5);
    return dif === 0 ? 'Hoje' : dif === 1 ? 'Ontem' : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  }
  var iniciais = function (n) { var p = String(n || '?').trim().split(/\s+/); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };

  /* ---------- rede ---------- */
  async function pegar(caminho) {
    var r = await fetch(caminho, { credentials: 'same-origin', cache: 'no-store' });
    if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  function vivo(ok, texto) { $('vivo').classList.toggle('falha', !ok); $('vivo-t').textContent = texto; }

  async function atualizar(manual) {
    if (manual) { var b = $('atualizar'); b.classList.remove('girando'); void b.offsetWidth; b.classList.add('girando'); }
    try {
      var nova = await pegar('/api/admin/sessoes');
      var ass = JSON.stringify(nova);
      lista = Array.isArray(nova) ? nova : [];
      if (ass !== assinaturaLista) { assinaturaLista = ass; desenharLista(); } else tempos();
      $('erro-geral').hidden = true;
      if (!atualId && largo() && lista.length && !location.hash) { history.replaceState(null, '', '#/s/' + lista[0].id); rota(); }
      else if (atualId) await carregarDetalhe(atualId, true);
      vivo(true, 'Atualizado às ' + new Date().toLocaleTimeString('pt-BR'));
    } catch (e) {
      vivo(false, 'Sem conexão');
      $('erro-geral').textContent = e.status === 401 || e.status === 403 ? 'Acesso negado. Recarregue a página e informe a senha do painel.' : 'Não consegui atualizar os briefings (' + e.message + '). Tento de novo em 30 segundos.';
      $('erro-geral').hidden = false;
    }
  }

  /* ---------- lista ---------- */
  var seg = function (p) { return '<span class="seg" aria-hidden="true">' + ((p && p.temas) || []).map(function (t) { return '<i class="' + (ST[t.status] || 'pendente') + '"></i>'; }).join('') + '</span>'; };
  function filtrada() {
    var q = busca.trim().toLowerCase();
    return lista.filter(function (s) {
      if (filtro === 'andamento' && s.concluido) return false;
      if (filtro === 'concluido' && !s.concluido) return false;
      return !q || (s.nomeCliente + ' ' + s.cliente + ' ' + (s.resumo || '')).toLowerCase().indexOf(q) > -1;
    });
  }
  function desenharLista() {
    var feitos = lista.filter(function (s) { return s.concluido; }).length;
    $('n-todos').textContent = lista.length; $('n-andamento').textContent = lista.length - feitos; $('n-concluido').textContent = feitos;
    $('total').textContent = lista.length ? lista.length + (lista.length === 1 ? ' conversa' : ' conversas') : '';
    var vis = filtrada(), ul = $('itens');
    if (!vis.length) {
      ul.innerHTML = '<li class="nada">' + (lista.length ? '<strong>Nada por aqui</strong>Nenhum briefing bate com o filtro ou a busca.' : '<strong>Ainda não há briefings</strong>Quando uma cliente abrir o link, a conversa aparece aqui.') + '</li>';
      return;
    }
    ul.innerHTML = vis.map(function (s) {
      var p = s.progresso || {};
      return '<li><button type="button" class="item' + (s.concluido ? ' feito' : '') + '" data-id="' + esc(s.id) + '"' + (s.id === atualId ? ' aria-current="true"' : '') + '>' +
        '<span class="item-l1"><span class="inic" aria-hidden="true">' + esc(iniciais(s.nomeCliente)) + '</span>' +
        '<span class="item-n"><strong>' + esc(s.nomeCliente || s.cliente) + '</strong><span data-t="' + esc(s.atualizadoEm) + '">' + esc(relativo(s.atualizadoEm)) + '</span></span>' +
        '<span class="pill ' + (s.concluido ? 'concluido">Concluído' : 'andamento">Em andamento') + '</span></span>' +
        (s.resumo ? '<span class="item-r">' + esc(s.resumo) + '</span>' : '') +
        '<span class="item-l3">' + seg(p) + '<span>' + (p.cobertos || 0) + ' de ' + (p.total || 0) + ' temas</span><span class="dir">' + (s.mensagens || 0) + ' msgs</span></span>' +
        '</button></li>';
    }).join('');
  }
  function tempos() { Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) { el.textContent = relativo(el.getAttribute('data-t')); }); }
  $('itens').addEventListener('click', function (e) { var b = e.target.closest('.item'); if (b) location.hash = '#/s/' + b.getAttribute('data-id'); });
  $('busca').addEventListener('input', function () { busca = this.value; desenharLista(); });
  document.querySelector('.filtro').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    filtro = b.getAttribute('data-f');
    Array.prototype.forEach.call(this.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    desenharLista();
  });

  /* ---------- detalhe ---------- */
  var daLista = function (id) { return lista.filter(function (s) { return s.id === id; })[0] || {}; };
  async function carregarDetalhe(id, silencioso) {
    var d;
    try { d = await pegar('/api/admin/sessao/' + encodeURIComponent(id)); }
    catch (e) {
      if (id !== atualId) return;
      if (e.status === 404) { $('det').hidden = true; $('vazio').hidden = false; $('vazio').querySelector('p').innerHTML = '<strong>Briefing não encontrado</strong>Ele pode ter sido removido.'; return; }
      if (silencioso) throw e;
      $('erro-geral').textContent = 'Não consegui abrir este briefing (' + e.message + ').'; $('erro-geral').hidden = false;
      return;
    }
    if (id !== atualId) return;   // trocou de briefing enquanto carregava
    var ass = JSON.stringify(d);
    if (ass === assinaturaDet) { tempos(); return; }   // nada mudou: não mexe (os áudios continuam tocando)
    var primeira = !detalhe || detalhe.id !== d.id;
    assinaturaDet = ass; detalhe = d;
    desenharDetalhe(primeira);
  }
  function temasDe(d) {
    var b = (d.briefing && d.briefing.temas) || {};
    return ((d.progresso && d.progresso.temas) || []).map(function (t) {
      var x = b[t.id] || {};
      return { id: t.id, titulo: t.titulo, status: ST[x.status || t.status] || 'pendente', resumo: x.resumo || '' };
    });
  }
  /* Seções do documento, na ordem de um briefing profissional. Campo ausente é pulado. */
  var SECOES = [
    ['contexto_negocio', 'Contexto do negócio'], ['desafio', 'Desafio e oportunidade'], ['objetivos', 'Objetivos e metas'],
    ['publico_alvo', 'Público-alvo'], ['concorrencia_diferenciais', 'Concorrência e diferenciais'], ['marca_tom', 'Marca e tom de voz'],
    ['canais_historico', 'Canais e histórico'], ['escopo_esperado', 'Escopo esperado'], ['recursos', 'Investimento, prazos e decisão'],
    ['restricoes_riscos', 'Restrições e riscos']
  ];
  var tem = function (v) { return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== ''; };
  // "(estimativa)" no meio do texto ganha destaque
  var marcarEst = function (t) { return negrito(t).replace(/\((estimativa[^)]*)\)/gi, '<mark class="est">$1</mark>'); };
  var prosa = function (v) { return Array.isArray(v) ? '<ul class="pontos">' + v.map(function (x) { return '<li>' + marcarEst(x) + '</li>'; }).join('') + '</ul>' : String(v).split(/\n{2,}/).map(function (x) { return '<p>' + marcarEst(x.trim()) + '</p>'; }).join(''); };
  function documento(f) {
    var h = '', lis = function (a) { return (a || []).map(function (x) { return '<li>' + marcarEst(x) + '</li>'; }).join(''); };
    var selo = function (ok, sim, nao) { return '<span class="selo ' + (ok ? 'ok' : 'nao') + '">' + (ok ? IC.pontos : IC.pend) + (ok ? sim : nao) + '</span>'; };
    h += '<article class="cartao resumo"><h3 class="rot">' + IC.resumo + 'Resumo executivo</h3>' + (tem(f.resumo_executivo) ? '<p>' + negrito(f.resumo_executivo) + '</p>' : '') +
      (f.validado_pela_cliente != null || f.autorizou_uso != null ? '<p class="selos">' + selo(f.validado_pela_cliente, 'Validado pela cliente', 'Não validado pela cliente') + selo(f.autorizou_uso, 'Uso das respostas autorizado', 'Sem autorização de uso') + '</p>' : '') + '</article>';
    if (tem(f.numeros)) h += '<article class="cartao"><h3 class="rot">' + IC.numeros + 'Números-chave' + (f.numeros.some(function (x) { return x.estimativa; }) ? '<span class="rot-n"><mark class="est">estimativa</mark> número aproximado, dito pela cliente</span>' : '') + '</h3><dl class="numeros">' +
      f.numeros.map(function (x) { return '<div><dt>' + esc(x.rotulo) + '</dt><dd>' + esc(x.valor) + (x.estimativa ? '<mark class="est">estimativa</mark>' : '') + '</dd></div>'; }).join('') + '</dl></article>';
    var n = 0, corpo = '';
    SECOES.forEach(function (sec) {
      var k = sec[0], c = '';
      if (k === 'objetivos') {
        if (!tem(f.objetivos)) return;
        c = '<div class="tab"><table><thead><tr><th scope="col">Objetivo</th><th scope="col">Meta</th><th scope="col">Prazo</th><th scope="col">Ponto de partida</th></tr></thead><tbody>' +
          f.objetivos.map(function (o) { return '<tr><th scope="row">' + marcarEst(o.objetivo) + '</th><td data-r="Meta">' + marcarEst(o.meta) + '</td><td data-r="Prazo">' + marcarEst(o.prazo) + '</td><td data-r="Ponto de partida">' + marcarEst(o.ponto_de_partida) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      } else if (k === 'recursos') {
        var tres = [['Investimento', f.investimento], ['Prazos', f.prazos], ['Decisão e aprovação', f.decisao]].filter(function (x) { return tem(x[1]); });
        if (!tres.length) return;
        c = '<div class="trio">' + tres.map(function (x) { return '<div><h5>' + x[0] + '</h5>' + prosa(x[1]) + '</div>'; }).join('') + '</div>';
      } else { if (!tem(f[k])) return; c = prosa(f[k]); }
      corpo += '<section class="sec"><h4><span>' + (++n < 10 ? '0' : '') + n + '</span>' + sec[1] + '</h4>' + c + '</section>';
    });
    if (corpo) h += '<article class="cartao doc"><h3 class="rot">' + IC.temas + 'Documento de briefing</h3>' + corpo + '</article>';
    if (tem(f.pontos_chave)) h += '<article class="cartao"><h3 class="rot">' + IC.pontos + 'Pontos-chave</h3><ul class="pontos">' + lis(f.pontos_chave) + '</ul></article>';
    var pe = tem(f.pendencias), pa = tem(f.proximos_passos);
    if (pe || pa) h += '<div class="dupla">' +
      (pe ? '<article class="cartao"><h3 class="rot">' + IC.pend + 'Pendências</h3><ul class="pontos pend">' + lis(f.pendencias) + '</ul></article>' : '') +
      (pa ? '<article class="cartao"><h3 class="rot">' + IC.passos + 'Próximos passos</h3><ol class="passos">' + lis(f.proximos_passos) + '</ol></article>' : '') + '</div>';
    return h;
  }
  function desenharDetalhe(primeira) {
    var d = detalhe, m = Object.assign({}, daLista(d.id), d.iniciadoEm ? { iniciadoEm: d.iniciadoEm, atualizadoEm: d.atualizadoEm, nomeCliente: d.nomeCliente } : {}), fin = d.briefing && d.briefing.final;
    var nome = m.nomeCliente || d.nomeCliente || d.cliente;
    $('vazio').hidden = true; $('det').hidden = false;
    $('d-nome').textContent = nome;
    $('d-status').className = 'pill ' + (d.concluido ? 'concluido' : 'andamento');
    $('d-status').textContent = d.concluido ? 'Concluído' : 'Em andamento';
    var p = d.progresso || {};
    $('d-meta').innerHTML = [
      m.iniciadoEm ? 'Iniciado em <b>' + esc(completo(m.iniciadoEm)) + '</b>' : '',
      m.atualizadoEm ? 'Última atividade <b data-t="' + esc(m.atualizadoEm) + '">' + esc(relativo(m.atualizadoEm)) + '</b>' : '',
      '<b>' + (p.cobertos || 0) + ' de ' + (p.total || 0) + '</b> temas',
      d.custoUSD != null ? 'Custo de IA <b>US$ ' + Number(d.custoUSD).toFixed(2).replace('.', ',') + '</b>' : ''
    ].filter(Boolean).join(' · ');
    var n = (d.mensagens || []).length;
    $('n-msgs').textContent = n; $('n-msgs2').textContent = n;

    /* --- briefing: documento no formato de agência (finalizar_briefing do servidor) --- */
    var h = fin ? documento(fin) : '<p class="andando">' + IC.relogio + '<span><strong>Conversa em andamento.</strong> O documento de briefing (resumo, objetivos, público, escopo, investimento) é montado quando a cliente terminar e validar. Abaixo, o que já foi anotado em cada tema.</span></p>';
    var ts = temasDe(d);
    if (ts.length) h += '<article class="cartao"><h3 class="rot">' + IC.temas + (fin ? 'Anotações por tema' : 'Temas até agora') + '<span class="rot-n">' + ts.filter(function (t) { return t.status === 'coberto'; }).length + ' de ' + ts.length + ' cobertos</span></h3><ul class="temas">' + ts.map(function (t) {
      return '<li class="' + t.status + '"><span class="st">' + CHECK + '</span><h4>' + esc(t.titulo) + '<small>' + ST_T[t.status] + '</small></h4><p>' + (t.resumo ? marcarEst(t.resumo) : 'Sem anotações ainda.') + '</p></li>';
    }).join('') + '</ul></article>';
    var colB = $('col-briefing'), topoB = colB.scrollTop;
    colB.innerHTML = h;
    colB.scrollTop = primeira ? 0 : topoB;

    /* --- conversa --- */
    var colC = $('col-conversa'), noFim = colC.scrollHeight - colC.scrollTop - colC.clientHeight < 80, topoC = colC.scrollTop;
    var ultimo = '';
    $('msgs').innerHTML = (d.mensagens || []).map(function (x) {
      var q = x.em ? new Date(x.em) : null, sep = '', ag = x.autor === 'agente';
      if (q) { var r = rotuloDia(q); if (r !== ultimo) { ultimo = r; sep = '<div class="dia">' + esc(r) + '</div>'; } }
      return sep + '<div class="m ' + (ag ? 'agente' : 'cliente') + '"><div class="b">' + negrito(x.texto) + '</div>' +
        (x.audioUrl ? '<audio controls preload="none" src="' + esc(x.audioUrl) + '" aria-label="Áudio enviado pela cliente"></audio>' : '') +
        '<div class="q">' + (x.audio ? '<span class="a">' + IC.mic + 'áudio transcrito</span>' : '') + '<span>' + (ag ? 'Assistente' : 'Cliente') + (q ? ' · ' + hora(q) : '') + '</span></div></div>';
    }).join('');
    colC.scrollTop = primeira ? 0 : noFim ? colC.scrollHeight : topoC;
  }

  /* ---------- exportar ---------- */
  function markdown(comConversa) {
    var d = detalhe, m = Object.assign({}, daLista(d.id), d.iniciadoEm ? { iniciadoEm: d.iniciadoEm, atualizadoEm: d.atualizadoEm, nomeCliente: d.nomeCliente } : {}), fin = d.briefing && d.briefing.final, L = [];
    var limpo = function (t) { return String(t == null ? '' : t).trim(); };
    L.push('# Briefing — ' + (m.nomeCliente || d.cliente), '', 'Charge Plus TI e Marketing Digital', '');
    L.push('- **Situação:** ' + (d.concluido ? 'Concluído' : 'Em andamento'));
    if (m.iniciadoEm) L.push('- **Iniciado em:** ' + new Date(m.iniciadoEm).toLocaleString('pt-BR'));
    if (m.atualizadoEm) L.push('- **Última atividade:** ' + new Date(m.atualizadoEm).toLocaleString('pt-BR'));
    if (d.progresso) L.push('- **Temas cobertos:** ' + (d.progresso.cobertos || 0) + ' de ' + (d.progresso.total || 0));
    L.push('');
    var bloco = function (t, itens, num) { if (!itens || !itens.length) return; L.push('## ' + t, ''); itens.forEach(function (x, i) { L.push((num ? (i + 1) + '. ' : '- ') + limpo(x)); }); L.push(''); };
    if (fin) {
      if (fin.validado_pela_cliente != null) L.splice(L.length - 1, 0, '- **Validado pela cliente:** ' + (fin.validado_pela_cliente ? 'sim' : 'não'));
      if (fin.autorizou_uso != null) L.splice(L.length - 1, 0, '- **Uso das respostas autorizado:** ' + (fin.autorizou_uso ? 'sim' : 'não'));
      if (tem(fin.resumo_executivo)) L.push('## Resumo executivo', '', limpo(fin.resumo_executivo), '');
      if (tem(fin.numeros)) {
        L.push('## Números-chave', '', '| Indicador | Valor | Observação |', '|---|---|---|');
        fin.numeros.forEach(function (x) { L.push('| ' + limpo(x.rotulo) + ' | ' + limpo(x.valor) + ' | ' + (x.estimativa ? 'estimativa' : '') + ' |'); });
        L.push('');
      }
      var n = 0;
      SECOES.forEach(function (sec) {
        var k = sec[0], t = function () { return '## ' + (++n) + '. ' + sec[1]; };
        var txt = function (v) { return Array.isArray(v) ? v.map(function (x) { return '- ' + limpo(x); }).join('\n') : limpo(v); };
        if (k === 'objetivos') {
          if (!tem(fin.objetivos)) return;
          L.push(t(), '', '| Objetivo | Meta | Prazo | Ponto de partida |', '|---|---|---|---|');
          fin.objetivos.forEach(function (o) { L.push('| ' + [o.objetivo, o.meta, o.prazo, o.ponto_de_partida].map(limpo).join(' | ') + ' |'); });
          L.push('');
        } else if (k === 'recursos') {
          var tres = [['Investimento', fin.investimento], ['Prazos', fin.prazos], ['Decisão e aprovação', fin.decisao]].filter(function (x) { return tem(x[1]); });
          if (!tres.length) return;
          L.push(t(), '');
          tres.forEach(function (x) { L.push('**' + x[0] + ':** ' + txt(x[1]), ''); });
        } else if (tem(fin[k])) L.push(t(), '', txt(fin[k]), '');
      });
      bloco('Pontos-chave', fin.pontos_chave);
      bloco('Pendências', fin.pendencias);
      bloco('Próximos passos', fin.proximos_passos, true);
    }
    var ts = temasDe(d);
    if (ts.length) { L.push('## ' + (fin ? 'Anotações por tema' : 'Temas até agora'), ''); ts.forEach(function (t) { L.push('### ' + t.titulo + ' (' + ST_T[t.status] + ')', '', t.resumo || 'Sem anotações ainda.', ''); }); }
    if (comConversa && d.mensagens && d.mensagens.length) {
      L.push('## Conversa', '');
      d.mensagens.forEach(function (x) {
        var q = x.em ? new Date(x.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
        L.push('**' + (x.autor === 'agente' ? 'Assistente' : 'Cliente') + '**' + (q ? ' (' + q + (x.audio ? ', por áudio' : '') + ')' : '') + ':  ', limpo(x.texto), '');
      });
    }
    return L.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  var tT = 0;
  function torrada(t) { var el = $('torrada'); el.hidden = true; el.textContent = t; el.hidden = false; clearTimeout(tT); tT = setTimeout(function () { el.hidden = true; }, 2600); }
  $('copiar').addEventListener('click', async function () {
    if (!detalhe) return;
    var t = markdown(false);
    try { await navigator.clipboard.writeText(t); }
    catch (e) {
      var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
      document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* sem cópia */ } a.remove();
      if (!ok) return torrada('Não consegui copiar. Use “Baixar .md”.');
    }
    torrada('Resumo copiado.');
  });
  $('baixar').addEventListener('click', function () {
    if (!detalhe) return;
    var m = daLista(detalhe.id), dia = new Date(detalhe.atualizadoEm || m.atualizadoEm || Date.now()).toISOString().slice(0, 10);
    var url = URL.createObjectURL(new Blob([markdown(true)], { type: 'text/markdown;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url; a.download = 'briefing-' + detalhe.cliente + '-' + dia + '.md';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    torrada('Arquivo baixado.');
  });

  /* ---------- abas e rota ---------- */
  function aba(nome) {
    $('detalhe').setAttribute('data-aba', nome);
    Array.prototype.forEach.call(document.querySelectorAll('.abas [role=tab]'), function (x) { x.setAttribute('aria-selected', x.getAttribute('data-aba') === nome ? 'true' : 'false'); });
  }
  document.querySelector('.abas').addEventListener('click', function (e) { var b = e.target.closest('[data-aba]'); if (b) aba(b.getAttribute('data-aba')); });
  $('voltar').addEventListener('click', function () { location.hash = ''; });
  function rota() {
    var m = location.hash.match(/^#\/s\/([\w-]+)$/), id = m ? m[1] : '';
    $('painel').setAttribute('data-vista', id ? 'detalhe' : 'lista');
    if (id === atualId) return;
    atualId = id; detalhe = null; assinaturaDet = '';
    aba('briefing');
    Array.prototype.forEach.call(document.querySelectorAll('.item'), function (b) { if (b.getAttribute('data-id') === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (!id) { $('det').hidden = true; $('vazio').hidden = false; return; }
    carregarDetalhe(id);
  }
  window.addEventListener('hashchange', rota);

  /* ---------- ciclo ---------- */
  $('atualizar').addEventListener('click', function () { atualizar(true); });
  setInterval(function () { if (!document.hidden) atualizar(); }, INTERVALO);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) atualizar(); });
  rota();
  atualizar();
})();
