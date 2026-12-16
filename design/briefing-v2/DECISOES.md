# Briefing v2 — decisões de design

Página: `sites/briefing-chargeplus` · testar com `?c=lumiere-bronze` · capturas em `capturas/` (celular 390x844 e desktop 1440x900).

## Direção
A página veste a marca da **cliente** (Lumière Bronze), não a da agência: luxo discreto, muito respiro, linhas finas douradas e o brilho de quatro pontas como único ornamento. A Charge Plus aparece só no rodapé ("preparado pela" + logo pequeno).

## Cor
- Chocolate `#2E1C12` (topo, abertura, player, botão principal) · marfim `#F4ECE3` (fundo) e `#FFFCF8` (cartão) · dourado `#C9A24A`/`#E2C27A` · bronze `#8A4B22`/`#B8682F`.
- Dourado só sobre chocolate ou como fio/ornamento. Em fundo claro, texto e rótulos usam chocolate ou bronze escuro (contraste AA). Gradiente dourado restrito a: marca, botão de narração, play e barras de progresso.
- Erro em vermelho-terra `#A32A1C`, sempre com ícone e texto (não depende de cor). Opção marcada muda borda, fundo, peso e ganha o sinal de marcado.

## Tipografia (arquivos locais em `fontes/`, licença OFL junto)
- Títulos: Playfair Display, caixa alta espaçada nas etapas (eco de "LUMIÈRE"). Cormorant Garamond foi testada e descartada: o circunflexo dela sai alto e estreito e "você" fica estranho.
- Acento manuscrito: Allura, só em dois pontos (a palavra "espaço" do título e "Tudo certo" no sucesso).
- Texto e rótulos: Jost; rótulos em caixa alta com tracking largo (como "SOBRE BRONZEAMENTO"). Corpo 17px, perguntas 19px.

## Estrutura
- **Abertura** em chocolate, com o selo da marca, e a escolha "Ouvir com narração" / "Ler sozinha" como dois cartões (não é modal). No celular a escolha vem antes dos quatro fatos, para o botão aparecer cedo. A escolha fica lembrada no aparelho.
- **Formulário** em marfim: topo fixo com a marca e o botão Ouvir, fio dourado de progresso, etapas numeradas (linha de pontos no celular, lista lateral no desktop), um cartão por etapa, perguntas separadas por fio e respiro de 28/36px.
- **Opções** em linhas grandes (54px) com caixa/rádio visível; curtas ficam lado a lado, compridas ocupam a linha.
- **Revisão** por etapa, com "Editar" em cada bloco. **Sucesso** com selo e próximos botões.
- **Player** flutuante em chocolate: tocar/pausar, anterior, próximo, repetir etapa, velocidade (1× / 1,25× / 0,85×), encerrar, barra do trecho e "trecho X de Y". O bloco lido ganha fundo creme com fio dourado e a página rola até ele. Ao responder, a voz pausa e o botão vira "Continuar". Cada pergunta tem um botão discreto "ouvir esta pergunta".

## Técnica
- Estático, sem build nem CDN; nada inline em script (CSP `script-src 'self'`). CSS em `css/briefing.css`.
- Narração por `audio/manifest.json` + mp3. Trecho ausente é pulado; sem manifest (ou sem nenhum mp3 carregando) cai para a voz do aparelho com os mesmos textos.
- Marca por cliente: tabela `MARCAS` no `app.js` (chave = valor de `?c=`). Sem cadastro, o topo usa o nome do link.
- Alvos de toque ≥ 44px, foco visível, `prefers-reduced-motion` respeitado.
