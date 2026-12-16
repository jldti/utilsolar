/* Leitura guiada: lê em voz alta a abertura, cada etapa, as perguntas e as opções.
 * Usa a voz do próprio aparelho (Web Speech API), sem serviço externo.
 * Ao abrir, aparece o convite "Iniciar leitura guiada". Ligada, ela acompanha a cliente:
 * a cada etapa nova, lê o conteúdo dela. Controles: pausar, repetir, pular e encerrar.
 */
(function () {
  'use strict';
  var synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return; // navegador sem voz: o site segue normal

  var panel = document.getElementById('panel');
  var on = false, paused = false, fila = [], pos = 0, voz = null, atual = null, ultimoTitulo = '';
  var KEY = 'briefing-chargeplus-leitura';

  function escolherVoz() {
    var vs = synth.getVoices().filter(function (v) { return /^pt(-|_)BR/i.test(v.lang); });
    if (!vs.length) vs = synth.getVoices().filter(function (v) { return /^pt/i.test(v.lang); });
    var pref = [/francisca/i, /google/i, /luciana/i, /maria/i, /natural/i];
    for (var i = 0; i < pref.length; i++) {
      var a = vs.filter(function (v) { return pref[i].test(v.name); })[0];
      if (a) return a;
    }
    return vs[0] || null;
  }
  voz = escolherVoz();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', function () { voz = escolherVoz(); });

  var limpo = function (t) { return String(t || '').replace(/\s+/g, ' ').replace(/[*✓]/g, '').trim(); };
  function lista(arr) {
    if (arr.length < 2) return arr.join('');
    return arr.slice(0, -1).join('; ') + '; ou ' + arr[arr.length - 1];
  }

  /* ---------- Monta o roteiro a partir do que está na tela ---------- */
  function roteiroAbertura() {
    var r = [];
    var h = document.querySelector('header .in > div');
    var who = document.getElementById('who').textContent;
    r.push({ el: h, t: 'Olá' + (who ? ', ' + who : '') + '! Vou ler este briefing com você.' });
    r.push({ el: h, t: document.getElementById('intro-t').textContent });
    r.push({ el: h, t: document.getElementById('intro-p').textContent });
    var itens = Array.prototype.map.call(document.querySelectorAll('#intro-l li'), function (li) { return li.textContent; });
    if (itens.length) r.push({ el: h, t: 'Resumo: ' + itens.join('. ') + '.' });
    return r;
  }
  function roteiroEtapa() {
    var r = [];
    var meta = panel.querySelector('p.meta');
    var h2 = panel.querySelector('h2');
    if (h2) r.push({ el: h2, t: (meta ? limpo(meta.textContent) + ': ' : '') + limpo(h2.textContent) + '.' });
    var why = panel.querySelector('.why');
    if (why) r.push({ el: why, t: limpo(why.textContent) });
    if (panel.querySelector('.req')) r.push({ el: null, t: 'As perguntas marcadas com asterisco são obrigatórias.' });

    panel.querySelectorAll('.f').forEach(function (f, n) {
      var q = f.querySelector('legend, label.q');
      var obrig = f.querySelector('.req') ? ' Obrigatória.' : '';
      var titulo = q ? limpo(q.textContent.replace('(obrigatório)', '')) : '';
      r.push({ el: f, t: 'Pergunta ' + (n + 1) + ': ' + titulo + obrig });
      var hint = f.querySelector('.hint');
      if (hint) r.push({ el: f, t: limpo(hint.textContent) });
      var ops = f.querySelectorAll('.ch input');
      if (ops.length) {
        var nomes = Array.prototype.map.call(ops, function (i) { return limpo(i.value); });
        var multi = ops[0].type === 'checkbox';
        r.push({ el: f, t: (multi ? 'Você pode marcar mais de uma opção: ' : 'Opções: ') + lista(nomes) + '.' });
        var marc = Array.prototype.filter.call(ops, function (i) { return i.checked; }).map(function (i) { return limpo(i.value); });
        if (marc.length) r.push({ el: f, t: 'Você já marcou: ' + marc.join(', ') + '.' });
      } else {
        var campo = f.querySelector('input, textarea');
        if (campo && campo.value.trim()) r.push({ el: f, t: 'Você já respondeu: ' + limpo(campo.value) + '.' });
        else r.push({ el: f, t: 'Para responder, toque no campo e escreva.' });
      }
    });

    // revisão: lê o resumo das respostas
    panel.querySelectorAll('.sum h3').forEach(function (h3) {
      var dl = h3.nextElementSibling, partes = [];
      if (dl) dl.querySelectorAll('dt').forEach(function (dt) { partes.push(limpo(dt.textContent) + ': ' + limpo(dt.nextElementSibling.textContent)); });
      r.push({ el: h3, t: limpo(h3.textContent) + '. ' + partes.join('. ') + '.' });
    });
    panel.querySelectorAll('.note').forEach(function (n) { r.push({ el: n, t: limpo(n.textContent) }); });
    var ok = panel.querySelector('.ok-box');
    if (ok) r.push({ el: ok, t: limpo(ok.textContent) });

    var bts = Array.prototype.map.call(panel.querySelectorAll('.row .btn'), function (b) { return limpo(b.textContent); });
    if (bts.length) r.push({ el: panel.querySelector('.row'), t: 'Para seguir, os botões no fim da página são: ' + lista(bts) + '.' });
    return r;
  }

  /* ---------- Fala ---------- */
  function marcar(el) {
    document.querySelectorAll('.lendo').forEach(function (x) { x.classList.remove('lendo'); });
    if (el) {
      el.classList.add('lendo');
      var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'center', behavior: rm ? 'auto' : 'smooth' });
    }
  }
  function falar() {
    if (!on || paused) return;
    if (pos >= fila.length) { marcar(null); estado('Leitura da etapa concluída'); return; }
    var item = fila[pos];
    marcar(item.el);
    var u = new SpeechSynthesisUtterance(item.t);
    u.lang = 'pt-BR'; if (voz) u.voice = voz;
    u.rate = velocidade; u.pitch = 1;
    u.onend = function () { if (atual !== u) return; pos++; falar(); };
    u.onerror = function (e) { if (atual !== u || e.error === 'interrupted' || e.error === 'canceled') return; pos++; falar(); };
    atual = u;
    estado('Lendo ' + (pos + 1) + ' de ' + fila.length);
    synth.speak(u);
  }
  function lerAgora(roteiro) {
    synth.cancel(); atual = null;
    fila = roteiro; pos = 0; paused = false;
    atualizarBarra();
    setTimeout(falar, 60); // Chrome às vezes engole a fala logo após cancel()
  }

  /* ---------- Interface ---------- */
  var velocidade = 1;
  try { velocidade = +(JSON.parse(localStorage.getItem(KEY)) || {}).vel || 1; } catch (e) {}

  var convite = document.createElement('div');
  convite.className = 'guia-convite';
  convite.setAttribute('role', 'dialog');
  convite.setAttribute('aria-labelledby', 'guia-t');
  convite.innerHTML =
    '<div class="guia-caixa"><p class="guia-ic" aria-hidden="true">🔊</p>' +
    '<h2 id="guia-t">Quer que a gente leia para você?</h2>' +
    '<p>Ao iniciar, o site lê em voz alta a apresentação, cada pergunta e as opções de resposta. Você responde tocando na tela, no seu ritmo.</p>' +
    '<div class="acts"><button class="btn p" type="button" id="guia-ini">▶ Iniciar leitura guiada</button>' +
    '<button class="btn" type="button" id="guia-nao">Prefiro ler sozinha</button></div>' +
    '<p class="note">Dica: aumente o volume do aparelho.</p></div>';

  var barra = document.createElement('div');
  barra.className = 'guia-barra';
  barra.setAttribute('role', 'region');
  barra.setAttribute('aria-label', 'Leitura guiada');
  barra.innerHTML =
    '<span class="guia-st" id="guia-st" aria-live="polite">Leitura guiada</span>' +
    '<span class="acts">' +
    '<button class="btn" type="button" id="guia-pausa">⏸ Pausar</button>' +
    '<button class="btn" type="button" id="guia-ant" aria-label="Voltar um trecho">⏮</button>' +
    '<button class="btn" type="button" id="guia-prox" aria-label="Pular trecho">⏭</button>' +
    '<button class="btn" type="button" id="guia-rep">↻ Repetir etapa</button>' +
    '<button class="btn" type="button" id="guia-vel" aria-label="Velocidade da voz">1x</button>' +
    '<button class="btn" type="button" id="guia-fim">✕ Encerrar</button></span>';

  var lancar = document.createElement('button');
  lancar.type = 'button';
  lancar.className = 'btn guia-lancar';
  lancar.textContent = '🔊 Leitura guiada';

  document.body.appendChild(barra);
  document.body.appendChild(lancar);
  barra.hidden = true; lancar.hidden = true;

  function estado(t) { var s = document.getElementById('guia-st'); if (s) s.textContent = t; }
  function atualizarBarra() {
    barra.hidden = !on; lancar.hidden = on;
    document.body.classList.toggle('guia-on', on);
    var p = document.getElementById('guia-pausa');
    p.textContent = paused ? '▶ Continuar' : '⏸ Pausar';
    document.getElementById('guia-vel').textContent = (velocidade === 1 ? '1' : String(velocidade).replace('.', ',')) + 'x';
  }

  function iniciar(comAbertura) {
    on = true; convite.remove();
    ultimoTitulo = tituloAtual();
    var r = (comAbertura ? roteiroAbertura() : []).concat(roteiroEtapa());
    lerAgora(r);
  }
  function encerrar() {
    on = false; paused = false; atual = null;
    synth.cancel(); marcar(null); atualizarBarra();
  }
  function tituloAtual() { var h = panel.querySelector('h2'); return h ? h.textContent : ''; }

  convite.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'guia-ini') iniciar(true);
    else { convite.remove(); atualizarBarra(); lancar.focus(); }
  });
  lancar.addEventListener('click', function () { iniciar(false); });
  barra.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'guia-pausa') {
      if (paused) { paused = false; synth.cancel(); atual = null; setTimeout(falar, 60); }
      else { paused = true; atual = null; synth.cancel(); estado('Pausado'); }
      atualizarBarra();
    } else if (b.id === 'guia-prox') { pos = Math.min(pos + 1, fila.length); paused = false; synth.cancel(); atual = null; atualizarBarra(); setTimeout(falar, 60); }
    else if (b.id === 'guia-ant') { pos = Math.max(pos - 1, 0); paused = false; synth.cancel(); atual = null; atualizarBarra(); setTimeout(falar, 60); }
    else if (b.id === 'guia-rep') lerAgora(roteiroEtapa());
    else if (b.id === 'guia-vel') {
      var vs = [1, 1.25, 0.8]; velocidade = vs[(vs.indexOf(velocidade) + 1) % vs.length];
      try { localStorage.setItem(KEY, JSON.stringify({ vel: velocidade })); } catch (e2) {}
      atualizarBarra();
      if (!paused) { synth.cancel(); atual = null; setTimeout(falar, 60); }
    } else if (b.id === 'guia-fim') { encerrar(); lancar.focus(); }
  });

  // Etapa nova na tela (o app.js redesenha o painel): lê a etapa nova.
  new MutationObserver(function () {
    if (!on) return;
    var t = tituloAtual();
    if (t && t !== ultimoTitulo) { ultimoTitulo = t; lerAgora(roteiroEtapa()); }
  }).observe(panel, { childList: true });

  // Ao marcar uma opção, confirma em voz o que foi marcado (sem perder o lugar na leitura).
  panel.addEventListener('change', function (e) {
    if (!on || !e.target.matches('.ch input')) return;
    var u = new SpeechSynthesisUtterance((e.target.checked ? 'Marcado: ' : 'Desmarcado: ') + e.target.value);
    u.lang = 'pt-BR'; if (voz) u.voice = voz; u.rate = velocidade;
    // pausa a leitura para a cliente responder; "Continuar" retoma do ponto em que parou
    paused = true; atual = null; synth.cancel();
    setTimeout(function () { synth.speak(u); }, 60);
    estado('Pausado para você responder. Toque em Continuar.');
    atualizarBarra();
  });

  window.addEventListener('pagehide', function () { synth.cancel(); });

  document.body.appendChild(convite);
  setTimeout(function () { var b = document.getElementById('guia-ini'); if (b) b.focus(); }, 50);
})();
