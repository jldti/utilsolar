// Agente de briefing — servidor (Node 20, ESM). Contrato em CONTRATO.md.
// Escuta só em 127.0.0.1; o nginx publica /api/ e protege /api/admin/ com senha.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { systemPrompt, ferramentas, temasDoCliente } from './prompt.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PORTA = +process.env.PORTA || 3350;
const DADOS = process.env.DADOS || '/var/lib/briefing-agente';
const VOZ_URL = process.env.VOZ_URL || 'http://127.0.0.1:3351';
const MODELO = process.env.MODELO || 'claude-opus-5-5';
const SESSOES = path.join(DADOS, 'sessoes');
const AUDIOS = path.join(DADOS, 'audios');
fs.mkdirSync(SESSOES, { recursive: true });
fs.mkdirSync(AUDIOS, { recursive: true });

const anthropic = new Anthropic(); // ANTHROPIC_API_KEY do ambiente (systemd EnvironmentFile)

/* ---------- clientes ---------- */
const SLUG = /^[a-z0-9-]{1,60}$/;
function carregarCliente(slug) {
  if (!SLUG.test(slug || '')) return null;
  try { return JSON.parse(fs.readFileSync(path.join(AQUI, 'clientes', slug + '.json'), 'utf8')); } catch { return null; }
}
const publico = (c) => ({ slug: c.slug, nome: c.nome, segmento: c.segmento, marca: c.marca, titulo: c.titulo, subtitulo: c.subtitulo, temas: temasDoCliente(c).map((t) => ({ id: t.id, titulo: t.titulo })) });

/* ---------- sessões (um JSON por sessão) ---------- */
const UUID = /^[0-9a-f-]{36}$/;
const arq = (id) => path.join(SESSOES, id + '.json');
async function ler(id) {
  if (!UUID.test(id || '')) return null;
  try { return JSON.parse(await fsp.readFile(arq(id), 'utf8')); } catch { return null; }
}
async function gravar(s) {
  s.atualizadoEm = new Date().toISOString();
  const tmp = arq(s.id) + '.tmp';
  await fsp.writeFile(tmp, JSON.stringify(s));
  await fsp.rename(tmp, arq(s.id));
}
function progresso(s, c) {
  const temas = temasDoCliente(c).map((t) => ({ id: t.id, titulo: t.titulo, status: s.briefing.temas[t.id]?.status || 'pendente' }));
  return { cobertos: temas.filter((t) => t.status === 'coberto').length, total: temas.length, temas };
}
const visivel = (s, c) => ({ id: s.id, cliente: s.cliente, concluido: s.concluido, mensagens: s.mensagens.map(({ audioArq, ...m }) => m), progresso: progresso(s, c) });

/* ---------- utilidades HTTP ---------- */
function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function corpo(req, limite) {
  return new Promise((ok, falha) => {
    const partes = []; let n = 0;
    req.on('data', (p) => { n += p.length; if (n > limite) { falha(Object.assign(new Error('grande'), { status: 413 })); req.destroy(); } else partes.push(p); });
    req.on('end', () => ok(Buffer.concat(partes)));
    req.on('error', falha);
  });
}
const ip = (req) => String(req.headers['x-real-ip'] || req.socket.remoteAddress || '');

// limite simples por IP: sessões novas por hora
const criacoes = new Map();
function podeCriar(endereco) {
  const agora = Date.now();
  const l = (criacoes.get(endereco) || []).filter((t) => agora - t < 3600e3);
  if (l.length >= 15) return false;
  l.push(agora); criacoes.set(endereco, l); return true;
}
const ocupadas = new Set(); // sessões com resposta em andamento

