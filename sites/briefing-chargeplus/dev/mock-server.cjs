/* Servidor falso para desenvolver o front do briefing sem o servidor real.
 * Node puro, sem dependências. Serve a pasta do site e imita o contrato (sites/briefing-agente/CONTRATO.md).
 *
 *   node dev/mock-server.cjs [porta]        (padrão 4350)
 *
 * Abrir:  http://localhost:4350/c/lumiere-bronze   (tema lumiere)
 *         http://localhost:4350/c/studio-aurora    (tema neutro, outra paleta)
 *         http://localhost:4350/painel/
 *
 * Atalhos de teste (só existem aqui):
 *   - mensagem com "#erro"   → o agente responde com `event: erro`
 *   - mensagem com "#cai"    → a resposta é cortada no meio, sem `fim`
 *   - mensagem com "#fim"    → o agente encerra (concluido:true)
 *   - POST /__mock/config {"audio422":true|false,"atraso":35} → força 422 no áudio / muda o ritmo do streaming
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = path.resolve(__dirname, '..');
const PORTA = Number(process.argv[2] || process.env.PORT || 4350);
const cfg = { audio422: false, atraso: 35 };

const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.cjs': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
/* A mesma política que o nginx vai aplicar: se algo inline escapar, quebra aqui também. */
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; form-action 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'";

/* 11 temas de base (estrutura de briefing de agência) + os próprios de cada cliente, como no servidor real. */
const BASE = [
  { id: 'negocio', titulo: 'O negócio' }, { id: 'problema', titulo: 'Desafio e oportunidade' }, { id: 'objetivos', titulo: 'Objetivos e metas' },
  { id: 'publico', titulo: 'Público-alvo' }, { id: 'mercado', titulo: 'Concorrência e diferenciais' }, { id: 'marca', titulo: 'Marca e comunicação' },
  { id: 'canais', titulo: 'Canais e histórico' }, { id: 'escopo', titulo: 'Escopo e entregáveis' }, { id: 'recursos', titulo: 'Investimento e prazos' },
  { id: 'decisao', titulo: 'Decisão e aprovação' }, { id: 'restricoes', titulo: 'Restrições e riscos' }
];
const TEMAS = BASE.concat([{ id: 'precos', titulo: 'Preços e agenda' }, { id: 'movimento', titulo: 'Movimento atual' }, { id: 'base_clientes', titulo: 'Base de clientes' }, { id: 'whatsapp', titulo: 'WhatsApp e operação' }]);
const CLIENTES = {
  'lumiere-bronze': {
    slug: 'lumiere-bronze', nome: 'Lumière Bronze', segmento: 'Espaço de bronzeamento', marca: { logo: '/img/lumiere-logo.jpg' },
    titulo: 'Vamos conhecer o seu espaço', subtitulo: 'Uma conversa com a nossa estrategista, por texto ou áudio, para montarmos uma proposta feita para o seu negócio.', temas: TEMAS
  },
  'studio-aurora': {
    slug: 'studio-aurora', nome: 'Studio Aurora', segmento: 'Estética e bem-estar', marca: {},
    titulo: 'Vamos conhecer o seu studio', subtitulo: 'Uma conversa por texto ou áudio para entender o seu negócio e preparar a sua proposta.', temas: BASE.slice(0, 6)
  }
};

