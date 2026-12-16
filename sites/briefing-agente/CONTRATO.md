# Contrato da API — Agente de briefing

Servidor: Node 20 em `briefing.chargeplus.com.br/api/` (nginx → 127.0.0.1:3350). Mesma origem do site, então o front usa caminhos relativos (`/api/...`).

## Cliente (marca e configuração pública)
`GET /api/cliente/:slug` → 200
```json
{"slug":"lumiere-bronze","nome":"Lumière Bronze","segmento":"Espaço de bronzeamento",
 "marca":{"logo":"/clientes/lumiere-bronze/logo.jpg","cores":{"fundo":"#2A1A12","destaque":"#C9A24A","superficie":"#F4ECE3","texto":"#2A1A12"},"tema":"lumiere"},
 "titulo":"Vamos conhecer o seu espaço","subtitulo":"Uma conversa rápida...","temas":[{"id":"espaco","titulo":"Seu espaço"}, ...]}
```
404 se o slug não existir. Slug só `a-z0-9-`.

## Sessão (a conversa)
`POST /api/sessao` body `{"cliente":"lumiere-bronze"}` → 201 `{"id":"<uuid>","cliente":"...","mensagens":[],"progresso":{...},"concluido":false}`
O front guarda o `id` no localStorage (chave `briefing-sessao:<slug>`) só para retomar; a conversa fica no servidor.

`GET /api/sessao/:id` → 200, mesmo formato, com o histórico visível:
```json
{"id":"...","cliente":"...","concluido":false,
 "mensagens":[{"autor":"agente","texto":"Olá! ...","em":"2026-12-16T..."},{"autor":"cliente","texto":"...","audio":true,"em":"..."}],
 "progresso":{"cobertos":2,"total":6,"temas":[{"id":"espaco","titulo":"Seu espaço","status":"coberto|parcial|pendente"}]}}
```

`POST /api/sessao/:id/mensagem` body `{"texto":"...", "audio":false}` → **SSE** (`text/event-stream`). Para começar a conversa, o front envia `{"texto":"","inicio":true}` uma vez numa sessão nova (o agente cumprimenta).
Eventos:
- `event: delta` `data: {"texto":"pedaço"}` — trechos da resposta do agente, na ordem.
- `event: progresso` `data: {progresso}` — quando o agente registra um tema.
- `event: fim` `data: {"texto":"resposta completa","concluido":false,"progresso":{...}}`
- `event: erro` `data: {"mensagem":"..."}` — o front mostra aviso e permite reenviar.
Uma resposta pode ter `concluido:true`: o agente encerrou; o front mostra a tela de agradecimento.
Limites: texto ≤ 4000 caracteres; 429 se mandar enquanto uma resposta ainda está em andamento.

## Áudio da cliente (fala → texto)
`POST /api/sessao/:id/audio` corpo binário (o que o MediaRecorder gerar: `audio/webm`, `audio/ogg` ou `audio/mp4`), header `Content-Type` correspondente, até 10 MB (~5 min) → 200 `{"texto":"transcrição"}`.
O front mostra a transcrição na caixa de texto para ela conferir/editar e enviar (ou envia direto com `"audio":true`, à escolha do design — recomendado: mostrar e enviar com um toque).
Erro 422 `{"mensagem":"Não consegui entender o áudio"}`.

## Voz do agente (texto → fala)
`GET /api/voz?t=<texto url-encoded>` → `audio/mpeg` (voz neural pt-BR, cache no servidor). Use para o botão "ouvir" em cada mensagem do agente e para o modo "ler as respostas em voz alta".

## Painel (só o dono; nginx com senha em /painel/ e /api/admin/)
`GET /api/admin/sessoes` → `[{"id","cliente","nomeCliente","iniciadoEm","atualizadoEm","concluido","mensagens":12,"progresso":{...},"resumo":"1 linha"}]` (mais recentes primeiro)
`GET /api/admin/sessao/:id` → sessão completa + `"briefing"`:
```json
{"briefing":{"temas":{"espaco":{"status":"coberto","resumo":"..."}},
 "final":{"resumo_executivo":"...","pontos_chave":["..."],"numeros":[{"rotulo":"Preço da sessão","valor":"R$ 90"}],"pendencias":["..."],"proximos_passos":["..."]}}}
```
`final` só existe quando concluído. `mensagens` inclui `audioUrl` (`/api/admin/audio/:id/:arquivo`) quando a cliente mandou áudio.
