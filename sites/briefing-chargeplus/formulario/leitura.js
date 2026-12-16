/* Leitura guiada do briefing (narração).
 *
 * Voz: áudios pré-gravados em audio/*.mp3, listados em audio/manifest.json:
 *   { "intro": {"src":"audio/intro.mp3","texto":"..."}, "etapa-0": {...}, "q-<idDoCampo>": {...}, "revisao": {...}, "enviado": {...} }
 * Regras de reserva:
 *   - trecho que não está no manifest, ou cujo mp3 não carrega: é pulado;
 *   - manifest inteiro indisponível (ou nenhum mp3 carregando): usa a voz do aparelho (speechSynthesis, pt-BR)
 *     com os mesmos textos da tela.
 * A página funciona normalmente sem este arquivo: ele só acrescenta o convite de abertura e o player.
 */
(function () {
  'use strict';

  var B = window.BRIEFING;
  var panel = document.getElementById('panel');
  var hero = document.getElementById('hero');
  if (!B || !Array.isArray(B.etapas) || !panel || !hero || !panel.dataset.tipo) return;

  var KEY = 'briefing-chargeplus-leitura-v2';      // 'voz' | 'ler'
  var KEY_VEL = 'briefing-chargeplus-leitura-vel';
  var VELS = [1, 1.25, 0.85];
  var VEL_NOME = { '1': 'normal', '1.25': 'mais rápida', '0.85': 'mais lenta' };
  var body = document.body;
  var synth = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  var podeAudio = !!window.Audio;

  var S = B.etapas;
  var N = S[S.length - 1].review ? S.length : S.length + 1;

  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function suave() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
  function semTags(t) { var d = document.createElement('div'); d.innerHTML = String(t || ''); return d.textContent.replace(/\s+/g, ' ').trim(); }
  function ponto(t) { t = String(t || '').trim(); return t ? (/[.!?:…]$/.test(t) ? t : t + '.') : ''; }
  function lista(arr) { return arr.length < 2 ? arr.join('') : arr.slice(0, -1).join('; ') + '; ou ' + arr[arr.length - 1]; }

  /* ---------- Manifest ---------- */
  var manifest = null;     // objeto quando carregou; false quando falhou
  var modo = '';           // 'audio' | 'tts' | '' (nenhuma voz disponível)
  var pronto = fetch('audio/manifest.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (j) { if (!j || typeof j !== 'object') throw 0; manifest = j; })
    .catch(function () { manifest = false; })
    .then(function () {
      modo = (manifest && podeAudio) ? 'audio' : (synth ? 'tts' : '');
      if (!modo) body.classList.add('sem-voz');
    });

  /* ---------- Roteiro: trechos da tela atual ---------- */
  function campo(id) {
    for (var i = 0; i < S.length; i++) for (var j = 0; S[i].f && j < S[i].f.length; j++) if (S[i].f[j].id === id) return S[i].f[j];
    return null;
  }
  function textoCampo(f) {
    var t = ponto(f.l) + (f.req ? ' Obrigatória.' : '') + (f.h ? ' ' + ponto(f.h) : '');
    if (f.k === 'multi') t += ' Você pode marcar mais de uma opção: ' + lista(f.o) + '.';
    else if (f.k === 'one') t += (f.o.length > 1 ? ' As opções são: ' + lista(f.o) + '.' : ' Para aceitar, toque em ' + f.o[0] + '.');
    else t += ' Toque no campo e escreva.';
    return t;
  }
  function trechoIntro() {
    var i = B.intro || {};
    return {
      key: 'intro', tela: 'abertura', titulo: 'Boas-vindas',
      el: function () { return document.getElementById('hero-txt'); },
      texto: function () { return 'Olá! ' + ponto(i.titulo) + ' ' + ponto(i.texto) + ' ' + (i.itens || []).map(ponto).join(' '); }
    };
  }
  function trechoCampo(f) {
    return {
      key: 'q-' + f.id, tela: 'form', titulo: f.l,
      el: function () { return panel.querySelector('[data-f="' + f.id + '"]'); },
      texto: function () { return textoCampo(f); }
    };
  }
  function roteiro() {
    var tipo = panel.dataset.tipo, i = +panel.dataset.i || 0, r = [];
    if (tipo === 'etapa' && S[i] && S[i].f) {
      r.push({
        key: 'etapa-' + i, tela: 'form', titulo: S[i].t,
        el: function () { return panel.querySelector('h2'); },
        texto: function () { return 'Etapa ' + (i + 1) + ' de ' + N + ': ' + ponto(S[i].t) + ' ' + semTags(S[i].why); }
      });
      S[i].f.forEach(function (f) { r.push(trechoCampo(f)); });
    } else if (tipo === 'revisao') {
      r.push({
        key: 'revisao', tela: 'form', titulo: 'Revise suas respostas',
        el: function () { return panel.querySelector('h2'); },
        texto: function () { var p = document.getElementById('rev-txt'); return 'Revise suas respostas. ' + (p ? p.textContent : ''); }
      });
    } else if (tipo === 'enviado') {
      r.push({
        key: 'enviado', tela: 'form', titulo: 'Respostas recebidas',
        el: function () { return document.getElementById('sucesso'); },
        texto: function () { var p = document.getElementById('sucesso'); return p ? p.textContent : ''; }
      });
    }
    return r;
  }

  /* ---------- Estado do player ---------- */
  var fila = [], pos = 0;
  var ativo = false;        // player aberto (leitura guiada ligada)
  var tocando = false;
  var esperando = false;    // pausou porque a cliente está respondendo
  var fim = false;          // acabou a fila da etapa
  var solo = null;          // botão "ouvir esta pergunta" fora da leitura guiada
  var parar1 = false;       // dentro da leitura guiada: tocar só este trecho e pausar
  var vel = +ler(KEY_VEL) || 1; if (VELS.indexOf(vel) < 0) vel = 1;
  var audio = podeAudio ? new Audio() : null;
  var ficha = 0;            // invalida callbacks de trechos antigos
  var emCurso = null;       // trecho carregado no momento: {key, tipo:'audio'|'tts'}
  var marcado = null;

  /* ---------- Interface ---------- */
  function ic(d, s, extra) {
    return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"' + (extra || '') + '>' + d + '</svg>';
  }
  var pl = document.createElement('div');
  pl.className = 'pl'; pl.id = 'pl'; pl.hidden = true;
  pl.setAttribute('role', 'region'); pl.setAttribute('aria-label', 'Narração guiada');
  pl.innerHTML =
    '<div class="pl-info"><span class="pl-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
    '<div class="pl-txt"><span class="pl-k"><span id="pl-k">Narração</span><span id="pl-n"></span></span><strong class="pl-t" id="pl-t"></strong></div>' +
    '<button type="button" class="pl-b" id="pl-x" aria-label="Encerrar a narração" title="Encerrar a narração">' + ic('<path d="M6 6l12 12M18 6L6 18"/>', 20) + '</button></div>' +
    '<div class="pl-bar" id="pl-bar" role="progressbar" aria-label="Progresso do trecho" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><b></b></div>' +
    '<div class="pl-ctl">' +
    '<button type="button" class="pl-b pl-vel" id="pl-vel"></button>' +
    '<button type="button" class="pl-b" id="pl-prev" aria-label="Trecho anterior" title="Trecho anterior">' + ic('<path d="M18.500 6.500v11L9.500 12Z" fill="currentColor"/><path d="M6 6v12"/>') + '</button>' +
    '<button type="button" class="pl-play" id="pl-play">' + ic('<path d="M8 5.500v13l11-6.500Z" fill="currentColor"/>', 24, ' class="i-play"') + ic('<path d="M8.500 6v12M15.500 6v12" stroke-width="3"/>', 24, ' class="i-pause"') + '<span class="rot" id="pl-rot"></span></button>' +
    '<button type="button" class="pl-b" id="pl-next" aria-label="Próximo trecho" title="Próximo trecho">' + ic('<path d="M5.500 6.500v11l9-5.500Z" fill="currentColor"/><path d="M18 6v12"/>') + '</button>' +
    '<button type="button" class="pl-b" id="pl-rep" aria-label="Repetir a etapa desde o começo" title="Repetir a etapa">' + ic('<path d="M4 12a8 8 0 1 0 2.600-5.900"/><path d="M4 4.500v4.500h4.500"/>') + '</button>' +
    '</div>';
  body.appendChild(pl);
  var $ = function (id) { return document.getElementById(id); };
  var elK = $('pl-k'), elT = $('pl-t'), elBar = $('pl-bar'), elPlay = $('pl-play'), elRot = $('pl-rot'), elVel = $('pl-vel');
  var topo = $('guia-toggle'), topoT = $('guia-toggle-t');

  function barra(p) {
    p = Math.max(0, Math.min(1, p || 0));
    elBar.firstChild.style.width = (p * 100).toFixed(1) + '%';
    elBar.setAttribute('aria-valuenow', Math.round(p * 100));
  }
  function pinta() {
    var t = fila[pos];
    pl.classList.toggle('tocando', tocando);
    medePlayer();
    var tipo = panel.dataset.tipo;
    elK.textContent = tocando ? 'Narração' : (fim ? (tipo === 'etapa' ? 'Fim desta etapa' : 'Fim da leitura') : (esperando ? 'Sua vez' : 'Pausada'));
    $('pl-n').textContent = fila.length ? 'Trecho ' + (pos + 1) + ' de ' + fila.length : '';
    elT.textContent = fim ? (tipo === 'etapa' ? 'Responda e toque em Continuar' : (tipo === 'revisao' ? 'Confira e envie quando quiser' : 'Tudo certo por aqui')) : (t ? t.titulo : '');
    var rot = tocando ? '' : (fim ? 'Ouvir de novo' : (esperando ? 'Continuar' : ''));
    elRot.textContent = rot;
    elPlay.classList.toggle('txt', !!rot);
    elPlay.setAttribute('aria-label', tocando ? 'Pausar a narração' : (fim ? 'Ouvir de novo' : 'Continuar a narração'));
    $('pl-prev').disabled = pos <= 0;
    $('pl-next').disabled = pos >= fila.length - 1;
    elVel.textContent = String(vel).replace('.', ',') + '×';
    elVel.setAttribute('aria-label', 'Velocidade da voz: ' + VEL_NOME[String(vel)] + '. Toque para mudar');
    elVel.title = 'Velocidade da voz';
    if (topo) { topo.setAttribute('aria-pressed', ativo ? 'true' : 'false'); topoT.textContent = ativo ? 'Ouvindo' : 'Ouvir'; }
  }
  // reserva no fim do conteúdo a altura do player, para ele nunca cobrir um campo
  function medePlayer() {
    document.documentElement.style.setProperty('--pl-h', (ativo && !pl.hidden ? pl.offsetHeight + 24 : 0) + 'px');
  }
  function livraDoPlayer(el) {
    if (!ativo || !el) return;
    var r = el.getBoundingClientRect(), base = innerHeight - pl.offsetHeight - 24;
    if (r.bottom > base) scrollBy({ top: r.bottom - base, behavior: suave() });
  }
  function marca(el) {
    if (marcado) marcado.classList.remove('lendo');
    marcado = el || null;
    if (!el) return;
    el.classList.add('lendo');
    var alvo = el.classList.contains('f') ? el : (el.closest('.f') || el);
    var r = alvo.getBoundingClientRect(), topoLivre = 80, baseLivre = innerHeight - (ativo ? pl.offsetHeight + 24 : 16);
    if (r.top < topoLivre || r.bottom > baseLivre) {
      var y = r.height > baseLivre - topoLivre ? r.top - topoLivre - 8 : r.top - topoLivre - (baseLivre - topoLivre - r.height) / 2;
      scrollBy({ top: y, behavior: suave() });
    }
  }
  function tela(nome) {
    var ab = nome === 'abertura';
    if (body.classList.contains('abertura') === ab) return;
    body.classList.toggle('abertura', ab);
    body.classList.toggle('narrando', ab);
    scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- Motor ---------- */
  function calar() {
    ficha++; emCurso = null;
    if (audio) { audio.pause(); }
    if (synth) synth.cancel();
  }
  function proximo() {
    if (solo) return pararSolo();
    if (parar1) { parar1 = false; tocando = false; esperando = true; pos = Math.min(pos + 1, fila.length - 1); barra(0); marcaAtual(); pinta(); return; }
    if (pos >= fila.length - 1) {
      // acabou a etapa (se o último trecho era a abertura, mostra o formulário)
      tocando = false; fim = true; barra(1); tela('form'); marca(null); pinta(); return;
    }
    pos++; toca();
  }
  // fala um trecho com a voz do aparelho (reserva quando o mp3 daquele trecho não existe ou não carrega)
  function fala(t, minha) {
    if (!synth) return false;
    var txt = (manifest && manifest[t.key] && manifest[t.key].texto) || t.texto();
    if (!txt) return false;
    emCurso = { key: t.key, tipo: 'tts' };
    var u = new SpeechSynthesisUtterance(txt);
    u.lang = 'pt-BR'; u.rate = vel;
    var v = vozDoAparelho(); if (v) u.voice = v;
    u.onboundary = function (e) { if (minha === ficha && txt.length) barra(e.charIndex / txt.length); };
    u.onend = function () { if (minha === ficha) proximo(); };
    u.onerror = function (e) { if (minha === ficha && e.error !== 'canceled' && e.error !== 'interrupted') proximo(); };
    synth.speak(u);
    return true;
  }
  // o mp3 deste trecho falhou: fala só este trecho com a voz do aparelho e segue; sem voz, pula
  function reserva(t, minha) {
    if (!fala(t, minha)) setTimeout(function () { if (minha === ficha) proximo(); }, 0);
  }
  function marcaAtual() { var t = fila[pos]; marca(t && t.el ? t.el() : null); }
  function toca() {
    var t = fila[pos];
    if (!t) return;
    calar();
    var minha = ficha;
    fim = false; esperando = false; tocando = true; barra(0);
    if (!solo) tela(t.tela);
    marcaAtual(); pinta();

    if (modo === 'audio') {
      var m = manifest[t.key];
      if (!m || !m.src) return reserva(t, minha);
      emCurso = { key: t.key, tipo: 'audio' };
      audio.onended = function () { if (minha === ficha) proximo(); };
      audio.onerror = function () { if (minha === ficha) reserva(t, minha); };
      audio.onplaying = function () { if (minha === ficha) audio.playbackRate = vel; };
      audio.ontimeupdate = function () { if (minha === ficha && audio.duration) barra(audio.currentTime / audio.duration); };
      audio.src = m.src;
      audio.defaultPlaybackRate = vel; audio.playbackRate = vel;
      var p = audio.play();
      if (p && p.catch) p.catch(function (e) {
        if (minha !== ficha) return;
        // bloqueio de autoplay: fica pausado esperando o toque. Erros de mídia chegam pelo onerror.
        if (e && e.name === 'NotAllowedError') { tocando = false; pinta(); }
      });
      return;
    }
    if (modo === 'tts' && fala(t, minha)) return;
    tocando = false; pinta();
  }
  function vozDoAparelho() {
    var vs = synth.getVoices().filter(function (v) { return /^pt[-_]BR/i.test(v.lang); });
    if (!vs.length) vs = synth.getVoices().filter(function (v) { return /^pt/i.test(v.lang); });
    var pref = [/natural/i, /francisca/i, /google/i, /luciana/i];
    for (var i = 0; i < pref.length; i++) for (var j = 0; j < vs.length; j++) if (pref[i].test(vs[j].name)) return vs[j];
    return vs[0] || null;
  }
  function pausa(porResposta) {
    if (!tocando) return;
    tocando = false; esperando = !!porResposta;
    if (emCurso && emCurso.tipo === 'audio' && audio) audio.pause();
    else { ficha++; emCurso = null; if (synth) synth.cancel(); }   // pausar a voz do aparelho falha em vários celulares: recomeça o trecho
    pinta();
  }
  function continua() {
    if (fim) { pos = inicioEtapa(); return toca(); }
    var t = fila[pos];
    if (t && emCurso && emCurso.tipo === 'audio' && emCurso.key === t.key && audio.currentTime > 0 && !audio.ended && !audio.error) {
      tocando = true; esperando = false; pinta();
      var p = audio.play(); if (p && p.catch) p.catch(function () { tocando = false; pinta(); });
    } else toca();
  }
  function inicioEtapa() { for (var i = 0; i < fila.length; i++) if (fila[i].tela === 'form') return i; return 0; }

  function abre(comIntro, tocar) {
    pronto.then(function () {
      if (!modo) { tela('form'); return; }
      pararSolo();
      ativo = true; body.classList.add('guia-on'); pl.hidden = false; medePlayer();
      fila = (comIntro ? [trechoIntro()] : []).concat(roteiro());
      pos = 0; fim = false; esperando = false; parar1 = false;
      if (tocar) toca(); else { tocando = false; tela('form'); pinta(); }
    });
  }
  function fecha() {
    calar();
    ativo = false; tocando = false; parar1 = false;
    body.classList.remove('guia-on'); pl.hidden = true; medePlayer();
    tela('form'); marca(null); pinta();
  }

  /* ---------- "Ouvir esta pergunta" ---------- */
  function pararSolo() {
    if (!solo) return;
    calar();
    solo.btn.classList.remove('tocando');
    solo.btn.setAttribute('aria-label', 'Ouvir: ' + solo.l);
    solo = null; tocando = false; marca(null);
  }
  function ouvirPergunta(btn) {
    var f = campo(btn.dataset.ouvir);
    if (!f) return;
    if (solo && solo.btn === btn) return pararSolo();
    pronto.then(function () {
      if (!modo) return;
      if (ativo) {
        for (var i = 0; i < fila.length; i++) if (fila[i].key === 'q-' + f.id) { pos = i; parar1 = true; return toca(); }
        return;
      }
      pararSolo();
      fila = [trechoCampo(f)]; pos = 0;
      solo = { btn: btn, l: f.l };
      btn.classList.add('tocando');
      btn.setAttribute('aria-label', 'Parar a leitura: ' + f.l);
      toca();
    });
  }

  /* ---------- Eventos ---------- */
  pl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'pl-play') { if (tocando) pausa(false); else continua(); }
    else if (b.id === 'pl-prev') { if (pos > 0) { pos--; parar1 = false; toca(); } }
    else if (b.id === 'pl-next') { if (pos < fila.length - 1) { pos++; parar1 = false; toca(); } }
    else if (b.id === 'pl-rep') { pos = inicioEtapa(); parar1 = false; toca(); }
    else if (b.id === 'pl-x') { gravar(KEY, 'ler'); fecha(); }
    else if (b.id === 'pl-vel') {
      vel = VELS[(VELS.indexOf(vel) + 1) % VELS.length]; gravar(KEY_VEL, String(vel));
      if (audio) { audio.defaultPlaybackRate = vel; audio.playbackRate = vel; }
      if (tocando && emCurso && emCurso.tipo === 'tts') toca();
      pinta();
    }
  });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('.ouvir'); if (b) ouvirPergunta(b);
  });
  // a cliente começou a responder: a voz espera
  panel.addEventListener('input', function (e) {
    if (e.target.id === 'hp_site' || e.target.id === 'out') return;
    if (solo) return pararSolo();
    if (ativo && tocando) pausa(true);
  });
  // mudou a etapa: lê a nova
  document.addEventListener('briefing:etapa', function (e) {
    marcado = null;
    if (solo) pararSolo();
    if (!ativo || !e.detail || !e.detail.mudou) return;
    var estava = tocando;
    calar();
    fila = roteiro(); pos = 0; parar1 = false; fim = false; esperando = false; tocando = false; barra(0);
    if (estava) toca(); else pinta();   // só segue falando sozinha se já estava falando
  });
  if (topo) {
    topo.hidden = false;
    topo.addEventListener('click', function () {
      if (ativo) { gravar(KEY, 'ler'); fecha(); }
      else { gravar(KEY, 'voz'); abre(false, true); }
    });
  }
  $('guia-voz').addEventListener('click', function () { gravar(KEY, 'voz'); abre(true, true); body.classList.add('narrando'); });
  $('guia-ler').addEventListener('click', function () {
    gravar(KEY, 'ler'); tela('form');
    var h = panel.querySelector('h2'); if (h) h.focus({ preventScroll: true });
  });
  window.addEventListener('pagehide', calar);
  window.addEventListener('resize', medePlayer);
  // campo focado (teclado ou toque) fica sempre acima do player
  panel.addEventListener('focusin', function (e) {
    if (e.target.matches('input,textarea,button,a')) setTimeout(function () { livraDoPlayer(e.target.closest('.op') || e.target); }, 50);
  });

  /* ---------- Abertura ---------- */
  var escolha = ler(KEY);
  if (escolha !== 'voz' && escolha !== 'ler') body.classList.add('abertura');   // primeira visita: mostra o convite
  else if (escolha === 'voz') abre(false, false);                                // já escolheu ouvir: player pronto, esperando o toque
  pinta();
})();
