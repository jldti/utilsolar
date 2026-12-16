/* Briefing em conversa: a cliente fala com a assistente (texto ou áudio).
 * API: ver sites/briefing-agente/CONTRATO.md. Tudo em caminho relativo à origem (/api/...).
 * Visual único da Charge Plus TI e Marketing Digital; da cliente entram só o nome e o logo (marca.logo).
 * Sem dependências, sem nada inline (CSP script-src 'self').
 */
(function () {
  'use strict';

  /* ---------- ajustes ---------- */
  var SUPORTE_WHATSAPP = '5561998307744';   // Charge Plus (ajuda). Vazio = some o link.
  var LIMITE_TEXTO = 4000;                  // contrato: texto ≤ 4000
  var LIMITE_AUDIO_S = 300;                 // contrato: ~5 min
  var LIMITE_AUDIO_BYTES = 10 * 1024 * 1024;
  var SEGURAR_MS = 700;                     // acima disso, soltar o microfone encerra a gravação

  var $ = function (id) { return document.getElementById(id); };
  var todos = function (sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); };
  var raiz = document.documentElement;
  var guarda = {
    ler: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    por: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* modo privado */ } },
    tirar: function (k) { try { localStorage.removeItem(k); } catch (e) { /* idem */ } }
  };

  var slug = '';
  var cliente = null;
  var sessao = null;
  var ocupado = false;      // há resposta do agente em andamento

  /* ================= personalização da cliente (nome e logo; cores e fontes não mudam) ================= */
  function aplicarCliente(c) {
    var m = c.marca || {};
    document.title = 'Briefing de ' + c.nome + ' · Charge Plus';
    todos('.nome-cli', function (el) { el.textContent = c.nome; });
    todos('.logo-cli', function (img) {
      if (!m.logo) { img.hidden = true; return; }
      img.onerror = function () { img.hidden = true; };
      img.onload = function () { img.hidden = false; };
      if (img.getAttribute('src') !== m.logo) img.src = m.logo; else img.hidden = false;
    });
    $('ab-titulo').textContent = c.titulo || 'Vamos conversar';
    $('ab-sub').textContent = c.subtitulo || '';
    $('ld-seg').textContent = c.segmento || '';
    $('fim-nome').textContent = c.nome || 'o seu negócio';
    ajuda('Olá! Estou no briefing (' + c.nome + ') e preciso de ajuda.');
  }
  function ajuda(texto) {
    if (!SUPORTE_WHATSAPP) return;
    todos('.ajuda', function (a) {
      a.href = 'https://wa.me/' + SUPORTE_WHATSAPP + (texto ? '?text=' + encodeURIComponent(texto) : '');
      a.hidden = false;
    });
  }

  /* ================= telas ================= */
  var TELAS = ['abertura', 'conversa', 'fim', 'sem-link'];
  function mostrar(id) {
    document.body.classList.remove('carregando');
    TELAS.forEach(function (t) { $(t).hidden = t !== id; });
    if (id === 'conversa') { medirCompor(); irAoFim(true); } else window.scrollTo(0, 0);
  }
  function semLink(motivo) {
    if (motivo === 'rede') {
      $('sl-t').textContent = 'Não consegui abrir agora';
      $('sl-p').textContent = 'Parece que a internet falhou. Confira a conexão e tente de novo.';
    }
    ajuda('');
    mostrar('sem-link');
  }

  /* ================= API ================= */
  function api(caminho, opcoes) {
    return fetch(caminho, Object.assign({ credentials: 'same-origin', cache: 'no-store' }, opcoes || {}));
  }
  function lerSlug() {
    var m = location.pathname.match(/^\/c\/([^/]+)\/?$/);
    var s = m ? decodeURIComponent(m[1]) : (new URLSearchParams(location.search).get('c') || '');
    s = s.toLowerCase();
    return /^[a-z0-9-]+$/.test(s) ? s : '';
  }

  async function iniciar() {
    slug = lerSlug();
    if (!slug) return semLink();
    try {
      var r = await api('/api/cliente/' + slug);
      if (r.status === 404) return semLink();
      if (!r.ok) throw new Error('cliente ' + r.status);
      cliente = await r.json();
    } catch (e) { return semLink('rede'); }
    aplicarCliente(cliente);
    progresso({ cobertos: 0, total: (cliente.temas || []).length, temas: (cliente.temas || []).map(function (t) { return { id: t.id, titulo: t.titulo, status: 'pendente' }; }) });

    var id = guarda.ler('briefing-sessao:' + slug);
    if (id) {
      try {
        var rs = await api('/api/sessao/' + encodeURIComponent(id));
        if (rs.status === 404) guarda.tirar('briefing-sessao:' + slug);   // sessão sumiu: começa nova
        else if (rs.ok) sessao = await rs.json();
        else throw new Error('sessao ' + rs.status);
      } catch (e) { return semLink('rede'); }
    }
    if (sessao && sessao.mensagens && sessao.mensagens.length) {
      abrirConversa(true);
      if (sessao.concluido) concluir(true);
    } else mostrar('abertura');
  }

  async function comecar(botao, porVoz) {
    if (botao.getAttribute('aria-busy') === 'true') return;
    botao.setAttribute('aria-busy', 'true'); $('ab-erro').hidden = true;
    if (vozLigada || porVoz) destravarAudio();
    // no modo voz o microfone é pedido já, dentro do toque
    var mic = porVoz ? await abrirMicrofone() : null;
    try {
      if (!sessao) {
        var r = await api('/api/sessao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cliente: slug }) });
        if (!r.ok) throw new Error('sessao ' + r.status);
        sessao = await r.json();
        guarda.por('briefing-sessao:' + slug, sessao.id);
      }
      abrirConversa(false);
      if (mic && mic.stream) { entrarVoz(mic.stream); conversar({ texto: '', inicio: true }, false, ganchosVoz()); }
      else { conversar({ texto: '', inicio: true }); if (mic && mic.erro) aviso(mic.erro); }
    } catch (e) {
      if (mic && mic.stream) mic.stream.getTracks().forEach(function (t) { t.stop(); });
      $('ab-erro').textContent = 'Não consegui começar agora. Confira a internet e toque de novo.';
      $('ab-erro').hidden = false;
    }
    botao.removeAttribute('aria-busy');
  }
  $('comecar').addEventListener('click', function () { comecar(this, false); });
  $('comecar-voz').addEventListener('click', function () { comecar(this, true); });
  $('sl-de-novo').addEventListener('click', function () { location.reload(); });

  /* ================= progresso ================= */
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  var ROTULO = { coberto: 'já conversamos', parcial: 'falamos um pouco', pendente: 'ainda vamos falar' };
  /* Com muitos temas (briefing de agência tem 11 de base + os da cliente), a lista é agrupada em fases.
   * O servidor manda só a lista; o agrupamento é daqui. Tema que não é da base cai em "No dia a dia". */
  var FASES = [
    { nome: 'Seu negócio', ids: ['negocio', 'problema', 'objetivos'] },
    { nome: 'Clientes e mercado', ids: ['publico', 'mercado', 'marca', 'canais'] },
    { nome: 'O projeto', ids: ['escopo', 'recursos', 'decisao', 'restricoes'] },
    { nome: 'No dia a dia', ids: null }
  ];
  function agrupar(temas) {
    var um = [{ nome: '', temas: temas }];
    if (temas.length <= 7) return um;
    var usado = {};
    var g = FASES.map(function (f) { return { nome: f.nome, temas: f.ids ? temas.filter(function (t) { return f.ids.indexOf(t.id) > -1; }) : [] }; });
    g.forEach(function (x) { x.temas.forEach(function (t) { usado[t.id] = 1; }); });
    g[g.length - 1].temas = temas.filter(function (t) { return !usado[t.id]; });
    g = g.filter(function (x) { return x.temas.length; });
    return g.length > 1 ? g : um;
  }
  var CHEV = '<svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function montarFases(el, grupos) {
    el.textContent = '';
    grupos.forEach(function (g) {
      var ol = document.createElement('ol'); ol.className = 'temas';
      g.temas.forEach(function (t) {
        var li = document.createElement('li'); li.setAttribute('data-id', t.id);
        li.innerHTML = '<span class="st">' + CHECK + '</span><span class="tt"></span><span class="sr"></span>';
        li.querySelector('.tt').textContent = t.titulo;
        ol.appendChild(li);
      });
      if (!g.nome) { el.appendChild(ol); return; }
      var d = document.createElement('details'); d.className = 'fase';
      d.innerHTML = '<summary><span class="anel">' + CHECK + '</span><span class="fn"></span><span class="fc"></span>' + CHEV + '</summary>';
      d.querySelector('.fn').textContent = g.nome;
      d.querySelector('summary').addEventListener('click', function () { d.setAttribute('data-manual', '1'); });
      d.appendChild(ol); el.appendChild(d);
    });
  }
  function progresso(p) {
    if (!p || !Array.isArray(p.temas)) return;
    if (sessao) sessao.progresso = p;
    var st = function (t) { return ROTULO[t.status] ? t.status : 'pendente'; };
    var total = p.total || p.temas.length, feitos = p.cobertos != null ? p.cobertos : p.temas.filter(function (t) { return st(t) === 'coberto'; }).length;
    var grupos = agrupar(p.temas), chave = p.temas.map(function (t) { return t.id; }).join(',');
    var peso = function (g) { return g.temas.reduce(function (a, t) { return a + (st(t) === 'coberto' ? 1 : st(t) === 'parcial' ? .5 : 0); }, 0) / g.temas.length; };
    // barra do topo: um trecho por fase (ou por tema, quando são poucos)
    var trechos = grupos.length > 1 ? grupos.map(peso) : p.temas.map(function (t) { return st(t) === 'coberto' ? 1 : st(t) === 'parcial' ? .5 : 0; });
    $('prog-seg').innerHTML = trechos.map(function (x) { return '<i><b style="width:' + Math.round(x * 100) + '%"></b></i>'; }).join('');
    $('prog-t').textContent = feitos + '/' + total;
    $('ld-cont').textContent = feitos + ' de ' + total;
    $('prog').setAttribute('aria-label', 'Andamento: ' + feitos + ' de ' + total + ' assuntos conversados. Toque para ver a lista.');
    var ativa = -1;
    grupos.forEach(function (g, i) { if (ativa < 0 && g.temas.some(function (t) { return st(t) !== 'coberto'; })) ativa = i; });
    ['ld-temas', 'tp-temas'].forEach(function (id) {
      var el = $(id);
      if (el.getAttribute('data-chave') !== chave) { montarFases(el, grupos); el.setAttribute('data-chave', chave); }
      p.temas.forEach(function (t) {
        var li = el.querySelector('li[data-id="' + t.id + '"]'); if (!li) return;
        li.className = st(t); li.querySelector('.sr').textContent = ' (' + ROTULO[st(t)] + ')';
      });
      Array.prototype.forEach.call(el.querySelectorAll('.fase'), function (d, i) {
        var g = grupos[i], n = g.temas.filter(function (t) { return st(t) === 'coberto'; }).length;
        d.style.setProperty('--p', Math.round(peso(g) * 100));
        d.classList.toggle('feita', n === g.temas.length);
        d.querySelector('.fc').textContent = n + '/' + g.temas.length;
        if (!d.getAttribute('data-manual')) d.open = i === ativa;
      });
    });
  }
  var prog = $('prog'), progPainel = $('prog-painel');
  function abrirProg(abre) { prog.setAttribute('aria-expanded', abre ? 'true' : 'false'); progPainel.hidden = !abre; }
  prog.addEventListener('click', function () { abrirProg(progPainel.hidden); });
  document.addEventListener('click', function (e) { if (!progPainel.hidden && !e.target.closest('.topo')) abrirProg(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !progPainel.hidden) { abrirProg(false); prog.focus(); } });

  /* ================= mensagens ================= */
  var rolagem = $('rolagem'), msgs = $('msgs'), novas = $('novas');
  var I_SOM = '<svg class="i-som" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4Z"/><path d="M16 9a4.200 4.200 0 0 1 0 6M18.800 6.500a8 8 0 0 1 0 11"/></svg>' +
    '<svg class="i-stop" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/></svg><span class="giro i-giro" aria-hidden="true"></span>';
  var I_MIC = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>';
  var I_ALERTA = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.400v.100"/></svg>';

  var hora = function (d) { return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  function rotuloDia(d) {
    var h = new Date(); h.setHours(0, 0, 0, 0);
    var x = new Date(d); x.setHours(0, 0, 0, 0);
    var dif = Math.round((h - x) / 864e5);
    return dif === 0 ? 'Hoje' : dif === 1 ? 'Ontem' : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  }
  var ultimoDia = '';
  function marcarDia(d) {
    var r = rotuloDia(d);
    if (r === ultimoDia) return;
    ultimoDia = r;
    var el = document.createElement('div'); el.className = 'dia'; el.textContent = r;
    msgs.appendChild(el);
  }
  // texto simples com **negrito**; nada de HTML vindo do servidor
  function formatar(el, texto, cursor) {
    el.textContent = '';
    String(texto).split(/(\*\*[^*\n]+\*\*)/).forEach(function (p) {
      if (!p) return;
      if (/^\*\*[^*\n]+\*\*$/.test(p)) { var s = document.createElement('strong'); s.textContent = p.slice(2, -2); el.appendChild(s); }
      else el.appendChild(document.createTextNode(p));
    });
    if (cursor) { var c = document.createElement('span'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); el.appendChild(c); }
  }
  var semMarcas = function (t) { return String(t).replace(/\*\*/g, ''); };

  function balao(autor, texto, quando, opc) {
    opc = opc || {};
    quando = quando || new Date();
    marcarDia(quando);
    var m = document.createElement('div');
    m.className = 'msg ' + autor + (opc.nova ? ' nova' : '');
    m.innerHTML = (autor === 'agente' ? '<span class="av" aria-hidden="true"></span>' : '') +
      '<div class="col"><span class="sr"></span><div class="balao"></div><div class="meta"></div></div>';
    m.querySelector('.sr').textContent = autor === 'agente' ? 'Assistente: ' : 'Você: ';
    var b = m.querySelector('.balao');
    if (opc.digitando) b.innerHTML = '<span class="pontos" role="img" aria-label="A assistente está escrevendo"><i></i><i></i><i></i></span>';
    else { formatar(b, texto); metaDe(m, autor, texto, quando, opc.audio); }
    msgs.appendChild(m);
    return m;
  }
  function metaDe(m, autor, texto, quando, audio) {
    var meta = m.querySelector('.meta'); meta.textContent = '';
    if (autor === 'agente') {
      var o = document.createElement('button');
      o.type = 'button'; o.className = 'ouvir'; o.innerHTML = I_SOM + '<span>Ouvir</span>';
      o.setAttribute('aria-label', 'Ouvir esta mensagem');
      o.addEventListener('click', function () { tocar(texto, o); });
      meta.appendChild(o);
    } else if (audio) {
      var a = document.createElement('span'); a.className = 'por-audio'; a.innerHTML = I_MIC + '<span>por áudio</span>';
      meta.appendChild(a);
    }
    var t = document.createElement('time'); t.dateTime = quando.toISOString(); t.textContent = hora(quando);
    meta.appendChild(t);
  }
  function falha(texto, rotulo, acao) {
    var f = document.createElement('div'); f.className = 'falha msg nova'; f.setAttribute('role', 'alert');
    f.innerHTML = I_ALERTA + '<p></p><button type="button"></button>';
    f.querySelector('p').textContent = texto;
    var b = f.querySelector('button'); b.textContent = rotulo;
    b.addEventListener('click', function () { f.remove(); acao(); });
    msgs.appendChild(f);
    irAoFim(true);
    return f;
  }
  function limparFalhas() { todos('#msgs .falha', function (f) { f.remove(); }); }

  /* rolagem inteligente: só acompanha se ela já estava no fim */
  var pertoDoFim = function () { return rolagem.scrollHeight - rolagem.scrollTop - rolagem.clientHeight < 140; };
  var reduzido = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function irAoFim(forcar, suave) {
    if (forcar || pertoDoFim()) {
      if (suave) rolagem.scrollTo({ top: rolagem.scrollHeight, behavior: 'smooth' }); else rolagem.scrollTop = rolagem.scrollHeight;
      novas.hidden = true;
    } else novas.hidden = false;
  }
  rolagem.addEventListener('scroll', function () { if (pertoDoFim()) novas.hidden = true; }, { passive: true });
  novas.addEventListener('click', function () { irAoFim(true, !reduzido()); });

  function abrirConversa(retomada) {
    msgs.textContent = ''; ultimoDia = '';
    (sessao.mensagens || []).forEach(function (m) { balao(m.autor === 'agente' ? 'agente' : 'cliente', m.texto, m.em ? new Date(m.em) : new Date(), { audio: m.audio }); });
    if (sessao.progresso) progresso(sessao.progresso);
    if (retomada && !sessao.concluido) {
      var ult = sessao.mensagens[sessao.mensagens.length - 1];
      if (ult && ult.autor !== 'agente') {
        // a resposta não chegou da outra vez: oferece pedir de novo
        falha('A assistente não chegou a responder sua última mensagem.', 'Pedir de novo', function () { conversar({ texto: ult.texto, audio: !!ult.audio }, true); });
      } else {
        var n = document.createElement('p'); n.className = 'volta-nota'; n.textContent = 'Que bom que você voltou. É só continuar de onde parou.';
        msgs.appendChild(n);
      }
    }
    estado(sessao.concluido ? 'encerrado' : 'texto');
    mostrar('conversa');
  }

  /* ---------- enviar e ler a resposta (SSE em cima de fetch) ---------- */
  async function lerEventos(resp, aoEvento) {
    var tratar = function (bloco) {
      var ev = 'message', dados = [];
      bloco.split('\n').forEach(function (l) {
        if (l.indexOf('event:') === 0) ev = l.slice(6).trim();
        else if (l.indexOf('data:') === 0) dados.push(l.slice(5).replace(/^ /, ''));
      });
      if (!dados.length) return;
      var d; try { d = JSON.parse(dados.join('\n')); } catch (e) { return; }
      aoEvento(ev, d);
    };
    var consumir = function (buf) {
      var i;
      while ((i = buf.indexOf('\n\n')) > -1) { tratar(buf.slice(0, i)); buf = buf.slice(i + 2); }
      return buf;
    };
    if (!resp.body || !resp.body.getReader) { consumir((await resp.text()).replace(/\r\n/g, '\n') + '\n\n'); return; }
    var leitor = resp.body.getReader(), dec = new TextDecoder(), buf = '';
    for (;;) {
      var p = await leitor.read();
      if (p.done) break;
      buf = consumir((buf + dec.decode(p.value, { stream: true })).replace(/\r\n/g, '\n'));
    }
    consumir(buf + '\n\n');
  }

  async function conversar(dados, reenvio, g) {
    if (ocupado || !sessao) return;
    ocupado = true; atualizarCompor();
    limparFalhas();
    var nota = msgs.querySelector('.volta-nota'); if (nota) nota.remove();
    if (!dados.inicio && !reenvio) balao('cliente', dados.texto, new Date(), { audio: dados.audio, nova: true });
    var m = balao('agente', '', new Date(), { digitando: true, nova: true });
    var b = m.querySelector('.balao');
    irAoFim(true);
    $('tp-estado').textContent = 'escrevendo…';

    var texto = '', fim = null, motivo = '';
    try {
      var r = await api('/api/sessao/' + encodeURIComponent(sessao.id) + '/mensagem', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' }, body: JSON.stringify(dados)
      });
      if (r.status === 404) { motivo = 'sumiu'; throw new Error('404'); }
      if (r.status === 429) { motivo = 'ocupada'; throw new Error('429'); }
      if (!r.ok) throw new Error('http ' + r.status);
      await lerEventos(r, function (ev, d) {
        if (ev === 'delta') { texto += d.texto || ''; formatar(b, texto, true); irAoFim(); if (g) g.aoDelta(texto); }
        else if (ev === 'progresso') progresso(d);
        else if (ev === 'fim') fim = d;
        else if (ev === 'erro') { motivo = 'agente'; throw new Error(d.mensagem || 'erro'); }
      });
      if (!fim) throw new Error('sem fim');
    } catch (e) {
      m.remove();
      ocupado = false; restaurarEstado(); atualizarCompor();
      if (g) g.aoErro();
      if (motivo === 'sumiu') {
        falha('Esta conversa não está mais disponível. Vamos começar uma nova?', 'Começar de novo', function () { guarda.tirar('briefing-sessao:' + slug); location.reload(); });
      } else if (motivo === 'ocupada') {
        falha('A assistente ainda está terminando a resposta anterior. Espere um instante.', 'Tentar de novo', function () { conversar(dados, true, vz.ativo ? ganchosVoz() : null); });
      } else {
        falha(dados.inicio ? 'Não consegui começar a conversa. Confira a internet.' : 'A assistente não conseguiu responder agora. Sua mensagem está guardada aqui.', 'Tentar de novo', function () { conversar(dados, true, vz.ativo ? ganchosVoz() : null); });
      }
      return;
    }

    var completo = fim.texto || texto;
    var agora = new Date();
    formatar(b, completo);
    metaDe(m, 'agente', completo, agora);
    if (!dados.inicio) sessao.mensagens.push({ autor: 'cliente', texto: dados.texto, audio: dados.audio, em: agora.toISOString() });
    sessao.mensagens.push({ autor: 'agente', texto: completo, em: agora.toISOString() });
    if (fim.progresso) progresso(fim.progresso);
    $('anuncio').textContent = 'Assistente: ' + semMarcas(completo);
    ocupado = false; restaurarEstado(); atualizarCompor();
    irAoFim();

    var falando = g ? g.aoFim(texto || completo, !!fim.concluido) : vozLigada ? tocar(completo, m.querySelector('.ouvir'), true) : null;
    if (fim.concluido) {
      sessao.concluido = true;
      if (!vz.ativo) estado('encerrado');
      // deixa ela ler (ou ouvir) a despedida antes de trocar de tela
      var ir = function () { if (!$('conversa').hidden && $('fim').hidden) concluir(false); };
      if (falando) { var t = setTimeout(ir, 30000); falando.then(function () { clearTimeout(t); setTimeout(ir, 600); }); }
      else setTimeout(ir, 2600);
    }
  }
  function restaurarEstado() { $('tp-estado').textContent = 'Assistente virtual'; }

  /* ================= voz do agente ================= */
  var player = new Audio(); player.preload = 'auto';
  var botaoAtual = null, aoTerminar = null, destravado = false, silencio = false;
  var vozLigada = guarda.ler('briefing-voz') === '1';
  var chaves = document.querySelectorAll('.voz-chave');
  Array.prototype.forEach.call(chaves, function (c) {
    c.checked = vozLigada;
    c.addEventListener('change', function () {
      vozLigada = c.checked;
      guarda.por('briefing-voz', vozLigada ? '1' : '0');
      Array.prototype.forEach.call(chaves, function (o) { o.checked = vozLigada; });
      if (vozLigada) {
        torrada('Vou ler as respostas em voz alta.');
        var ag = msgs.querySelectorAll('.msg.agente .ouvir');
        if (ag.length && !ocupado && !$('conversa').hidden) tocar(sessao.mensagens.filter(function (x) { return x.autor === 'agente'; }).pop().texto, ag[ag.length - 1], true);
        else destravarAudio();
      } else { pararVoz(); torrada('Leitura em voz alta desligada.'); }
    });
  });
  // iOS só deixa tocar sozinho depois de um toque: um silêncio curto, dentro do toque, libera o player
  function destravarAudio() {
    if (destravado || botaoAtual) return;
    try {
      var n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf), w = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
      for (var i = 0; i < n; i++) v.setUint8(44 + i, 128);
      player.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
      silencio = true;
      var p = player.play();
      if (p && p.then) p.then(function () { destravado = true; }).catch(function () { /* tenta no próximo toque */ });
    } catch (e) { /* sem áudio */ }
  }
  function soltarBotao(ok) {
    if (botaoAtual) { botaoAtual.removeAttribute('data-estado'); botaoAtual.querySelector('span:last-child').textContent = 'Ouvir'; botaoAtual.setAttribute('aria-label', 'Ouvir esta mensagem'); }
    botaoAtual = null;
    var f = aoTerminar; aoTerminar = null; if (f) f(ok);
  }
  function pararVoz() { if (botaoAtual) { player.pause(); soltarBotao(false); } }
  /* Toca a mensagem. Devolve uma promessa que resolve quando a fala termina (ou falha). */
  /* Textos longos vão em pedaços (frases), pedidos em paralelo: a voz começa logo e o limite do servidor não corta. */
  function pedacos(texto) {
    var fr = semMarcas(texto).replace(/\s+/g, ' ').trim().match(/[^.!?…]+[.!?…]*["”’)]*\s*/g) || [], ps = [], at = '';
    fr.forEach(function (f) { at += f; if (at.length >= (ps.length ? 140 : 40)) { ps.push(at.trim()); at = ''; } });
    if (at.trim()) { if (ps.length && at.length < 30) ps[ps.length - 1] += ' ' + at.trim(); else ps.push(at.trim()); }
    return ps;
  }
  var vezTocar = 0, proximoPedaco = null;
  function tocar(texto, botao, automatico) {
    if (botaoAtual === botao && !automatico) { pararVoz(); return null; }
    pararVoz();
    destravarAudio();   // dentro do toque: no iOS o player só toca sozinho depois disso
    botaoAtual = botao;
    botao.setAttribute('data-estado', 'carregando'); botao.querySelector('span:last-child').textContent = 'Parar'; botao.setAttribute('aria-label', 'Parar a leitura');
    var ps = pedacos(texto), minha = ++vezTocar, pedidos = [], urls = [];
    var buscar = function (i) {
      if (i >= ps.length) return null;
      if (!pedidos[i]) pedidos[i] = fetch('/api/voz?t=' + encodeURIComponent(ps[i])).then(function (r) { if (!r.ok) throw new Error('voz'); return r.blob(); }).then(function (b) { var u = URL.createObjectURL(b); urls.push(u); return u; });
      return pedidos[i];
    };
    var meu = function () { return minha === vezTocar && botaoAtual === botao; };
    return new Promise(function (ok) {
      aoTerminar = function (v) { proximoPedaco = null; setTimeout(function () { urls.forEach(function (u) { URL.revokeObjectURL(u); }); }, 500); ok(v); };
      var passo = function (i) {
        if (!meu()) return;
        if (i >= ps.length) return soltarBotao(true);
        var pr = buscar(i); buscar(i + 1);
        pr.then(function (u) {
          if (!meu()) return;
          proximoPedaco = function () { passo(i + 1); };
          silencio = false; player.src = u;
          var p = player.play();
          if (p && p.then) p.then(function () { destravado = true; }).catch(function (e) {
            if (!meu() || (e && e.name === 'AbortError')) return;
            soltarBotao(false);
            if (automatico && e && e.name === 'NotAllowedError') torrada('Toque em “Ouvir” para escutar a resposta.');
            else torrada('Não consegui tocar a voz agora.');
          });
        }).catch(function () {
          if (!meu()) return;
          soltarBotao(i > 0);
          if (!i) torrada('Não consegui carregar a voz agora.');
        });
      };
      passo(0);
    });
  }
  // a cliente mandou áudio: a resposta vem em voz também (uma vez decidido na chave, vale a escolha dela)
  function espelharVoz() {
    if (vozLigada || guarda.ler('briefing-voz') !== null) return;
    vozLigada = true; guarda.por('briefing-voz', '1');
    Array.prototype.forEach.call(chaves, function (o) { o.checked = true; });
    torrada('Você falou, então vou responder em voz. Para desligar, use a chave do alto-falante no topo.');
  }
  player.addEventListener('playing', function () { if (botaoAtual) botaoAtual.setAttribute('data-estado', 'tocando'); });
  player.addEventListener('ended', function () { if (silencio) { silencio = false; return; } if (!botaoAtual) return; var f = proximoPedaco; proximoPedaco = null; if (f) f(); else soltarBotao(true); });

  /* ================= caixa de resposta ================= */
  var compor = $('compor'), campo = $('texto'), btEnviar = $('enviar'), btMic = $('mic'), dica = $('dica');
  var porAudio = false, estadoAtual = 'texto';
  var micSuportado = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var toque = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  campo.setAttribute('enterkeyhint', toque ? 'enter' : 'send');
  if (!micSuportado) { btMic.hidden = true; $('comecar-voz').hidden = true; $('comecar').className = 'btn-p'; }

  function estado(e) {
    estadoAtual = e;
    compor.setAttribute('data-estado', e);
    $('linha').hidden = !(e === 'texto' || e === 'conferir');
    $('conferir').hidden = e !== 'conferir';
    $('gravando').hidden = e !== 'gravando';
    $('ouvindo').hidden = e !== 'ouvindo';
    $('encerrada').hidden = e !== 'encerrado';
    $('dock').hidden = e !== 'voz';
    atualizarCompor();
  }
  function atualizarCompor() {
    var tem = campo.value.trim().length > 0;
    compor.classList.toggle('tem-texto', tem);
    btEnviar.hidden = !tem && micSuportado;
    btEnviar.disabled = ocupado || !tem;
    btMic.disabled = ocupado;
    var n = campo.value.length, conta = $('conta');
    conta.hidden = n < LIMITE_TEXTO - 400;
    if (!conta.hidden) conta.textContent = n + ' de ' + LIMITE_TEXTO;
    dica.hidden = estadoAtual === 'encerrado' || estadoAtual === 'ouvindo' || estadoAtual === 'voz';
    dica.textContent = estadoAtual === 'gravando' ? (segurando ? 'Solte para terminar' : 'Fale à vontade. Toque em “Pronto” quando terminar.')
      : ocupado ? 'A assistente está respondendo…'
      : estadoAtual === 'conferir' ? 'Toque na seta verde para enviar'
      : tem ? (toque ? '' : 'Enter envia · Shift + Enter pula linha')
      : micSuportado ? '' : 'Para falar, use o microfone do teclado do celular';
    // sem nada escrito, o convite para o modo voz ocupa o lugar da dica
    $('modo-voz').hidden = !(micSuportado && estadoAtual === 'texto' && !ocupado && !tem);
    dica.hidden = dica.hidden || !dica.textContent;
    medirCompor();
  }
  function ajustarAltura() { campo.style.height = '56px'; campo.style.height = Math.max(56, Math.min(campo.scrollHeight, 168)) + 'px'; }
  function medirCompor() { raiz.style.setProperty('--compor-h', compor.offsetHeight + 'px'); }
  campo.addEventListener('input', function () {
    if (!campo.value.trim() && porAudio) { porAudio = false; estado('texto'); }
    ajustarAltura(); atualizarCompor();
  });
  campo.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !toque) { e.preventDefault(); enviarTexto(); }
  });
  btEnviar.addEventListener('click', enviarTexto);
  function enviarTexto() {
    var t = campo.value.trim();
    if (!t || ocupado) return;
    if (porAudio) espelharVoz();
    pararVoz();
    if (vozLigada) destravarAudio();
    var d = { texto: t.slice(0, LIMITE_TEXTO), audio: porAudio };
    campo.value = ''; porAudio = false; ajustarAltura(); estado('texto'); fecharAviso();
    conversar(d);
  }
  $('descartar').addEventListener('click', function () { campo.value = ''; porAudio = false; ajustarAltura(); estado('texto'); campo.focus(); });
  $('ver-fim').addEventListener('click', function () { concluir(true); });

  /* avisos da caixa (microfone bloqueado, áudio não entendido...) */
  function aviso(texto, acoes) {
    $('aviso-t').textContent = texto;
    var a = $('aviso-a'); a.textContent = '';
    (acoes || []).forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0];
      b.addEventListener('click', function () { fecharAviso(); x[1](); });
      a.appendChild(b);
    });
    $('aviso').hidden = false; medirCompor(); irAoFim();
  }
  function fecharAviso() { $('aviso').hidden = true; medirCompor(); }
  $('aviso-x').addEventListener('click', fecharAviso);

  var tTorrada = 0;
  function torrada(t) {
    var el = $('torrada'); el.hidden = true; el.textContent = t; el.hidden = false;
    clearTimeout(tTorrada); tTorrada = setTimeout(function () { el.hidden = true; }, Math.max(3200, t.length * 60));
  }

  /* ================= gravação de áudio ================= */
  var grav = null, segurando = false, pedindoMic = false, ultimoBlob = null;
  function tipoDeAudio() {
    var ts = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];   // iOS Safari cai em audio/mp4
    for (var i = 0; i < ts.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(ts[i])) return ts[i];
    return '';
  }
  // pede o microfone; devolve { stream } ou { erro: 'texto para a cliente' }
  async function abrirMicrofone() {
    if (!micSuportado) return { erro: 'Este navegador não grava áudio por aqui. Você pode escrever, ou usar o microfone do teclado.' };
    try { return { stream: await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) }; }
    catch (e) {
      if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) return { erro: 'O microfone está bloqueado para este site. Para liberar, toque no ícone ao lado do endereço do site (cadeado ou “aA”) e permita o microfone. Se preferir, é só escrever.' };
      if (e && (e.name === 'NotFoundError' || e.name === 'OverconstrainedError')) return { erro: 'Não encontrei um microfone neste aparelho. Você pode escrever sua resposta.' };
      return { erro: 'Não consegui usar o microfone agora. Tente de novo ou escreva sua resposta.' };
    }
  }
  async function gravar() {
    if (grav || pedindoMic || ocupado || estadoAtual === 'ouvindo' || estadoAtual === 'encerrado') return;
    pararVoz(); fecharAviso();
    pedindoMic = true;
    var mic = await abrirMicrofone();
    pedindoMic = false;
    if (mic.erro) { segurando = false; return aviso(mic.erro); }
    var stream = mic.stream;
    pedindoMic = false;
    var tipo = tipoDeAudio(), rec;
    try { rec = new MediaRecorder(stream, tipo ? { mimeType: tipo, audioBitsPerSecond: 48000 } : undefined); }
    catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); return aviso('Não consegui gravar neste navegador. Você pode escrever sua resposta.'); }

    var g = grav = { stream: stream, rec: rec, partes: [], t0: Date.now(), enviar: false, amostras: [], ctx: null, an: null, raf: 0, rel: 0 };
    rec.ondataavailable = function (e) { if (e.data && e.data.size) g.partes.push(e.data); };
    rec.onstop = function () {
      var dur = (g.t1 - g.t0) / 1000;
      var blob = new Blob(g.partes, { type: rec.mimeType || tipo || 'audio/webm' });
      var volta = porAudio ? 'conferir' : 'texto';
      if (!g.enviar) return estado(volta);
      if (dur < 0.8 || !blob.size) { estado(volta); return torrada('Ficou curto demais. Toque no microfone e fale com calma.'); }
      if (blob.size > LIMITE_AUDIO_BYTES) { estado(volta); return aviso('O áudio ficou grande demais. Grave em partes menores, de até 5 minutos.'); }
      transcrever(blob);
    };
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      g.ctx = new AC(); g.an = g.ctx.createAnalyser(); g.an.fftSize = 512;
      g.ctx.createMediaStreamSource(stream).connect(g.an);
    } catch (e) { g.an = null; }
    rec.start();
    estado('gravando');
    $('g-tempo').textContent = '0:00';
    g.rel = setInterval(function () {
      var s = Math.floor((Date.now() - g.t0) / 1000), falta = LIMITE_AUDIO_S - s;
      $('g-tempo').textContent = falta <= 30 ? '-' + fmt(Math.max(falta, 0)) : fmt(s);
      if (falta <= 0) { torrada('Chegamos a 5 minutos. Vou passar para texto o que você falou.'); pararGravacao(true); }
    }, 250);
    desenharOnda(g);
    if (!segurando) $('g-ok').focus({ preventScroll: true });
  }
  var fmt = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  function pararGravacao(enviar) {
    var g = grav; if (!g) return;
    grav = null; segurando = false;
    g.enviar = enviar; g.t1 = Date.now();
    clearInterval(g.rel); cancelAnimationFrame(g.raf);
    try { if (g.rec.state !== 'inactive') g.rec.stop(); } catch (e) { /* já parou */ }
    g.stream.getTracks().forEach(function (t) { t.stop(); });
    if (g.ctx && g.ctx.close) g.ctx.close().catch(function () { /* tanto faz */ });
  }
  function desenharOnda(g) {
    var cv = $('onda'), cx = cv.getContext('2d'), dados = g.an ? new Uint8Array(g.an.fftSize) : null, ultima = 0;
    (function quadro(agora) {
      if (grav !== g) return;
      g.raf = requestAnimationFrame(quadro);
      var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      if (!ultima || agora - ultima > 55) {
        ultima = agora;
        var nivel;
        if (dados) { g.an.getByteTimeDomainData(dados); var soma = 0; for (var i = 0; i < dados.length; i++) { var x = (dados[i] - 128) / 128; soma += x * x; } nivel = Math.min(1, Math.sqrt(soma / dados.length) * 3.2); }
        else nivel = 0.15 + 0.25 * Math.abs(Math.sin(agora / 180));
        g.amostras.push(nivel);
        if (g.amostras.length > 400) g.amostras.shift();
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
      var passo = 5, larg = 3, n = Math.floor(w / passo);
      for (var k = 0; k < n; k++) {
        var a = g.amostras[g.amostras.length - 1 - k];
        var alt = a == null ? 2 : Math.max(2, a * h);
        cx.fillStyle = a == null ? 'rgba(255,255,255,.22)' : a > 0.08 ? '#62D97B' : 'rgba(255,255,255,.7)';
        var x0 = w - (k + 1) * passo, y0 = (h - alt) / 2;
        if (cx.roundRect) { cx.beginPath(); cx.roundRect(x0, y0, larg, alt, 1.5); cx.fill(); } else cx.fillRect(x0, y0, larg, alt);
      }
    })(0);
  }
  async function transcrever(blob) {
    ultimoBlob = blob;
    estado('ouvindo');
    var volta = porAudio ? 'conferir' : 'texto';
    try {
      var r = await api('/api/sessao/' + encodeURIComponent(sessao.id) + '/audio', { method: 'POST', headers: { 'Content-Type': (blob.type || 'audio/webm').split(';')[0] }, body: blob });
      if (r.status === 422) {
        var j = await r.json().catch(function () { return {}; });
        estado(volta);
        return aviso(String(j.mensagem || 'Não consegui entender o áudio').replace(/[.!]$/, '') + '. Grave de novo, mais perto do microfone, ou escreva.', [['Gravar de novo', gravar]]);
      }
      if (r.status === 413) { estado(volta); return aviso('O áudio ficou grande demais. Grave em partes menores, de até 5 minutos.'); }
      if (!r.ok) throw new Error('audio ' + r.status);
      var t = String((await r.json()).texto || '').trim();
      if (!t) { estado(volta); return aviso('Não consegui entender o áudio. Grave de novo ou escreva.', [['Gravar de novo', gravar]]); }
      ultimoBlob = null;
      campo.value = ((campo.value.trim() ? campo.value.trim() + ' ' : '') + t).slice(0, LIMITE_TEXTO);
      porAudio = true;
      estado('conferir'); ajustarAltura(); atualizarCompor(); irAoFim();
      $('anuncio').textContent = 'Áudio passado para texto. Confira e toque em enviar.';
      btEnviar.focus({ preventScroll: true });
    } catch (e) {
      estado(volta);
      aviso('Seu áudio não chegou até a gente. Pode ter sido a internet.', [['Enviar de novo', function () { transcrever(ultimoBlob); }]]);
    }
  }
  // tocar = começa e fica gravando; segurar = grava enquanto o dedo estiver no botão
  btMic.addEventListener('pointerdown', function (e) {
    if (e.button || btMic.disabled) return;
    segurando = true;
    gravar();
  });
  btMic.addEventListener('click', function (e) { if (e.detail === 0) gravar(); });   // teclado
  btMic.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  ['pointerup', 'pointercancel'].forEach(function (ev) {
    window.addEventListener(ev, function () {
      if (!segurando) return;
      segurando = false;
      if (grav && Date.now() - grav.t0 > SEGURAR_MS) pararGravacao(true);
      else atualizarCompor();
    });
  });
  $('g-ok').addEventListener('click', function () { pararGravacao(true); });
  $('g-cancelar').addEventListener('click', function () { pararGravacao(false); torrada('Gravação descartada.'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && grav) { pararGravacao(false); torrada('Gravação descartada.'); } });

  /* ================= modo conversa por voz (mãos livres) =================
   * Ciclo: ouvindo → (silêncio de ~1,5 s ou toque) → pensando → falando → ouvindo...
   * - O microfone fica aberto uma vez só (um pedido de permissão); cada fala é um MediaRecorder novo.
   * - Fim da fala: volume (RMS, Web Audio) abaixo do limiar por SILENCIO_MS depois de ela ter falado.
   * - A resposta é falada por frase: cada frase que fecha no SSE já pede /api/voz, e a fila toca em ordem.
   * - Enquanto a assistente fala, o microfone não grava (não se ouve a si mesma).
   */
  var SILENCIO_MS = 1500, SEM_FALA_MS = 30000, FRASE_MIN = 60;
  var vz = { ativo: false, fase: '', pausado: false, stream: null, ctx: null, an: null, dados: null, rec: null, relogio: 0, fila: [], tocando: false, fimTexto: true, mudo: false, vez: 0, aoSecar: null, falhas: 0, trava: null };
  var dock = $('dock');
  var FASE_T = {
    ouvindo: ['Ouvindo você', 'Pode falar. Quando você parar, eu envio.', 'Encerrar minha fala e enviar'],
    pensando: ['Pensando', 'Entendendo o que você disse…', 'Aguarde a resposta'],
    falando: ['Falando', 'Toque no círculo para pular e responder.', 'Pular a fala e responder'],
    pausado: ['Em pausa', 'Toque no círculo para continuar.', 'Continuar a conversa por voz']
  };
  function fase(f, dicaTxt) {
    vz.fase = f;
    dock.setAttribute('data-fase', f);
    if ($('dk-t').textContent !== FASE_T[f][0]) $('dk-t').textContent = FASE_T[f][0];
    $('dk-dica').textContent = dicaTxt || FASE_T[f][1];
    $('dk-orbe-t').textContent = FASE_T[f][2];
    $('dk-orbe').disabled = f === 'pensando';
    $('dk-pausa').setAttribute('aria-pressed', f === 'pausado' ? 'true' : 'false');
    $('dk-pausa-t').textContent = f === 'pausado' ? 'Continuar' : 'Pausar';
    $('tp-estado').textContent = f === 'ouvindo' ? 'ouvindo você…' : f === 'pensando' ? 'pensando…' : f === 'falando' ? 'falando…' : 'Assistente virtual';
    if (f !== 'ouvindo') $('dk-orbe').style.setProperty('--nivel', 0);
  }
  function entrarVoz(stream) {
    pararVoz(); pararGravacao(false); fecharAviso();
    vz.ativo = true; vz.pausado = false; vz.stream = stream; vz.falhas = 0; vz.vez++;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      vz.ctx = new AC(); vz.an = vz.ctx.createAnalyser(); vz.an.fftSize = 1024;
      vz.ctx.createMediaStreamSource(stream).connect(vz.an);
      vz.dados = new Uint8Array(vz.an.fftSize);
      if (vz.ctx.state === 'suspended') vz.ctx.resume();
    } catch (e) { vz.an = null; }
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (t) { vz.trava = t; }).catch(function () { /* sem trava */ }); } catch (e) { /* idem */ }
    estado('voz');
    fase('pensando', 'Preparando…');
    irAoFim(true);
  }
  async function ligarVoz() {
    if (vz.ativo || ocupado) return;
    destravarAudio();
    var mic = await abrirMicrofone();
    if (mic.erro) return aviso(mic.erro);
    entrarVoz(mic.stream);
    ouvir();
  }
  function sairVoz(silencioso) {
    if (!vz.ativo) return;
    vz.ativo = false; vz.vez++;
    pararEscuta(); calarFila();
    if (vz.stream) vz.stream.getTracks().forEach(function (t) { t.stop(); });
    if (vz.ctx && vz.ctx.close) vz.ctx.close().catch(function () { /* tanto faz */ });
    if (vz.trava) { try { vz.trava.release(); } catch (e) { /* tanto faz */ } vz.trava = null; }
    vz.stream = vz.ctx = vz.an = null;
    restaurarEstado();
    estado(sessao && sessao.concluido ? 'encerrado' : 'texto');
    if (!silencioso) torrada('Modo voz desligado. Você pode escrever.');
  }
  function volume() {
    if (!vz.an) return 0;
    vz.an.getByteTimeDomainData(vz.dados);
    var soma = 0;
    for (var i = 0; i < vz.dados.length; i++) { var x = (vz.dados[i] - 128) / 128; soma += x * x; }
    return Math.sqrt(soma / vz.dados.length);
  }
  /* --- ouvir --- */
  function ouvir() {
    if (!vz.ativo || vz.pausado || vz.rec || ocupado) return;
    var tipo = tipoDeAudio(), rec;
    try { rec = new MediaRecorder(vz.stream, tipo ? { mimeType: tipo, audioBitsPerSecond: 48000 } : undefined); }
    catch (e) { sairVoz(true); return aviso('Não consegui gravar neste navegador. Você pode escrever sua resposta.'); }
    var partes = [], t0 = Date.now(), tFala = 0, falou = false, acima = 0, ruido = 0.012, vez = vz.vez;
    vz.rec = rec; rec.enviar = false;
    rec.ondataavailable = function (e) { if (e.data && e.data.size) partes.push(e.data); };
    rec.onstop = function () {
      if (vez !== vz.vez || !rec.enviar) return;
      var blob = new Blob(partes, { type: rec.mimeType || tipo || 'audio/webm' });
      if (!blob.size || Date.now() - t0 < 700) return ouvir();
      enviarFala(blob);
    };
    rec.start();
    fase('ouvindo');
    vz.relogio = setInterval(function () {
      var n = volume(), agora = Date.now(), limiar = Math.max(0.02, ruido * 3);
      $('dk-orbe').style.setProperty('--nivel', Math.min(1, n * 7).toFixed(2));
      if (!vz.an) return;   // sem medidor de volume: só o toque encerra
      if (n > limiar) {
        acima += 50;
        if (acima >= 150) { if (!falou) { falou = true; $('dk-dica').textContent = 'Estou ouvindo. Quando você parar, eu envio.'; } tFala = agora; }
      } else { acima = 0; if (!falou) ruido = ruido * .9 + n * .1; }
      if (falou && agora - tFala > SILENCIO_MS) return fimDaFala(true);
      if (!falou && agora - t0 > SEM_FALA_MS) return pausar('Não ouvi nada por um tempo. Toque no círculo para continuar.');
      if (agora - t0 > LIMITE_AUDIO_S * 1000) fimDaFala(true);
    }, 50);
  }
  function pararEscuta() {
    clearInterval(vz.relogio);
    var r = vz.rec; vz.rec = null;
    if (r) { try { if (r.state !== 'inactive') r.stop(); } catch (e) { /* já parou */ } }
  }
  function fimDaFala(enviar) {
    if (!vz.rec) return;
    vz.rec.enviar = enviar;
    pararEscuta();
    if (enviar) fase('pensando');
  }
  async function enviarFala(blob) {
    var vez = vz.vez;
    fase('pensando');
    try {
      var r = await api('/api/sessao/' + encodeURIComponent(sessao.id) + '/audio', { method: 'POST', headers: { 'Content-Type': (blob.type || 'audio/webm').split(';')[0] }, body: blob });
      if (vez !== vz.vez) return;
      var t = r.ok ? String((await r.json()).texto || '').trim() : '';
      if (vez !== vz.vez) return;
      if (r.status === 422 || (r.ok && !t)) {
        if (++vz.falhas >= 3) return pausar('Não estou conseguindo entender o áudio. Toque para tentar de novo, ou escreva.');
        ouvir(); $('dk-dica').textContent = 'Não entendi. Pode repetir, mais perto do microfone?';
        return;
      }
      if (!r.ok) throw new Error('audio ' + r.status);
      vz.falhas = 0;
      fase('pensando', 'Preparando a resposta…');
      conversar({ texto: t.slice(0, LIMITE_TEXTO), audio: true }, false, ganchosVoz());   // a transcrição vai direto como mensagem
    } catch (e) {
      if (vez === vz.vez) pausar('Seu áudio não chegou até a gente. Toque no círculo para falar de novo.');
    }
  }
  /* --- falar a resposta, frase por frase --- */
  function ganchosVoz() {
    var ate = 0, vez = vz.vez;
    vz.fila = []; vz.fimTexto = false; vz.mudo = vz.pausado;
    var cortar = function (texto, tudo) {
      var resto = texto.slice(ate), re = /[.!?…]+["”’)]*\s+|\n+/g, m, fim = 0;
      while ((m = re.exec(resto))) { var f = m.index + m[0].length; if (f >= (ate ? FRASE_MIN : 24)) { fim = f; break; } }   // a primeira frase sai curta para a voz começar logo
      if (tudo) fim = resto.length;
      if (!fim) return;
      enfileirar(resto.slice(0, fim)); ate += fim;
      if (!tudo) cortar(texto);
    };
    return {
      aoDelta: function (texto) { if (vez === vz.vez) cortar(texto); },
      aoFim: function (texto, concluido) {
        if (vez !== vz.vez) return null;
        cortar(texto, true);
        vz.fimTexto = true;
        return new Promise(function (ok) {
          vz.aoSecar = function () { ok(true); if (vez === vz.vez && vz.ativo && !concluido) ouvir(); };
          tocarFila();
        });
      },
      aoErro: function () { if (vez === vz.vez) { calarFila(); pausar('Algo falhou. Veja o aviso na conversa.'); } }
    };
  }
  function enfileirar(t) {
    t = semMarcas(t).replace(/\s+/g, ' ').trim();
    if (!t || vz.mudo || !vz.ativo) return;
    // pede o áudio já (em paralelo); a fila garante a ordem
    vz.fila.push(fetch('/api/voz?t=' + encodeURIComponent(t)).then(function (r) { if (!r.ok) throw new Error('voz'); return r.blob(); }).then(function (b) { return URL.createObjectURL(b); }).catch(function () { return ''; }));
    tocarFila();
  }
  async function tocarFila() {
    if (vz.tocando) return;
    var vez = vz.vez;
    vz.tocando = true;
    while (vz.fila.length && vez === vz.vez && !vz.mudo) {
      var url = await vz.fila.shift();
      if (vez !== vz.vez || vz.mudo) { if (url) URL.revokeObjectURL(url); break; }
      if (!url) continue;   // frase sem voz: segue (o texto está na tela)
      fase('falando');
      await new Promise(function (ok) {
        var fim = function () { player.removeEventListener('ended', fim); player.removeEventListener('error', fim); player.removeEventListener('pause', fim); ok(); };
        player.addEventListener('ended', fim); player.addEventListener('error', fim); player.addEventListener('pause', fim);
        player.src = url;
        var p = player.play(); if (p && p.catch) p.catch(fim);
      });
      URL.revokeObjectURL(url);
    }
    vz.tocando = false;
    if (vez !== vz.vez) return;
    if (vz.fila.length && !vz.mudo) return tocarFila();
    if (vz.fimTexto || vz.mudo) { var f = vz.aoSecar; vz.aoSecar = null; if (f) f(); }
    else if (vz.ativo && !vz.pausado) fase('pensando', 'Preparando a resposta…');
  }
  function calarFila() {
    vz.mudo = true; vz.fila = [];
    if (!player.paused) player.pause();
    if (!vz.tocando && vz.fimTexto) { var f = vz.aoSecar; vz.aoSecar = null; if (f) f(); }
  }
  function pausar(msg) {
    if (!vz.ativo) return;
    vz.pausado = true;
    fimDaFala(false); calarFila();
    fase('pausado', msg);
  }
  function retomar() {
    if (!vz.ativo) return;
    vz.pausado = false;
    if (ocupado) fase('pensando', 'Preparando a resposta…'); else ouvir();
  }
  $('modo-voz').addEventListener('click', ligarVoz);
  $('dk-sair').addEventListener('click', function () { sairVoz(); if (!toque) campo.focus(); });
  $('dk-pausa').addEventListener('click', function () { if (vz.pausado) retomar(); else pausar(); });
  $('dk-orbe').addEventListener('click', function () {
    if (vz.fase === 'ouvindo') fimDaFala(true);
    else if (vz.fase === 'falando') calarFila();        // pula a fala; o microfone reabre
    else if (vz.fase === 'pausado') retomar();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && vz.ativo && !vz.pausado) pausar('Em pausa porque você saiu da tela. Toque para continuar.'); });

  /* ================= concluído ================= */
  function concluir(direto) {
    pararGravacao(false);
    if (vz.ativo) sairVoz(true);
    if (direto) pararVoz();
    estado('encerrado');
    mostrar('fim');
    $('fim').focus({ preventScroll: true });
  }
  $('rever').addEventListener('click', function () { mostrar('conversa'); });

  /* ================= painel "como usamos seus dados" ================= */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-abre]'), f = e.target.closest('[data-fecha]');
    if (a) { var d = $(a.getAttribute('data-abre')); abrirProg(false); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    if (f) { var x = $(f.getAttribute('data-fecha')); if (x.close) x.close(); else x.removeAttribute('open'); }
    if (e.target.tagName === 'DIALOG' && e.target.close) e.target.close();   // toque fora da folha
  });

  /* ================= altura real da tela (teclado do celular) ================= */
  function medirTela() {
    var vv = window.visualViewport;
    var perto = pertoDoFim();
    raiz.style.setProperty('--vh', (vv ? vv.height : window.innerHeight) + 'px');
    if (!$('conversa').hidden) { window.scrollTo(0, 0); if (perto) irAoFim(true); }
    medirCompor();
  }
  if (window.visualViewport) visualViewport.addEventListener('resize', medirTela);
  window.addEventListener('resize', medirTela);
  window.addEventListener('orientationchange', medirTela);
  medirTela();
  if (window.ResizeObserver) new ResizeObserver(function () { medirCompor(); if (pertoDoFim()) irAoFim(true); }).observe(compor);

  iniciar();
})();
