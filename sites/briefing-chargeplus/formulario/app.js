/* Briefing ChargePlus: script principal.
 * Lê as perguntas de window.BRIEFING (perguntas.js) e a configuração de window.CONFIG (config.js).
 * Fica em arquivo separado (e não inline) para a Content-Security-Policy poder usar script-src 'self'.
 * Em perguntas.js só o campo `why` aceita HTML (<b>); títulos, rótulos, dicas e opções são texto simples.
 */
(function () {
  'use strict';

  var CONFIG = window.CONFIG || {};
  var ENDPOINT = String(CONFIG.ENDPOINT || '').trim();
  var WHATSAPP = String(CONFIG.WHATSAPP || '').replace(/\D/g, '');
  var BRAND = 'ChargePlus';
  var LGPD_ID = 'lgpd', LGPD_OK = 'Concordo';

  var nav = document.getElementById('nav');
  var panel = document.getElementById('panel');

  /* Ícones (SVG inline, traço 2px, mesma grade de 24) */
  function svg(d, size, sw, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
  }
  var I = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    volta: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    som: '<path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4Z"/><path d="M16 9a4.200 4.200 0 0 1 0 6M18.800 6.500a8 8 0 0 1 0 11"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
    lapis: '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500Z"/>',
    copia: '<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.500"/><path d="M15.500 5.500v-.500A2 2 0 0 0 13.500 3H6a2 2 0 0 0-2 2v7.500a2 2 0 0 0 2 2h.500"/>',
    zap: '<path d="M20.500 11.700a8.500 8.500 0 0 1-12.600 7.400L3.500 20.500l1.400-4.300A8.500 8.500 0 1 1 20.500 11.700Z"/><path d="M9 8.800c0 3 2.600 5.800 5.800 6.200l1.200-1.500-1.900-1-.9.800c-.9-.400-1.700-1.200-2.100-2.100l.8-.900-1-1.900Z" fill="currentColor" stroke="none"/>',
    envia: '<path d="M21 3L10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.600v.100"/>',
    alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.400v.100"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lista: '<path d="M9 6.500h11M9 12h11M9 17.500h11"/><path d="M4 6.500h.100M4 12h.100M4 17.500h.100" stroke-width="3"/>',
    toque: '<path d="M9 11.500V5.200a1.700 1.700 0 0 1 3.400 0v5.300l4.700 1c1.200.300 2 1.400 1.800 2.600l-.700 4.200a2.500 2.500 0 0 1-2.500 2.200h-4a3 3 0 0 1-2.500-1.300L5.500 13.800a1.500 1.500 0 0 1 2.300-1.900Z"/>',
    salva: '<path d="M5 4h11l3 3v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>'
  };
  var FATOS = [I.lista, I.relogio, I.toque, I.salva];

  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var B = window.BRIEFING;
  if (!B || !Array.isArray(B.etapas) || !B.etapas.length) {
    panel.innerHTML = '<h2>Formulário indisponível</h2><p>Não foi possível carregar as perguntas. Recarregue a página ou fale com a equipe ' + BRAND + '.</p>';
    nav.hidden = true;
    return;
  }
  var S = B.etapas.slice();
  if (!S[S.length - 1].review) S.push({ t: 'Revisar e enviar', review: true });
  var STEPS = S.filter(function (s) { return s.f; });
  var FIELDS = [];
  STEPS.forEach(function (s) { s.f.forEach(function (f) { FIELDS.push(f); }); });
  var byId = {};
  FIELDS.forEach(function (f) { byId[f.id] = f; });

  /* ---------- Cliente (?c=nome-do-cliente) ---------- */
  function slug(v) {
    return String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  }
  var cliente = '';
  try { cliente = slug(new URLSearchParams(location.search).get('c')); } catch (e) {}
  var clienteNome = cliente ? cliente.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ') : '';

  document.title = (clienteNome ? 'Briefing · ' + clienteNome : 'Briefing') + ' · ' + BRAND;
  document.getElementById('who').textContent = clienteNome;

  /* ---------- Marca da cliente no topo e na abertura ----------
   * A página veste a marca de quem responde. Para uma cliente nova, acrescente uma linha aqui com o
   * mesmo nome usado em ?c= ; `logo` (imagem quadrada em img/) é opcional. Sem cadastro, usa o nome do link. */
  var MARCAS = {
    'lumiere-bronze': { l1: 'Lumière', l2: 'Bronze', logo: '../img/lumiere-logo.jpg' },
    'lumiere': { l1: 'Lumière', l2: 'Bronze', logo: '../img/lumiere-logo.jpg' }
  };
  var marca = MARCAS[cliente];
  if (!marca) {
    var pal = clienteNome.split(' ');
    marca = clienteNome ? { l1: pal.length > 1 ? pal.slice(0, -1).join(' ') : pal[0], l2: pal.length > 1 ? pal[pal.length - 1] : '' } : { l1: 'Briefing', l2: '' };
  }
  var marcaNome = marca.l1 + (marca.l2 ? ' ' + marca.l2 : '');
  document.getElementById('marca-1').textContent = marca.l1;
  document.getElementById('marca-2').textContent = marca.l2;
  document.getElementById('marca-g1').textContent = marca.l1;
  document.getElementById('marca-g2').textContent = marca.l2;
  if (marca.logo) { var selo = document.getElementById('selo-img'); selo.src = marca.logo; selo.alt = marcaNome; }
  else document.body.classList.add('sem-logo');

  /* ---------- Intro (cabeçalho) ---------- */
  var intro = B.intro || {};
  // a palavra "espaço" do título ganha a letra manuscrita da marca (só enfeite: o texto é o mesmo)
  if (intro.titulo) document.getElementById('intro-t').innerHTML = esc(intro.titulo).replace(/(^|\s)(espaço)(?=\s|$)/, '$1<em>$2</em>');
  if (intro.texto) document.getElementById('intro-p').textContent = intro.texto;
  document.getElementById('intro-l').innerHTML = (intro.itens || []).map(function (x, i) { return '<li><span class="ic">' + svg(FATOS[i % FATOS.length], 22) + '</span><span>' + esc(x) + '</span></li>'; }).join('');
  var eyebrow = document.querySelector('#hero-txt .eyebrow');
  if (eyebrow && clienteNome) eyebrow.textContent = 'Briefing · ' + marcaNome;
  var ajuda = document.getElementById('ajuda');
  if (ajuda && WHATSAPP) { ajuda.href = 'https://wa.me/' + WHATSAPP; ajuda.hidden = false; }

  /* ---------- Estado e rascunho (localStorage, um por cliente) ---------- */
  var KEY = 'briefing-chargeplus-v1:' + (cliente || 'geral');
  var st = { i: 0, a: {}, sent: null };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.a && typeof saved.a === 'object') {
      st.a = saved.a; st.sent = saved.sent || null;
      st.i = Math.max(0, Math.min(S.length - 1, +saved.i || 0));
    }
  } catch (e) {}

  var val = function (id) { var v = st.a[id]; return Array.isArray(v) ? v.join(', ') : String(v || '').trim(); };
  var done = function (s) { return s.f && s.f.some(function (f) { return val(f.id); }); };
  var filled = function () { return FIELDS.filter(function (f) { return val(f.id); }).length; };
  var total = FIELDS.length;
  var tm = null;
  function save() {
    clearTimeout(tm); tm = null;
    var gravou = true;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { gravou = false; }
    var el = document.getElementById('sv');
    if (el) {
      el.textContent = gravou ? 'Salvo neste aparelho' : 'Este aparelho não está guardando as respostas. Termine e envie sem fechar a página.';
      el.classList.toggle('falha', !gravou);
    }
    drawNav();
  }
  function motion() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }

  /* ---------- Validação ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var isEmail = function (f) { return f.id === 'email' || f.tipo === 'email'; };
  var isTel = function (f) { return f.id === 'tel' || f.tipo === 'tel'; };
  function isReq(f) { return !!f.req || f.id === LGPD_ID; }
  function fieldError(f) {
    var v = val(f.id);
    if (f.id === LGPD_ID && v !== LGPD_OK) return 'Para enviar, marque “' + LGPD_OK + '” na autorização de uso dos dados.';
    if (f.req && !v) return (f.k === 'one' || f.k === 'multi') ? 'Escolha pelo menos uma opção.' : 'Campo obrigatório.';
    if (v && isEmail(f) && !EMAIL_RE.test(v)) return 'Confira o e-mail (ex.: nome@empresa.com.br).';
    if (v && isTel(f)) { var d = v.replace(/\D/g, ''); if (d.length < 10 || d.length > 13) return 'Informe o número com DDD (ex.: (11) 98765-4321).'; }
    return '';
  }
  function stepErrors(s) {
    return (s.f || []).map(function (f) { return { f: f, m: fieldError(f) }; }).filter(function (x) { return x.m; });
  }
  function firstInvalidStep() {
    for (var i = 0; i < S.length; i++) if (S[i].f && stepErrors(S[i]).length) return i;
    return -1;
  }
  // elemento que recebe aria-invalid: o fieldset (opções) ou o próprio input/textarea
  function invalidTarget(f) { return (f.k === 'one' || f.k === 'multi') ? document.getElementById('fs-' + f.id) : document.getElementById(f.id); }
  function setError(f, m) {
    var e = document.getElementById('err-' + f.id), t = invalidTarget(f);
    if (e) e.textContent = m || '';
    if (t) { if (m) t.setAttribute('aria-invalid', 'true'); else t.removeAttribute('aria-invalid'); }
  }
  // mostra os erros da etapa atual; devolve true se está tudo certo
  function showErrors(s) {
    var errs = stepErrors(s);
    (s.f || []).forEach(function (f) { setError(f, ''); });
    errs.forEach(function (x) { setError(x.f, x.m); });
    if (errs.length) {
      var f = errs[0].f;
      var target = document.getElementById(f.id) || document.getElementById(f.id + '-0');
      if (target) {
        target.focus({ preventScroll: true });
        target.closest('.f').scrollIntoView({ block: 'center', behavior: motion() });
      }
    }
    return errs.length === 0;
  }

  /* ---------- Renderização ---------- */
  function drawNav() {
    var pct = Math.round(filled() / (total || 1) * 100);
    nav.innerHTML = '<div class="etapas">' + S.map(function (s, i) {
      var ok = done(s) && i !== st.i;
      return '<button type="button" data-i="' + i + '" class="' + (done(s) ? 'ok' : '') + '"' + (i === st.i ? ' aria-current="step"' : '') +
        ' aria-label="Etapa ' + (i + 1) + ' de ' + S.length + ': ' + esc(s.t) + (done(s) ? ' (com respostas)' : '') + '">' +
        '<span class="n">' + (ok ? svg(I.check, 16, 3) : i + 1) + '</span><span class="t">' + esc(s.t) + '</span></button>';
    }).join('') + '</div>' +
      '<div class="resumo"><p class="num"><span>Respostas</span><span><strong>' + filled() + '</strong> de ' + total + '</span></p>' +
      '<div class="bar"><b style="width:' + pct + '%"></b></div></div>';
    var prog = document.getElementById('prog');
    if (prog) prog.style.width = pct + '%';
  }
  function field(f) {
    var v = st.a[f.id];
    var h = f.h ? '<p class="hint" id="h-' + f.id + '">' + esc(f.h) + '</p>' : '';
    var req = isReq(f) ? '<span class="req" aria-hidden="true">*</span><span class="sr"> (obrigatório)</span>' : '';
    var err = '<p class="err" id="err-' + f.id + '" aria-live="polite"></p>';
    var ouvir = '<button type="button" class="ouvir" data-ouvir="' + f.id + '" aria-label="Ouvir: ' + esc(f.l) + '" title="Ouvir esta pergunta"><i>' + svg(I.som, 18, 2, 'i-som') + svg(I.stop, 18, 2, 'i-stop') + '</i></button>';
    var desc = ' aria-describedby="err-' + f.id + (f.h ? ' h-' + f.id : '') + '"';
    if (f.k === 'multi' || f.k === 'one') {
      var type = f.k === 'multi' ? 'checkbox' : 'radio';
      var sel = Array.isArray(v) ? v : (v ? [v] : []);
      var maior = Math.max.apply(null, (f.o || ['']).map(function (o) { return o.length; }));
      // grade das opções: curtas lado a lado; uma opção comprida no meio de curtas ocupa a linha inteira
      var curtas = (f.o || []).filter(function (o) { return o.length <= 10; }).length;
      var mista = maior > 10 && (f.o || []).length >= 4 && curtas / f.o.length >= 0.7;
      var grade = (maior <= 10 || mista) ? 'g-s' : (maior <= 34 ? 'g-m' : 'g-l');
      // grupo com rótulo (no lugar de fieldset/legend, para o botão "ouvir" ficar ao lado do título)
      return '<div class="f" data-f="' + f.id + '" id="fs-' + f.id + '" role="' + (f.k === 'one' ? 'radiogroup' : 'group') + '" aria-labelledby="q-' + f.id + '"' + desc + (isReq(f) && f.k === 'one' ? ' aria-required="true"' : '') + '>' +
        '<div class="f-top"><span class="q" id="q-' + f.id + '">' + esc(f.l) + req + '</span>' + ouvir + '</div>' + h +
        '<div class="ops ctl ' + grade + '">' + (f.o || []).map(function (o, j) {
          return '<label class="op' + (mista && o.length > 10 ? ' larga' : '') + '"><input type="' + type + '" name="' + f.id + '" id="' + f.id + '-' + j + '" value="' + esc(o) + '"' + (sel.indexOf(o) > -1 ? ' checked' : '') + '><span class="cx"><span class="mk">' + (type === 'radio' ? '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4" fill="currentColor"/></svg>' : svg(I.check, 14, 3.500)) + '</span><span>' + esc(o) + '</span></span></label>';
        }).join('') + '</div>' + err + '</div>';
    }
    var attrs = ' id="' + f.id + '"' + desc + (isReq(f) ? ' aria-required="true"' : '');
    var tag;
    if (f.k === 'area') tag = '<textarea' + attrs + '>' + esc(v || '') + '</textarea>';
    else {
      var t = 'text', extra = ' autocomplete="off"';
      if (isEmail(f)) { t = 'email'; extra = ' autocomplete="email" inputmode="email"'; }
      if (isTel(f)) { t = 'tel'; extra = ' autocomplete="tel" inputmode="tel"'; }
      tag = '<input type="' + t + '"' + attrs + extra + ' value="' + esc(v || '') + '">';
    }
    return '<div class="f" data-f="' + f.id + '"><div class="f-top"><label class="q" for="' + f.id + '">' + esc(f.l) + req + '</label>' + ouvir + '</div>' + h + '<div class="ctl">' + tag + '</div>' + err + '</div>';
  }
  function text() {
    var titulo = val('nome') || clienteNome || 'cliente';
    var lines = ['*Briefing ' + BRAND + ' – ' + titulo + '*'];
    if (cliente) lines.push('Cliente: ' + cliente);
    lines.push('');
    STEPS.forEach(function (s) {
      lines.push('*' + s.t + '*');
      s.f.forEach(function (f) { lines.push('• ' + f.l + ' ' + (val(f.id) || '—')); });
      lines.push('');
    });
    return lines.join('\n');
  }
  function waHref() { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text()); }

  function draw() {
    var s = S[st.i];
    if (s.review && st.sent) return drawSent();
    if (s.review) {
      var bad = firstInvalidStep();
      var miss = total - filled();
      panel.innerHTML = '<p class="eyebrow">Etapa ' + (st.i + 1) + ' de ' + S.length + '</p><h2 tabindex="-1">Revise suas respostas</h2>' +
        '<div class="lede-e" id="rev-txt">Confira abaixo. Para corrigir algo, toque em <b>Editar</b> na etapa correspondente. ' +
        (ENDPOINT ? 'Quando estiver tudo certo, toque em <b>Enviar respostas</b>.' : 'Quando estiver tudo certo, envie pelo WhatsApp: a mensagem já vai montada, é só escolher a conversa e mandar.') + '</div>' +
        '<div class="sum">' + STEPS.map(function (x) {
          var k = S.indexOf(x);
          return '<section class="bloco"><div class="bloco-h"><h3><span class="n">' + (k < 9 ? '0' : '') + (k + 1) + '</span>' + esc(x.t) + '</h3>' +
            '<button class="btn t" type="button" data-go="' + k + '" aria-label="Editar a etapa ' + esc(x.t) + '">' + svg(I.lapis, 16) + 'Editar</button></div><dl>' + x.f.map(function (f) {
            var v = val(f.id);
            return '<div class="it"><dt>' + esc(f.l) + '</dt><dd>' + (v ? esc(v) : (isReq(f) ? '<span class="miss">' + svg(I.alerta, 18) + 'Obrigatório, sem resposta</span>' : '<span class="empty">Sem resposta</span>')) + '</dd></div>';
          }).join('') + '</dl></section>';
        }).join('') + '</div>' +
        (bad > -1 ? '<p class="note miss">' + svg(I.alerta, 20) + '<span>Falta completar campos obrigatórios na etapa “' + esc(S[bad].t) + '”.</span></p>' :
          (miss ? '<p class="note">' + svg(I.info, 20) + '<span>Faltam ' + miss + ' respostas opcionais. Pode enviar assim mesmo: completamos juntos na conversa.</span></p>' : '')) +
        '<div class="hp" aria-hidden="true"><label>Não preencha este campo<input type="text" id="hp_site" tabindex="-1" autocomplete="off"></label></div>' +
        '<div class="row"><button class="btn t" type="button" id="back">' + svg(I.volta, 18) + 'Voltar</button>' +
        '<span class="acts"><button class="btn" type="button" id="copy">' + svg(I.copia, 18) + 'Copiar respostas</button>' +
        '<a class="btn' + (ENDPOINT ? '' : ' p') + '" id="wa" href="' + esc(waHref()) + '" target="_blank" rel="noopener">' + svg(I.zap, 20) + 'Enviar pelo WhatsApp</a>' +
        (ENDPOINT ? '<button class="btn p" type="button" id="send">' + svg(I.envia, 18) + 'Enviar respostas</button>' : '') + '</span></div>' +
        '<p id="msg" role="status"></p><textarea id="out" readonly aria-label="Respostas para copiar"></textarea>';
    } else {
      panel.innerHTML = '<p class="eyebrow">Etapa ' + (st.i + 1) + ' de ' + S.length + '</p><h2 tabindex="-1">' + esc(s.t) + '</h2>' +
        (s.why ? '<div class="lede-e" id="etapa-txt">' + s.why + '</div>' : '') +
        (s.f.some(isReq) ? '<p class="obrig">Perguntas com <span class="req">*</span> são obrigatórias.</p>' : '') +
        s.f.map(field).join('') +
        '<div class="row">' + (st.i ? '<button class="btn t" type="button" id="back">' + svg(I.volta, 18) + 'Voltar</button>' : '<span></span>') +
        '<button class="btn p" type="button" id="next">' + (st.i === S.length - 2 ? 'Revisar respostas' : 'Continuar') + svg(I.seta, 18, 2.400, 'seta') + '</button></div>' +
        '<p class="saved" id="sv">As respostas ficam salvas neste aparelho</p>';
    }
    drawNav();
    avisa(s.review ? 'revisao' : 'etapa');
  }
  // conta para a narração (leitura.js) o que está na tela
  var ultimaTela = '';
  function avisa(tipo) {
    var tela = tipo + ':' + st.i;
    panel.dataset.tipo = tipo; panel.dataset.i = st.i;
    if (tela !== ultimaTela) { panel.classList.remove('entra'); void panel.offsetWidth; panel.classList.add('entra'); }
    var mudou = tela !== ultimaTela; ultimaTela = tela;
    try { document.dispatchEvent(new CustomEvent('briefing:etapa', { detail: { tipo: tipo, i: st.i, mudou: mudou } })); } catch (e) {}
  }
  function drawSent() {
    panel.innerHTML = '<div class="sucesso" id="sucesso"><div class="selo">' + svg(I.check, 36, 2) + '</div><p class="script" aria-hidden="true">Tudo certo</p>' +
      '<h2 tabindex="-1">Recebemos suas respostas</h2>' +
      '<p class="lede-e">Obrigado! A equipe ' + BRAND + ' vai analisar o briefing e entrar em contato em breve.</p>' +
      '<p class="quando">' + svg(I.relogio, 16) + 'Enviado em ' + esc(new Date(st.sent).toLocaleString('pt-BR')) + '.</p></div>' +
      '<div class="row"><button class="btn" type="button" id="edit">' + svg(I.lapis, 18) + 'Editar respostas</button>' +
      '<span class="acts"><a class="btn" id="wa" href="' + esc(waHref()) + '" target="_blank" rel="noopener">' + svg(I.zap, 20) + 'Avisar pelo WhatsApp</a></span></div>' +
      '<p id="msg" role="status"></p>';
    drawNav();
    avisa('enviado');
  }
  function focusTitle() { var h = panel.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }
  function go(i, focus) {
    st.i = Math.max(0, Math.min(S.length - 1, i));
    save(); draw();
    panel.scrollIntoView({ block: 'start', behavior: motion() });
    if (focus !== false) focusTitle();
  }
  // vai para a etapa com erro e mostra as mensagens nela
  function jumpToErrors(k) { if (k !== st.i) go(k, false); showErrors(S[k]); }
  // avançar pelo menu: valida a etapa atual e as anteriores ao destino
  function goForward(i) {
    for (var k = 0; k < i; k++) if (S[k].f && stepErrors(S[k]).length) { jumpToErrors(k); return; }
    go(i);
  }
  function validateAll() {
    var bad = firstInvalidStep();
    if (bad < 0) return true;
    jumpToErrors(bad);
    return false;
  }

  /* ---------- Envio ---------- */
  function payload() {
    var r = {}, labels = {};
    FIELDS.forEach(function (f) { r[f.id] = val(f.id); labels[f.id] = f.l; });
    return {
      cliente: cliente || 'geral',
      enviadoEm: new Date().toISOString(),
      pagina: location.origin + location.pathname,
      respostas: r,
      rotulos: labels
    };
  }
  function msg(t, bad) { var m = document.getElementById('msg'); if (m) { m.textContent = t; m.className = bad ? 'bad' : ''; } }

  var enviando = false;   // durante o envio a página não navega nem aceita edição
  function send(btn) {
    if (enviando) return;
    if (!validateAll()) return;
    var hp = document.getElementById('hp_site');
    if (hp && hp.value) return; // campo-armadilha preenchido: provavelmente robô
    enviando = true; panel.setAttribute('aria-busy', 'true'); document.body.classList.add('enviando');
    var solta = function () { enviando = false; panel.removeAttribute('aria-busy'); document.body.classList.remove('enviando'); };
    btn.disabled = true; btn.textContent = 'Enviando…'; msg('');
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
    // Content-Type text/plain + mode no-cors = requisição "simples": sem preflight CORS (o Apps Script não responde OPTIONS).
    // A resposta fica opaca: consideramos enviado quando a requisição chega sem erro de rede.
    fetch(ENDPOINT, {
      method: 'POST', mode: 'no-cors', cache: 'no-store', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload()),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function () {
      clearTimeout(timer); solta();
      st.sent = Date.now(); save(); drawSent(); focusTitle();
    }).catch(function () {
      clearTimeout(timer); solta();
      btn.disabled = false; btn.textContent = 'Tentar de novo';
      msg('Não conseguimos enviar agora. Envie pelo WhatsApp ou copie as respostas e mande para a nossa equipe.', true);
      var wa = document.getElementById('wa'); if (wa) wa.classList.add('p');
    });
  }

  /* ---------- Eventos ---------- */
  panel.addEventListener('input', function (e) {
    var t = e.target, id;
    if (enviando) return;
    if (t.id === 'hp_site' || t.id === 'out') return;
    if (t.type === 'checkbox') { id = t.name; st.a[id] = Array.prototype.map.call(panel.querySelectorAll('input[name="' + id + '"]:checked'), function (x) { return x.value; }); }
    else if (t.type === 'radio') { id = t.name; st.a[id] = t.value; }
    else if (t.id && byId[t.id]) { id = t.id; st.a[id] = t.value; }
    else return;
    st.sent = null; // editou: precisa enviar de novo
    var e2 = document.getElementById('err-' + id);
    if (e2 && e2.textContent && !fieldError(byId[id])) setError(byId[id], '');
    clearTimeout(tm); tm = setTimeout(save, 400);
  });
  panel.addEventListener('click', function (e) {
    var el = e.target.closest('button,a');
    if (enviando) { if (el) e.preventDefault(); return; }
    var id = el && el.id;
    if (el && el.dataset.go) { go(+el.dataset.go); return; }
    if (!id) return;
    if (id === 'next') { if (showErrors(S[st.i])) go(st.i + 1); }
    else if (id === 'back') go(st.i - 1);
    else if (id === 'edit') { st.sent = null; go(0); }
    else if (id === 'send') send(el);
    else if (id === 'wa') {
      if (!st.sent && !validateAll()) { e.preventDefault(); return; }
      el.href = waHref();
    } else if (id === 'copy') {
      var out = text();
      var ok = function () { msg('Respostas copiadas. Cole na conversa com a nossa equipe.'); };
      var manual = function () { var o = document.getElementById('out'); o.style.display = 'block'; o.value = out; o.select(); msg('Selecione o texto abaixo e copie manualmente.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out).then(ok, manual);
      else manual();
    }
  });
  nav.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || enviando) return;
    var i = +b.dataset.i;
    if (i <= st.i) go(i); else goForward(i);
  });
  window.addEventListener('pagehide', function () { if (tm) save(); });

  draw();
})();
