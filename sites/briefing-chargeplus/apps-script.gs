/**
 * Briefing ChargePlus: recebe as respostas do formulário e grava numa planilha Google.
 *
 * COMO IMPLANTAR (uma vez só, uns 5 minutos)
 *  1. Crie uma planilha nova no Google Sheets (ex.: "Briefings ChargePlus"), com a conta da agência.
 *  2. Na planilha: Extensões > Apps Script. Apague o conteúdo de Código.gs e cole este arquivo inteiro.
 *  3. (Opcional) Preencha EMAIL_AVISO abaixo para receber um e-mail a cada envio. Salve (Ctrl+S).
 *  4. Clique em Implantar > Nova implantação > engrenagem > "App da Web".
 *       Descrição: Briefing
 *       Executar como: Eu (sua conta)
 *       Quem pode acessar: Qualquer pessoa
 *     Clique em Implantar e autorize o acesso (Avançado > Acessar projeto, se o Google avisar
 *     que o app não foi verificado: é o seu próprio script).
 *  5. Copie a "URL do app da Web" (termina em /exec) e cole em config.js, no campo ENDPOINT.
 *  6. Teste: abra a URL /exec no navegador; deve aparecer {"ok":true,"status":"online"}.
 *
 * AO ALTERAR ESTE SCRIPT: Implantar > Gerenciar implantações > lápis > Versão: "Nova versão" > Implantar.
 * Assim a URL /exec continua a mesma. ("Nova implantação" gera uma URL nova e exigiria trocar o config.js.)
 *
 * O que ele faz: cada envio vira uma linha na aba ABA. As colunas são criadas sozinhas a partir dos ids
 * das perguntas (perguntas.js); se uma pergunta nova aparecer, ganha uma coluna nova no fim.
 * A linha 2 guarda o texto de cada pergunta, para facilitar a leitura.
 */

// ===== Configuração =====
var EMAIL_AVISO = '';          // ex.: 'contato@chargeplus.com.br'. Vazio = não envia e-mail.
var ABA = 'Respostas';         // nome da aba onde as respostas são gravadas
var SPREADSHEET_ID = '';       // vazio = usa a planilha onde este script foi criado (recomendado)
var MAX_CAMPO = 5000;          // limite de caracteres por resposta (evita abuso)

var FIXAS = ['Data/hora', 'Cliente', 'Página'];

function doGet() {
  return json_({ ok: true, status: 'online' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var dados = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var resp = dados.respostas;
    if (!resp || typeof resp !== 'object') return json_({ ok: false, erro: 'sem respostas' });

    var cliente = String(dados.cliente || 'geral').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60) || 'geral';
    var rotulos = dados.rotulos || {};
    var ids = Object.keys(resp).filter(function (k) { return /^[A-Za-z0-9_-]{1,60}$/.test(k); }).slice(0, 200);

    lock.waitLock(20000);
    var ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(ABA) || ss.insertSheet(ABA);

    // Cabeçalhos dinâmicos: linha 1 = ids, linha 2 = texto da pergunta
    var cab = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : [];
    if (!cab.length || cab[0] !== FIXAS[0]) {
      cab = FIXAS.slice();
      sh.getRange(1, 1, 1, cab.length).setValues([cab]);
      sh.getRange(2, 1, 1, cab.length).setValues([['(pergunta)', '', '']]);
      sh.setFrozenRows(2);
      sh.getRange(1, 1, 1, cab.length).setFontWeight('bold');
    }
    var novos = ids.filter(function (id) { return cab.indexOf(id) < 0; });
    if (novos.length) {
      var ini = cab.length + 1;
      sh.getRange(1, ini, 1, novos.length).setValues([novos]).setFontWeight('bold');
      sh.getRange(2, ini, 1, novos.length).setValues([novos.map(function (id) { return limpa_(rotulos[id] || ''); })]).setFontStyle('italic');
      cab = cab.concat(novos);
    }

    var agora = new Date();
    var linha = cab.map(function (col) {
      if (col === 'Data/hora') return agora;
      if (col === 'Cliente') return cliente;
      if (col === 'Página') return limpa_(dados.pagina || '');
      return Object.prototype.hasOwnProperty.call(resp, col) ? limpa_(resp[col]) : '';
    });
    sh.appendRow(linha);
    lock.releaseLock();

    if (EMAIL_AVISO) {
      try {
        var corpo = ['Novo briefing recebido.', '', 'Cliente: ' + cliente, 'Data: ' + agora.toLocaleString('pt-BR'), ''];
        ids.forEach(function (id) { corpo.push((limpa_(rotulos[id]) || id) + ': ' + (limpa_(resp[id]) || '—')); });
        corpo.push('', 'Planilha: ' + ss.getUrl());
        var nome = limpa_(resp.nome) || cliente;
        MailApp.sendEmail({
          to: EMAIL_AVISO,
          subject: 'Novo briefing: ' + nome,
          body: corpo.join('\n'),
          replyTo: emailOk_(resp.email) ? resp.email : undefined
        });
      } catch (errMail) { console.error(errMail); }
    }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    try { lock.releaseLock(); } catch (x) {}
    return json_({ ok: false, erro: String(err) });
  }
}

// Texto simples; impede que uma resposta começando com = + - @ vire fórmula na planilha
function limpa_(v) {
  var s = Array.isArray(v) ? v.join(', ') : String(v == null ? '' : v);
  s = s.slice(0, MAX_CAMPO);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function emailOk_(v) {
  return typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