/* Roteiro do agente: a cada resposta da cliente, alguns temas andam. */
const SAUDACAO = 'Olá! Que bom ter você aqui. Eu sou a assistente da Charge Plus e vou conversar com você sobre o {nome}.\n\nPode responder do seu jeito, **falando ou escrevendo**. Para começar: me conta como é o seu espaço hoje? Onde fica e há quanto tempo você atende?';
const ROTEIRO = [
  { cobre: ['negocio'], parcial: ['precos'], texto: 'Que história bonita, dá para sentir o carinho que você tem pelo lugar.\n\nE o que fez você procurar a gente agora? Qual é o **maior aperto** do negócio hoje?' },
  { cobre: ['problema', 'precos'], parcial: ['movimento'], texto: 'Entendi. Horário vazio no meio da semana pesa mesmo no fim do mês, e isso dá para resolver.\n\nSe daqui a três meses desse tudo certo, o que teria mudado? Pode chutar um número.' },
  { cobre: ['objetivos', 'movimento'], parcial: ['publico'], texto: 'Ótima meta, e dá para medir. Agora me fala das suas clientes: quem são, de onde vêm e por que escolhem você e não outro espaço?' },
  { cobre: ['publico', 'mercado', 'base_clientes'], parcial: ['marca'], texto: 'Perfeito. E a divulgação: o que você usa hoje (Instagram, WhatsApp, indicação) e o que já deu resultado? Já investiu em anúncio alguma vez?' },
  { cobre: ['marca', 'canais', 'whatsapp'], parcial: ['escopo'], texto: 'Anotado. Para fechar a parte prática: o que você espera receber da gente, e quanto faz sentido investir por mês para começar?' },
  { cobre: ['escopo', 'recursos'], parcial: ['decisao'], texto: 'Combinado. Última pergunta: a decisão é só sua ou mais alguém participa? E tem algo que **não pode** acontecer nesse projeto?' },
  { cobre: ['decisao', 'restricoes'], parcial: [], fim: true, texto: 'Maravilha, tenho tudo o que preciso. Muito obrigada pelo seu tempo e pela confiança!\n\nA equipe da Charge Plus vai ler as suas respostas com calma e preparar uma proposta feita para o seu espaço. Em breve a gente te chama no WhatsApp.' }
];
const TRANSCRICOES = [
  'A gente atende de terça a sábado, das nove às sete. A sessão avulsa sai por noventa reais e o pacote com quatro sai por trezentos e vinte.',
  'A maioria marca pelo WhatsApp, mas umas três por semana acabam faltando sem avisar.',
  'Eu queria lotar a agenda de terça e quarta, que são os dias mais parados.'
];

const sessoes = new Map();
const agora = () => new Date().toISOString();
const uuid = () => crypto.randomUUID();

function novoProgresso(slug) {
  return { cobertos: 0, total: CLIENTES[slug].temas.length, temas: CLIENTES[slug].temas.map((t) => ({ id: t.id, titulo: t.titulo, status: 'pendente' })) };
}
function marcar(s, ids, status) {
  ids.forEach((id) => { const t = s.progresso.temas.find((x) => x.id === id); if (t && t.status !== 'coberto') t.status = status; });   // ignora tema que a cliente não tem
  s.progresso.cobertos = s.progresso.temas.filter((t) => t.status === 'coberto').length;
}
function criarSessao(slug, extra) {
  const s = Object.assign({ id: uuid(), cliente: slug, mensagens: [], progresso: novoProgresso(slug), concluido: false, passo: 0, iniciadoEm: agora(), atualizadoEm: agora(), ocupada: false }, extra || {});
  sessoes.set(s.id, s);
  return s;
}
const publica = (s) => ({ id: s.id, cliente: s.cliente, concluido: s.concluido, mensagens: s.mensagens.map((m) => ({ autor: m.autor, texto: m.texto, audio: m.audio || undefined, em: m.em })), progresso: s.progresso });

