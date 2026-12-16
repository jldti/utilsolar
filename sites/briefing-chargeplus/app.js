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

  /* ---------- Intro (cabeçalho) ---------- */
  var intro = B.intro || {};
  if (intro.titulo) document.getElementById('intro-t').textContent = intro.titulo;
  if (intro.texto) document.getElementById('intro-p').textContent = intro.texto;
  document.getElementById('intro-l').innerHTML = (intro.itens || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');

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
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    var el = document.getElementById('sv');
    if (el) el.textContent = 'Salvo neste aparelho';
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
    nav.innerHTML = S.map(function (s, i) {
      return '<button type="button" data-i="' + i + '" class="' + (done(s) ? 'ok' : '') + '"' + (i === st.i ? ' aria-current="step"' : '') + '><i>' + (done(s) ? '✓' : i + 1) + '</i>' + esc(s.t) + '</button>';
    }).join('') + '<div class="bar"><b style="width:' + Math.round(filled() / (total || 1) * 100) + '%"></b></div><p class="meta">' + filled() + ' de ' + total + ' respostas</p>';
  }
  function field(f) {
    var v = st.a[f.id];
    var h = f.h ? '<p class="hint" id="h-' + f.id + '">' + esc(f.h) + '</p>' : '';
    var req = isReq(f) ? '<span class="req" aria-hidden="true">*</span><span class="sr"> (obrigatório)</span>' : '';
    var err = '<p class="err" id="err-' + f.id + '" aria-live="polite"></p>';
    var desc = ' aria-describedby="err-' + f.id + (f.h ? ' h-' + f.id : '') + '"';
    if (f.k === 'multi' || f.k === 'one') {
      var type = f.k === 'multi' ? 'checkbox' : 'radio';
      var sel = Array.isArray(v) ? v : (v ? [v] : []);
      return '<fieldset class="f" id="fs-' + f.id + '"' + desc + (isReq(f) ? ' aria-required="true"' : '') + '><legend class="q">' + esc(f.l) + req + '</legend>' + h +
        '<div class="chips">' + (f.o || []).map(function (o, j) {
          return '<label class="ch"><input type="' + type + '" name="' + f.id + '" id="' + f.id + '-' + j + '" value="' + esc(o) + '"' + (sel.indexOf(o) > -1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>';
        }).join('') + '</div>' + err + '</fieldset>';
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
    return '<div class="f"><label class="q" for="' + f.id + '">' + esc(f.l) + req + '</label>' + h + tag + err + '</div>';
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
      panel.innerHTML = '<h2 tabindex="-1">Revise suas respostas</h2>' +
        '<div class="why">Confira abaixo. Para corrigir algo, toque na etapa correspondente. ' +
        (ENDPOINT ? 'Quando estiver tudo certo, toque em <b>Enviar respostas</b>.' : 'Quando estiver tudo certo, envie pelo WhatsApp: a mensagem já vai montada, é só escolher a conversa e mandar.') + '</div>' +
        '<div class="sum">' + STEPS.map(function (x) {
          return '<h3>' + esc(x.t) + '</h3><dl>' + x.f.map(function (f) {
            var v = val(f.id);
            return '<dt>' + esc(f.l) + '</dt><dd>' + (v ? esc(v) : (isReq(f) ? '<span class="empty miss">Obrigatório, sem resposta</span>' : '<span class="empty">Sem resposta</span>')) + '</dd>';
          }).join('') + '</dl>';
        }).join('') + '</div>' +
        (bad > -1 ? '<p class="note miss">Falta completar campos obrigatórios na etapa “' + esc(S[bad].t) + '”.</p>' :
          (miss ? '<p class="note">Faltam ' + miss + ' respostas opcionais. Pode enviar assim mesmo: completamos juntos na conversa.</p>' : '')) +
        '<div class="hp" aria-hidden="true"><label>Não preencha este campo<input type="text" id="hp_site" tabindex="-1" autocomplete="off"></label></div>' +
        '<div class="row"><button class="btn" type="button" id="back">Voltar</button>' +
        '<span class="acts"><button class="btn" type="button" id="copy">Copiar respostas</button>' +
        '<a class="btn' + (ENDPOINT ? '' : ' p') + '" id="wa" href="' + esc(waHref()) + '" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>' +
        (ENDPOINT ? '<button class="btn p" type="button" id="send">Enviar respostas</button>' : '') + '</span></div>' +
        '<p id="msg" role="status"></p><textarea id="out" readonly aria-label="Respostas para copiar"></textarea>';
    } else {
      panel.innerHTML = '<p class="meta" style="margin:0 0 6px">Etapa ' + (st.i + 1) + ' de ' + S.length + '</p><h2 tabindex="-1">' + esc(s.t) + '</h2>' +
        (s.why ? '<div class="why">' + s.why + '</div>' : '') +
        (s.f.some(isReq) ? '<p class="hint" style="margin-top:10px">Campos com <span class="req">*</span> são obrigatórios.</p>' : '') +
        s.f.map(field).join('') +
        '<div class="row">' + (st.i ? '<button class="btn" type="button" id="back">Voltar</button>' : '<span class="saved" id="sv">As respostas ficam salvas neste aparelho</span>') +
        '<button class="btn p" type="button" id="next">' + (st.i === S.length - 2 ? 'Revisar respostas' : 'Continuar') + '</button></div>';
    }
    drawNav();
  }
  function drawSent() {
    panel.innerHTML = '<h2 tabindex="-1">Recebemos suas respostas</h2>' +
      '<div class="ok-box"><p style="margin:0">Obrigado! A equipe ' + BRAND + ' vai analisar o briefing e entrar em contato em breve.</p>' +
      '<p class="note" style="margin-bottom:0">Enviado em ' + esc(new Date(st.sent).toLocaleString('pt-BR')) + '.</p></div>' +
      '<div class="row"><button class="btn" type="button" id="edit">Editar respostas</button>' +
      '<span class="acts"><a class="btn" id="wa" href="' + esc(waHref()) + '" target="_blank" rel="noopener">Avisar pelo WhatsApp</a></span></div>' +
      '<p id="msg" role="status"></p>';
    drawNav();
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

  function send(btn) {
    if (!validateAll()) return;
    var hp = document.getElementById('hp_site');
    if (hp && hp.value) return; // campo-armadilha preenchido: provavelmente robô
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
      clearTimeout(timer);
      st.sent = Date.now(); save(); drawSent(); focusTitle();
    }).catch(function () {
      clearTimeout(timer);
      btn.disabled = false; btn.textContent = 'Tentar de novo';
      msg('Não conseguimos enviar agora. Envie pelo WhatsApp ou copie as respostas e mande para a nossa equipe.', true);
      var wa = document.getElementById('wa'); if (wa) wa.classList.add('p');
    });
  }

  /* ---------- Eventos ---------- */
  panel.addEventListener('input', function (e) {
    var t = e.target, id;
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
    var id = el && el.id;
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
    var b = e.target.closest('button'); if (!b) return;
    var i = +b.dataset.i;
    if (i <= st.i) go(i); else goForward(i);
  });
  window.addEventListener('pagehide', function () { if (tm) save(); });

  draw();
})();
