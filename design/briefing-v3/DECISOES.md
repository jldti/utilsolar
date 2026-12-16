# Briefing por conversa (v3) — decisões de design e front-end

Site: `C:\Users\Valmer\teste\utilsolar\sites\briefing-chargeplus`
Capturas: `C:\Users\Valmer\teste\utilsolar\design\briefing-v3\capturas\` (prefixo `celular-` 390x844 e `desktop-` 1440x900)

## 1. Direção

- A identidade é da **Charge Plus TI e Marketing Digital**, não da cliente. Tom sóbrio, tecnológico e acolhedor.
- A cliente aparece só como personalização: "Briefing de Lumière Bronze" e, se houver, o logo pequeno vindo de `marca.logo`. Não há cores nem fontes por cliente; `marca.cores` e `marca.tema` são ignorados.
- Público: dona de pequeno negócio, no celular, sem vocabulário técnico. Toda a interface usa frases curtas e botões com texto.

## 2. Cores e contraste

- Azul-marinho `#0A2540` (escala `--n950` a `--n50`) para fundos de marca, balão da cliente e texto.
- Verde `#3CCB5A` só em preenchimentos e ícones. Texto verde usa `#177A32` / `#0F5E25` sobre claro, para manter AA.
- Texto sobre botão verde é azul-marinho (não branco), também por contraste.
- Estimativas no painel usam âmbar, separado do verde de "concluído".

## 3. Tipografia

- Inter (variável, local) para interface e texto; Bricolage Grotesque (local) para títulos.
- Corpo do chat em 17 px no celular; alvos de toque com 44 px ou mais (microfone e enviar com 56 px).

## 4. Logo

- Arquivos do Codex copiados para `marca/`: `logo-ti-marketing.svg`, `logo-ti-marketing-escuro.svg`, `simbolo.svg` (favicon).
- No cabeçalho o lockup é montado com o **símbolo em SVG + texto vivo** em Inter ("Charge" branco, "Plus" verde, "TI E MARKETING DIGITAL" em caixa alta espaçada). Motivo: os SVG entregues são quadrados de 1254 px, com fundo e `<text>` em fonte do sistema; dentro de `<img>`, na altura de um cabeçalho, o descritor fica ilegível e a fonte muda de aparelho para aparelho.
- Derivados criados: `simbolo-escuro.svg` (símbolo branco) e `icone-ti-marketing.svg` (avatar da assistente).
- Recomendação: pedir ao Codex uma versão horizontal, recortada e com o texto convertido em curvas, se quiserem o logo em arquivo único.

## 5. Tela do chat

- **Abertura**: dois botões de mesmo peso, "Conversar por voz" e "Conversar por texto", e a frase "Pode responder por áudio ou por texto, do seu jeito".
- **Microfone**: botão verde de 56 px, sempre visível ao lado do campo; vira "enviar" só quando há texto digitado (o microfone continua ao lado).
  - Toque para gravar e "Pronto" para parar; ou segurar e soltar (acima de 0,7 s).
  - Enquanto grava: tempo, onda em tempo real, lixeira para cancelar, limite de 5 minutos.
  - O áudio vai para `POST /api/sessao/:id/audio`; a transcrição aparece na caixa para ela conferir e enviar com um toque (a mensagem fica marcada "por áudio").
  - Permissão negada, navegador sem gravador, áudio não entendido (422), áudio grande (413) e falha de rede têm aviso próprio com instrução e ação.
- **Voz da assistente**:
  - Botão "Ouvir" em toda mensagem da assistente.
  - Espelho do canal: se a cliente mandou áudio, a resposta seguinte toca em voz e a chave "ler respostas em voz alta" liga sozinha, com aviso de como desligar. Se ela já escolheu na chave (ligada ou desligada), vale a escolha dela, guardada no aparelho.
  - Textos longos são divididos em frases e pedidos em paralelo a `GET /api/voz?t=`, para a voz começar logo e não esbarrar no limite de 3000 caracteres do servidor.
  - iOS: o player é destravado com um silêncio curto dentro do primeiro toque (enviar, ouvir, chave, botão de voz).
- **Modo conversa por voz** (mãos livres): botão "Conversar por voz, sem digitar" abaixo do campo e na abertura.
  - Ciclo: assistente fala, microfone abre sozinho, ela fala, 1,5 s de silêncio (ou toque no círculo) encerra, a transcrição entra direto como mensagem, a resposta é falada frase por frase enquanto o texto chega, o microfone reabre.
  - Estados visíveis: Ouvindo, Pensando, Falando, Em pausa. Botões "Pausar" e "Escrever" (sair). Pausa automática quando ela sai da tela.
  - Um único pedido de permissão de microfone por sessão de voz.
- **Progresso**: os temas (11 base + específicos, 15 na Lumière) são agrupados em 4 fases — Seu negócio, Clientes e mercado, O projeto, No dia a dia. No celular, barra discreta no topo que expande; no desktop, coluna lateral. Com 7 temas ou menos, lista simples.
- **Retomada**: id da sessão guardado por cliente (`briefing-sessao:<slug>`); ao voltar, o histórico reaparece. 404 começa uma conversa nova.
- **Erros**: resposta que falha ou cai no meio vira cartão com "Tentar de novo" (o servidor descarta a mensagem pendente, então reenviar é seguro).
- **Concluído**: tela de agradecimento com os próximos passos, WhatsApp da Charge Plus e "Rever a conversa".
- **LGPD**: linha fixa na abertura e painel "Como usamos seus dados".

## 6. Painel do dono

- Lista com cliente, status, progresso, última atividade, filtro por status e busca. Atualiza a cada 30 s sem redesenhar se nada mudou (o áudio em reprodução não é interrompido).
- Detalhe como **documento de briefing**: resumo executivo (com selos "validado pela cliente" e "uso autorizado"), números-chave (estimativas sinalizadas), 10 seções numeradas, pontos-chave, pendências, próximos passos e anotações por tema; conversa completa ao lado, com player nos áudios.
- "Copiar resumo" e "Baixar .md" geram o mesmo documento em Markdown.
- Larguras: abaixo de 900 px, lista ou detalhe com abas; de 900 a 1239 px, lista + detalhe com abas; a partir de 1240 px, lista + briefing + conversa.

## 7. Técnica

- Estático puro, sem build e sem CDN. Nada inline em script (CSP `script-src 'self'`). Caminhos absolutos, porque o mesmo `index.html` atende `/c/<slug>`.
- Streaming por `fetch` + `ReadableStream` (eventos `delta`, `progresso`, `fim`, `erro`).
- Gravação por `MediaRecorder`: `audio/webm;codecs=opus` (Chrome Android), cai para `audio/mp4` (Safari iOS). O `Content-Type` enviado é o tipo base, sem codecs.
- Acessibilidade: foco visível, `aria-live` para mensagens novas, `prefers-reduced-motion`, navegação por teclado (Enter envia só em ponteiro fino; Esc cancela a gravação).

## 8. Como manter

- **Novo cliente**: é cadastro no servidor; o front não muda. Link: `https://briefing.chargeplus.com.br/c/<slug>`.
- **Trocar o logo**: substituir os arquivos em `marca/`; o lockup do cabeçalho está em `index.html` (5 lugares) e `painel/index.html`.
- **Testar sem gastar**: `node dev/mock-server.cjs 4391` e abrir `http://localhost:4391/c/lumiere-bronze`. Atalhos no texto: `#erro`, `#cai`, `#fim`.
- **Formulário antigo**: movido para `/formulario/`.