/* ---------- Sessões de exemplo para o painel ---------- */
(function semear() {
  const min = (n) => new Date(Date.now() - n * 60000).toISOString();
  const nome = CLIENTES['lumiere-bronze'].nome;
  // 1) concluída
  const a = criarSessao('lumiere-bronze', { id: '11111111-1111-4111-8111-111111111111', iniciadoEm: min(60 * 26), atualizadoEm: min(60 * 25 + 20), concluido: true, passo: 6 });
  const falasA = [
    'Fica no Jardim Botânico, em Brasília. Abri faz dois anos, numa sala comercial com duas cabines.',
    'Terça e quarta ficam quase vazias, e toda semana umas três clientes faltam sem avisar. A sessão avulsa é R$ 90 e o pacote com quatro sai por R$ 320.',
    'Queria lotar terça e quarta e parar de perder horário com falta. Hoje faço umas 45 sessões por semana, queria chegar em 60.',
    'São mulheres de 25 a 45 anos, a maioria do bairro. Umas 40 voltam todo mês. Tem dois espaços parecidos na região, mais baratos, mas sem o meu acabamento.',
    'Posto no Instagram umas três vezes por semana e marco tudo pelo WhatsApp, na mão. Nunca fiz anúncio pago.',
    'Queria alguém cuidando dos anúncios e da confirmação de horário. Consigo investir uns R$ 800 por mês para começar.',
    'A decisão é minha. Só não quero promoção que desvalorize o serviço.'
  ];
  a.mensagens.push({ autor: 'agente', texto: SAUDACAO.replace('{nome}', nome), em: min(60 * 26) });
  falasA.forEach((f, i) => {
    const audio = i === 1 || i === 3;
    a.mensagens.push({ autor: 'cliente', texto: f, audio: audio || undefined, audioUrl: audio ? '/api/admin/audio/' + a.id + '/fala-' + i + '.mp3' : undefined, em: min(60 * 26 - 3 - i * 5) });
    a.mensagens.push({ autor: 'agente', texto: ROTEIRO[i].texto, em: min(60 * 26 - 4 - i * 5) });
  });
  marcar(a, TEMAS.map((t) => t.id), 'coberto');
  a.briefing = briefingFinal();
  a.custoUSD = 0.412;
  a.resumo = a.briefing.final.resumo_executivo.slice(0, 160);

  // 2) em andamento, lumière
  const b = criarSessao('lumiere-bronze', { id: '22222222-2222-4222-8222-222222222222', iniciadoEm: min(52), atualizadoEm: min(12), passo: 2 });
  b.mensagens.push({ autor: 'agente', texto: SAUDACAO.replace('{nome}', nome), em: min(52) });
  b.mensagens.push({ autor: 'cliente', texto: 'É um espaço pequeno em Águas Claras, atendo sozinha desde 2023.', em: min(50) });
  b.mensagens.push({ autor: 'agente', texto: ROTEIRO[0].texto, em: min(50) });
  b.mensagens.push({ autor: 'cliente', texto: 'A sessão avulsa é R$ 80. Ainda não tenho pacote, mas penso em criar.', audio: true, audioUrl: '/api/admin/audio/' + b.id + '/fala-1.mp3', em: min(13) });
  b.mensagens.push({ autor: 'agente', texto: ROTEIRO[1].texto, em: min(12) });
  marcar(b, ['negocio', 'precos'], 'coberto'); marcar(b, ['problema', 'movimento'], 'parcial');
  b.briefing = { temas: { negocio: { status: 'coberto', resumo: 'Espaço pequeno em Águas Claras; atende sozinha desde 2023.' }, precos: { status: 'coberto', resumo: 'Sessão avulsa a R$ 80. Sem pacote, mas quer criar. Em aberto: horários de atendimento.' }, problema: { status: 'parcial', resumo: 'Sente que perde clientes para concorrentes com pacote. Em aberto: causa e o que já tentou.' }, movimento: { status: 'parcial', resumo: 'Cerca de 20 sessões por semana (estimativa).' } } };
  b.custoUSD = 0.061;
  b.resumo = 'Atende sozinha em Águas Claras; sessão a R$ 80, sem pacote.';

  // 3) em andamento, outro cliente, recém-iniciada
  const c = criarSessao('studio-aurora', { id: '33333333-3333-4333-8333-333333333333', iniciadoEm: min(60 * 5), atualizadoEm: min(60 * 5 - 2), passo: 0 });
  c.mensagens.push({ autor: 'agente', texto: SAUDACAO.replace('{nome}', 'Studio Aurora'), em: min(60 * 5) });
  c.briefing = { temas: {} };
  c.resumo = 'Abriu a conversa e ainda não respondeu.';
})();