/* ---------- conversa com o Claude ---------- */
const MAX_TURNOS = 150;
async function conversar(s, c, res) {
  const sse = (ev, dados) => res.write(`event: ${ev}\ndata: ${JSON.stringify(dados)}\n\n`);
  const tools = ferramentas(c);
  const system = [{ type: 'text', text: systemPrompt(c), cache_control: { type: 'ephemeral' } }];
  let textoFinal = '';
  for (let volta = 0; volta < 6; volta++) {
    const stream = anthropic.beta.messages.stream({
      model: MODELO,
      max_tokens: 16000,
      system,
      tools,
      messages: s.api,
      output_config: { effort: 'medium' },
      cache_control: { type: 'ephemeral' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    for await (const ev of stream) {
      if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
        textoFinal += ev.delta.text;
        sse('delta', { texto: ev.delta.text });
      }
    }
    const msg = await stream.finalMessage();
    s.uso.push({ entrada: msg.usage.input_tokens, cache: msg.usage.cache_read_input_tokens || 0, saida: msg.usage.output_tokens });
    if (msg.stop_reason === 'refusal') throw new Error('recusa');
    s.api.push({ role: 'assistant', content: msg.content });
    if (msg.stop_reason !== 'tool_use') break;

    const resultados = [];
    for (const b of msg.content) {
      if (b.type !== 'tool_use') continue;
      let saida = 'ok';
      if (b.name === 'registrar_tema') {
        s.briefing.temas[b.input.tema_id] = { status: b.input.status, resumo: b.input.resumo, em: new Date().toISOString() };
        sse('progresso', progresso(s, c));
      } else if (b.name === 'finalizar_briefing') {
        if (!b.input.autorizou_uso) saida = 'Não finalizado: falta a autorização de uso das respostas.';
        else if (!b.input.validado_pela_cliente) saida = 'Não finalizado: faça o resumo de validação e peça a confirmação dela antes.';
        else { s.briefing.final = b.input; s.concluido = true; }
      } else saida = 'ferramenta desconhecida';
      resultados.push({ type: 'tool_result', tool_use_id: b.id, content: saida });
    }
    s.api.push({ role: 'user', content: resultados });
    if (textoFinal && !textoFinal.endsWith('\n')) { textoFinal += '\n\n'; sse('delta', { texto: '\n\n' }); }
  }
  textoFinal = textoFinal.trim();
  if (textoFinal) s.mensagens.push({ autor: 'agente', texto: textoFinal, em: new Date().toISOString() });
  await gravar(s);
  sse('fim', { texto: textoFinal, concluido: s.concluido, progresso: progresso(s, c) });
}

/* ---------- rotas ---------- */
async function rotear(req, res) {
  const u = new URL(req.url, 'http://x');
  const p = u.pathname.replace(/^\/api/, '');
  const m = req.method;
  let r;

  if (m === 'GET' && (r = p.match(/^\/cliente\/([^/]+)$/))) {
    const c = carregarCliente(r[1]);
    return c ? json(res, 200, publico(c)) : json(res, 404, { mensagem: 'Cliente não encontrado' });
  }

  if (m === 'POST' && p === '/sessao') {
    const b = JSON.parse((await corpo(req, 2e3)).toString() || '{}');
    const c = carregarCliente(b.cliente);
    if (!c) return json(res, 404, { mensagem: 'Cliente não encontrado' });
    if (!podeCriar(ip(req))) return json(res, 429, { mensagem: 'Muitas conversas iniciadas. Tente mais tarde.' });
    const agora = new Date().toISOString();
    const s = { id: crypto.randomUUID(), cliente: c.slug, iniciadoEm: agora, atualizadoEm: agora, ip: ip(req), concluido: false, mensagens: [], api: [], briefing: { temas: {} }, uso: [] };
    await gravar(s);
    return json(res, 201, visivel(s, c));
  }

  if ((r = p.match(/^\/sessao\/([^/]+)(\/mensagem|\/audio)?$/))) {
    const s = await ler(r[1]);
    if (!s) return json(res, 404, { mensagem: 'Conversa não encontrada' });
    const c = carregarCliente(s.cliente);
    if (!c) return json(res, 404, { mensagem: 'Cliente não encontrado' });

    if (m === 'GET' && !r[2]) return json(res, 200, visivel(s, c));

    if (m === 'POST' && r[2] === '/audio') {
      const tipo = String(req.headers['content-type'] || '').split(';')[0];
      if (!/^audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|aac)$/.test(tipo)) return json(res, 415, { mensagem: 'Formato de áudio não aceito' });
      const bruto = await corpo(req, 10 * 1024 * 1024);
      const ext = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' }[tipo];
      const nome = `${Date.now()}.${ext}`;
      await fsp.mkdir(path.join(AUDIOS, s.id), { recursive: true });
      await fsp.writeFile(path.join(AUDIOS, s.id, nome), bruto);
      const t = await fetch(`${VOZ_URL}/transcrever`, { method: 'POST', body: bruto, headers: { 'Content-Type': tipo } }).then((x) => x.json()).catch(() => null);
      const texto = (t && t.texto || '').trim();
      if (!texto) return json(res, 422, { mensagem: 'Não consegui entender o áudio' });
      s.audioPendente = nome; await gravar(s);
      return json(res, 200, { texto });
    }

    if (m === 'POST' && r[2] === '/mensagem') {
      if (s.concluido) return json(res, 409, { mensagem: 'Este briefing já foi concluído.' });
      if (ocupadas.has(s.id)) return json(res, 429, { mensagem: 'Aguarde a resposta anterior.' });
      const b = JSON.parse((await corpo(req, 20e3)).toString() || '{}');
      const texto = String(b.texto || '').trim().slice(0, 4000);
      if (b.inicio) {
        if (s.api.length) return json(res, 409, { mensagem: 'A conversa já começou.' });
        s.api.push({ role: 'user', content: '[A pessoa abriu o link do briefing e tocou em "Começar conversa". Cumprimente e comece.]' });
      } else {
        if (!texto) return json(res, 400, { mensagem: 'Mensagem vazia' });
        if (s.mensagens.length > MAX_TURNOS) return json(res, 429, { mensagem: 'Conversa muito longa.' });
        const msg = { autor: 'cliente', texto, em: new Date().toISOString() };
        if (b.audio && s.audioPendente) { msg.audio = true; msg.audioArq = s.audioPendente; }
        delete s.audioPendente;
        s.mensagens.push(msg);
        s.api.push({ role: 'user', content: texto });
      }
      ocupadas.add(s.id);
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
      try {
        await conversar(s, c, res);
      } catch (e) {
        console.error('conversa', s.id, e?.status || '', e?.message);
        // desfaz a mensagem da cliente na API para ela poder reenviar
        const ultimo = s.api[s.api.length - 1];
        if (ultimo && ultimo.role === 'user' && typeof ultimo.content === 'string') { s.api.pop(); if (!b.inicio) s.mensagens.pop(); }
        await gravar(s).catch(() => {});
        res.write(`event: erro\ndata: ${JSON.stringify({ mensagem: 'Tive um problema para responder agora. Toque em tentar de novo.' })}\n\n`);
      } finally {
        ocupadas.delete(s.id);
        res.end();
      }
      return;
    }
  }

  if (m === 'GET' && p === '/voz') {
    const t = (u.searchParams.get('t') || '').slice(0, 3000);
    if (!t.trim()) return json(res, 400, { mensagem: 'Texto vazio' });
    const v = await fetch(`${VOZ_URL}/voz?t=${encodeURIComponent(t)}`).catch(() => null);
    if (!v || !v.ok) return json(res, 502, { mensagem: 'Voz indisponível' });
    res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' });
    return res.end(Buffer.from(await v.arrayBuffer()));
  }

  /* ---- painel (nginx exige senha em /api/admin/) ---- */
  if (p.startsWith('/admin/')) {
    if (req.headers['x-painel'] !== '1') return json(res, 403, { mensagem: 'Proibido' });
    if (m === 'GET' && p === '/admin/sessoes') {
      const lista = [];
      for (const f of await fsp.readdir(SESSOES)) {
        if (!f.endsWith('.json')) continue;
        const s = JSON.parse(await fsp.readFile(path.join(SESSOES, f), 'utf8'));
        const c = carregarCliente(s.cliente) || { nome: s.cliente, temas: [] };
        if (!s.mensagens.length) continue; // abriu e não conversou
        lista.push({ id: s.id, cliente: s.cliente, nomeCliente: c.nome, iniciadoEm: s.iniciadoEm, atualizadoEm: s.atualizadoEm, concluido: s.concluido,
          mensagens: s.mensagens.length, progresso: progresso(s, c), resumo: (s.briefing.final?.resumo_executivo || s.mensagens.filter((x) => x.autor === 'cliente').slice(-1)[0]?.texto || '').slice(0, 160) });
      }
      lista.sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
      return json(res, 200, lista);
    }
    if (m === 'GET' && (r = p.match(/^\/admin\/sessao\/([^/]+)$/))) {
      const s = await ler(r[1]);
      if (!s) return json(res, 404, { mensagem: 'Não encontrada' });
      const c = carregarCliente(s.cliente) || { nome: s.cliente, temas: [] };
      const mensagens = s.mensagens.map(({ audioArq, ...x }) => (audioArq ? { ...x, audioUrl: `/api/admin/audio/${s.id}/${audioArq}` } : x));
      const custo = s.uso.reduce((a, x) => a + x.entrada * 4e-6 + x.cache * 0.2e-6 + x.saida * 20e-6, 0);
      return json(res, 200, { id: s.id, cliente: s.cliente, nomeCliente: c.nome, iniciadoEm: s.iniciadoEm, atualizadoEm: s.atualizadoEm, concluido: s.concluido,
        mensagens, progresso: progresso(s, c), briefing: s.briefing, custoUSD: +custo.toFixed(3) });
    }
    if (m === 'GET' && (r = p.match(/^\/admin\/audio\/([0-9a-f-]{36})\/(\d+\.(webm|ogg|m4a|aac|mp3|wav))$/))) {
      const f = path.join(AUDIOS, r[1], r[2]);
      if (!fs.existsSync(f)) return json(res, 404, { mensagem: 'Não encontrado' });
      const tipo = { webm: 'audio/webm', ogg: 'audio/ogg', m4a: 'audio/mp4', aac: 'audio/aac', mp3: 'audio/mpeg', wav: 'audio/wav' }[r[3]];
      res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'private, max-age=3600' });
      return fs.createReadStream(f).pipe(res);
    }
  }

  json(res, 404, { mensagem: 'Não encontrado' });
}

http.createServer((req, res) => {
  rotear(req, res).catch((e) => {
    console.error('erro', req.method, req.url, e?.message);
    if (!res.headersSent) json(res, e.status || 500, { mensagem: e.status === 413 ? 'Arquivo grande demais' : 'Erro interno' });
    else res.end();
  });
}).listen(PORTA, '127.0.0.1', () => console.log('briefing-agente na porta', PORTA, 'modelo', MODELO));