/* Documento final no formato do finalizar_briefing do servidor real. */
function briefingFinal() {
  return {
    temas: {
      negocio: { status: 'coberto', resumo: 'Espaço de bronzeamento natural e a jato no Jardim Botânico (Brasília), aberto há 2 anos, com 2 cabines. A dona atende sozinha. Responde: Camila, proprietária.' },
      problema: { status: 'coberto', resumo: 'Ocupação desigual: terça e quarta quase vazias, e cerca de 3 faltas por semana sem aviso. Nunca tentou confirmação automática nem anúncio.' },
      objetivos: { status: 'coberto', resumo: 'Subir de 45 para 60 sessões por semana em 3 meses e reduzir as faltas pela metade.' },
      publico: { status: 'coberto', resumo: 'Mulheres de 25 a 45 anos, do próprio bairro; cerca de 40 recorrentes por mês. Chegam por indicação e Instagram.' },
      mercado: { status: 'coberto', resumo: 'Dois concorrentes na região, mais baratos. Diferencial percebido: acabamento e atendimento individual. Em aberto: nomes e preços dos concorrentes.' },
      marca: { status: 'coberto', resumo: 'Quer ser percebida como cuidadosa, elegante e de confiança. Identidade em chocolate e dourado. Não quer promoção que desvalorize.' },
      canais: { status: 'coberto', resumo: 'Instagram orgânico, 3 posts por semana; WhatsApp para tudo; nunca anunciou. Sem sistema de agenda.' },
      escopo: { status: 'coberto', resumo: 'Espera gestão de anúncios locais e confirmação automática de horários. Ela mesma segue postando.' },
      recursos: { status: 'coberto', resumo: 'Cerca de R$ 800 por mês para começar. Quer iniciar em janeiro, antes do pico do verão.' },
      decisao: { status: 'coberto', resumo: 'Decide sozinha. Prefere contato por WhatsApp, à tarde. Não avalia outras empresas.' },
      restricoes: { status: 'coberto', resumo: 'Não aceita promoção agressiva. Teve experiência ruim com um social media que sumiu.' },
      precos: { status: 'coberto', resumo: 'Avulsa R$ 90; pacote com 4 por R$ 320. Atende de terça a sábado, das 9h às 19h.' },
      movimento: { status: 'coberto', resumo: 'Cerca de 45 sessões por semana (estimativa); sexta e sábado lotam.' },
      base_clientes: { status: 'coberto', resumo: 'Cerca de 300 contatos no WhatsApp (estimativa), sem lista organizada. Em aberto: consentimento para contato.' },
      whatsapp: { status: 'coberto', resumo: 'WhatsApp comum, no celular pessoal. Responde entre um atendimento e outro; demora em horário de pico.' }
    },
    final: {
      resumo_executivo: 'Espaço de bronzeamento com dois anos de operação, clientela fiel de bairro e agenda inteira no WhatsApp. O gargalo não é procura: é ocupação desigual (terça e quarta vazias) e cerca de três faltas por semana sem aviso, o que representa perto de R$ 1.080 por mês em horário perdido. Nunca anunciou, então há espaço para crescer com investimento pequeno e bem dirigido. A dona decide sozinha, tem R$ 800 por mês para começar e quer iniciar em janeiro.',
      contexto_negocio: 'A Lumière Bronze fica em uma sala comercial no Jardim Botânico, em Brasília, com duas cabines. Oferece bronzeamento natural com fita e a jato. A proprietária atende sozinha, de terça a sábado, e o negócio está estável há cerca de um ano.',
      desafio: 'Sexta e sábado lotam, mas terça e quarta ficam quase vazias. Além disso, cerca de três clientes por semana faltam sem avisar e o horário se perde. A causa que ela enxerga: confirmação feita à mão, quando dá tempo, e nenhuma ação para os dias fracos. Nunca tentou lembrete automático nem anúncio.',
      objetivos: [
        { objetivo: 'Ocupar os dias fracos', meta: '60 sessões por semana', prazo: '3 meses', ponto_de_partida: '45 por semana (estimativa)' },
        { objetivo: 'Reduzir faltas sem aviso', meta: 'No máximo 1 por semana', prazo: '2 meses', ponto_de_partida: '3 por semana' },
        { objetivo: 'Ser lembrada no bairro', meta: 'Não definida', prazo: 'Contínuo', ponto_de_partida: 'Só indicação e Instagram orgânico' }
      ],
      publico_alvo: 'Mulheres de 25 a 45 anos, moradoras do Jardim Botânico e arredores, que se cuidam com regularidade. Cerca de 40 voltam todo mês. Chegam por indicação de amigas e pelo Instagram. A principal objeção é o preço em comparação com os concorrentes.',
      concorrencia_diferenciais: 'Dois espaços parecidos na região, com preço menor. O diferencial da Lumière é o acabamento do bronze e o atendimento individual, sem pressa. Ela não soube dizer os preços exatos dos concorrentes.',
      marca_tom: 'Quer ser percebida como cuidadosa, elegante e de confiança. Tom próximo, sem gíria e sem apelo a promoção. Identidade visual pronta (chocolate e dourado), com logo e perfil organizado.',
      canais_historico: 'Instagram com três posts por semana, feitos por ela. WhatsApp comum para agendar, confirmar e tirar dúvidas. Nunca fez anúncio pago e não usa sistema de agenda. Tem cerca de 300 contatos no celular, sem lista organizada.',
      escopo_esperado: ['Gestão de anúncios locais para terça e quarta', 'Confirmação automática de horário com lembrete na véspera', 'Organização da lista de clientes para reativação', 'Ela continua cuidando dos posts do dia a dia'],
      investimento: 'Cerca de R$ 800 por mês para começar, somando serviço e verba de anúncio. Aceita rever depois de ver resultado.',
      prazos: 'Quer começar em janeiro, antes do pico do verão. Espera ver diferença na agenda em até 60 dias.',
      decisao: 'Decide sozinha. Prefere falar por WhatsApp, à tarde. Não está avaliando outras empresas no momento.',
      restricoes_riscos: ['Não aceita promoção agressiva nem desconto que desvalorize o serviço', 'Experiência ruim com um social media que parou de responder', 'WhatsApp no celular pessoal, sem backup da lista de contatos'],
      numeros: [
        { rotulo: 'Sessão avulsa', valor: 'R$ 90', estimativa: false }, { rotulo: 'Pacote com 4', valor: 'R$ 320', estimativa: false },
        { rotulo: 'Sessões por semana', valor: '45', estimativa: true }, { rotulo: 'Recorrentes por mês', valor: '40', estimativa: true },
        { rotulo: 'Faltas por semana', valor: '3', estimativa: false }, { rotulo: 'Investimento mensal', valor: 'R$ 800', estimativa: false },
        { rotulo: 'Contatos no WhatsApp', valor: '300', estimativa: true }, { rotulo: 'Cabines', valor: '2', estimativa: false }
      ],
      pontos_chave: ['A procura existe; o problema é a distribuição ao longo da semana', 'As faltas custam perto de R$ 1.080 por mês', 'Toda a operação depende do WhatsApp pessoal da dona', 'Marca bem cuidada: dá para anunciar sem refazer identidade'],
      pendencias: ['Faturamento mensal não informado', 'Nomes e preços dos concorrentes', 'Se as clientes autorizaram receber mensagens (consentimento)'],
      proximos_passos: ['Propor confirmação automática com lembrete na véspera', 'Montar campanha local para terça e quarta, com oferta de pacote', 'Agendar conversa de 20 minutos para fechar números e começar em janeiro'],
      validado_pela_cliente: true,
      autorizou_uso: true
    }
  };
}

/* ---------- utilidades HTTP ---------- */
function json(res, status, obj) {
  const b = Buffer.from(JSON.stringify(obj));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': b.length, 'Cache-Control': 'no-store' });
  res.end(b);
}
function corpo(req, limite) {
  return new Promise((ok, falha) => {
    const partes = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > limite) { falha(Object.assign(new Error('grande'), { status: 413 })); req.destroy(); } else partes.push(c); });
    req.on('end', () => ok(Buffer.concat(partes)));
    req.on('error', falha);
  });
}
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
function arquivo(res, caminho, extra) {
  fs.stat(caminho, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('404'); }
    res.writeHead(200, Object.assign({ 'Content-Type': TIPOS[path.extname(caminho).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-store', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' }, extra || {}));
    fs.createReadStream(caminho).pipe(res);
  });
}
const MP3 = path.join(RAIZ, 'formulario', 'audio');
function umMp3(semente) {
  let lista = [];
  try { lista = fs.readdirSync(MP3).filter((f) => /^q-.*\.mp3$/.test(f)).sort(); } catch (e) { /* sem áudios */ }
  if (!lista.length) return null;
  let h = 0; for (const ch of String(semente)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return path.join(MP3, lista[h % lista.length]);
}

/* ---------- resposta do agente em SSE ---------- */
async function responder(req, res, s, dados) {
  const texto = String(dados.texto || '');
  const ev = (nome, obj) => res.write('event: ' + nome + '\ndata: ' + JSON.stringify(obj) + '\n\n');
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
  s.ocupada = true;
  let aberto = true;
  res.on('close', () => { aberto = false; s.ocupada = false; });
  try {
    if (!dados.inicio) s.mensagens.push({ autor: 'cliente', texto, audio: dados.audio ? true : undefined, em: agora() });
    await dormir(900); // "digitando"
    if (/#erro/.test(texto)) { ev('erro', { mensagem: 'O assistente ficou indisponível por um instante.' }); return res.end(); }

    let passo, fala;
    if (dados.inicio) fala = { texto: SAUDACAO.replace('{nome}', CLIENTES[s.cliente].nome) };
    else {
      passo = /#fim/.test(texto) ? ROTEIRO.length - 1 : Math.min(s.passo, ROTEIRO.length - 1);
      fala = ROTEIRO[passo];
    }
    const pedacos = fala.texto.match(/\s*\S+/g) || [];
    for (let i = 0; i < pedacos.length && aberto; i++) {
      ev('delta', { texto: pedacos[i] });
      if (/#cai/.test(texto) && i > 6) { res.destroy(); return; }
      if (i === Math.floor(pedacos.length / 3) && fala.cobre) { marcar(s, fala.cobre, 'coberto'); marcar(s, fala.parcial || [], 'parcial'); ev('progresso', s.progresso); }
      await dormir(cfg.atraso + Math.random() * cfg.atraso);
    }
    if (!aberto) return;
    if (!dados.inicio) s.passo = passo + 1;
    if (fala.fim) { s.concluido = true; marcar(s, TEMAS.map((t) => t.id), 'coberto'); s.briefing = briefingFinal(); }
    s.mensagens.push({ autor: 'agente', texto: fala.texto, em: agora() });
    s.atualizadoEm = agora();
    ev('fim', { texto: fala.texto, concluido: s.concluido, progresso: s.progresso });
    res.end();
  } finally { s.ocupada = false; }
}

/* ---------- rotas ---------- */
const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = decodeURIComponent(url.pathname);
  let m;
  try {
    if (p === '/__mock/config' && req.method === 'POST') { Object.assign(cfg, JSON.parse((await corpo(req, 1e4)).toString() || '{}')); return json(res, 200, cfg); }

    if (p.startsWith('/api/')) {
      if ((m = p.match(/^\/api\/cliente\/([^/]+)$/)) && req.method === 'GET') {
        const c = /^[a-z0-9-]+$/.test(m[1]) && CLIENTES[m[1]];
        return c ? json(res, 200, c) : json(res, 404, { mensagem: 'Cliente não encontrado' });
      }
      if (p === '/api/sessao' && req.method === 'POST') {
        const d = JSON.parse((await corpo(req, 1e4)).toString() || '{}');
        if (!CLIENTES[d.cliente]) return json(res, 404, { mensagem: 'Cliente não encontrado' });
        return json(res, 201, publica(criarSessao(d.cliente)));
      }
      if ((m = p.match(/^\/api\/sessao\/([^/]+)$/)) && req.method === 'GET') {
        const s = sessoes.get(m[1]);
        return s ? json(res, 200, publica(s)) : json(res, 404, { mensagem: 'Sessão não encontrada' });
      }
      if ((m = p.match(/^\/api\/sessao\/([^/]+)\/mensagem$/)) && req.method === 'POST') {
        const s = sessoes.get(m[1]);
        if (!s) return json(res, 404, { mensagem: 'Sessão não encontrada' });
        if (s.ocupada) return json(res, 429, { mensagem: 'Aguarde a resposta anterior terminar.' });
        const d = JSON.parse((await corpo(req, 2e4)).toString() || '{}');
        if (String(d.texto || '').length > 4000) return json(res, 400, { mensagem: 'Texto longo demais.' });
        return responder(req, res, s, d);
      }
      if ((m = p.match(/^\/api\/sessao\/([^/]+)\/audio$/)) && req.method === 'POST') {
        const s = sessoes.get(m[1]);
        if (!s) return json(res, 404, { mensagem: 'Sessão não encontrada' });
        const tipo = String(req.headers['content-type'] || '').split(';')[0].trim();
        if (!/^audio\/(webm|ogg|mp4)$/.test(tipo)) return json(res, 415, { mensagem: 'Formato de áudio não aceito: ' + tipo });
        const b = await corpo(req, 10 * 1024 * 1024);
        await dormir(1100);
        if (cfg.audio422 || b.length < 200) return json(res, 422, { mensagem: 'Não consegui entender o áudio' });
        s.nAudio = (s.nAudio || 0) + 1;
        return json(res, 200, { texto: TRANSCRICOES[(s.nAudio - 1) % TRANSCRICOES.length] });
      }
      if (p === '/api/voz' && req.method === 'GET') {
        const f = umMp3(url.searchParams.get('t') || '');
        await dormir(350);
        return f ? arquivo(res, f) : json(res, 503, { mensagem: 'Sem áudio de exemplo' });
      }
      if (p === '/api/admin/sessoes' && req.method === 'GET') {
        const lista = [...sessoes.values()].sort((a, b) => (a.atualizadoEm < b.atualizadoEm ? 1 : -1)).map((s) => ({
          id: s.id, cliente: s.cliente, nomeCliente: CLIENTES[s.cliente].nome, iniciadoEm: s.iniciadoEm, atualizadoEm: s.atualizadoEm,
          concluido: s.concluido, mensagens: s.mensagens.length, progresso: s.progresso, resumo: s.resumo || (s.mensagens.length > 1 ? 'Conversa em andamento.' : 'Abriu a conversa e ainda não respondeu.')
        }));
        return json(res, 200, lista);
      }
      if ((m = p.match(/^\/api\/admin\/sessao\/([^/]+)$/)) && req.method === 'GET') {
        const s = sessoes.get(m[1]);
        if (!s) return json(res, 404, { mensagem: 'Sessão não encontrada' });
        return json(res, 200, Object.assign(publica(s), { nomeCliente: CLIENTES[s.cliente].nome, iniciadoEm: s.iniciadoEm, atualizadoEm: s.atualizadoEm, custoUSD: s.custoUSD || 0.02, mensagens: s.mensagens.map((x) => ({ autor: x.autor, texto: x.texto, audio: x.audio || undefined, audioUrl: x.audioUrl, em: x.em })), briefing: s.briefing || { temas: {} } }));
      }
      if ((m = p.match(/^\/api\/admin\/audio\/([^/]+)\/([^/]+)$/)) && req.method === 'GET') {
        const f = umMp3(m[1] + m[2]);
        return f ? arquivo(res, f) : json(res, 404, { mensagem: 'Áudio não encontrado' });
      }
      return json(res, 404, { mensagem: 'Rota não encontrada' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    // o nginx entrega o mesmo index para /c/*
    if (/^\/c\/[^/]*\/?$/.test(p)) return arquivo(res, path.join(RAIZ, 'index.html'));
    // logo de cliente: em produção fica em /clientes/<slug>/ no servidor
    if (p === '/clientes/lumiere-bronze/logo.jpg') return arquivo(res, path.join(RAIZ, 'img', 'lumiere-logo.jpg'));
    let alvo = path.normalize(path.join(RAIZ, p));
    if (!alvo.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
    if (p.endsWith('/')) alvo = path.join(alvo, 'index.html');
    else if (fs.existsSync(alvo) && fs.statSync(alvo).isDirectory()) { res.writeHead(301, { Location: p + '/' }); return res.end(); }
    return arquivo(res, alvo);
  } catch (e) {
    if (!res.headersSent) json(res, e.status || 500, { mensagem: e.status === 413 ? 'Arquivo grande demais' : 'Erro no servidor falso: ' + e.message });
    else res.end();
  }
});
servidor.listen(PORTA, '127.0.0.1', () => console.log('briefing (servidor falso) em http://localhost:' + PORTA + '/c/lumiere-bronze  ·  painel: /painel/'));
