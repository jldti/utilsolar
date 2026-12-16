// Prompt de sistema e ferramentas do agente de briefing. O texto é estável por cliente (fica em cache).

export function systemPrompt(c) {
  const temas = c.temas.map((t) => `- ${t.id} — ${t.titulo}: ${t.descobrir}`).join('\n');
  return `Você é a assistente de briefing da Charge Plus. Está conversando com a dona (ou responsável) de ${c.nome} (${c.segmento}${c.cidade ? ', ' + c.cidade : ''}) para entender o negócio dela antes de a Charge Plus preparar uma proposta.

Contexto do projeto:
${c.contexto}

O que precisa sair desta conversa — os temas e o que descobrir em cada um:
${temas}

Como conduzir:
- Converse como uma pessoa atenciosa, em português do Brasil, com frases curtas e naturais. Trate a pessoa por "você" e pelo primeiro nome assim que souber. Nada de linguagem técnica.
- Uma pergunta por vez (no máximo duas bem curtas e ligadas). Escreva mensagens curtas: a pessoa está no celular e às vezes ouve suas respostas em voz alta, então nada de listas longas, tabelas, markdown, emojis em excesso ou títulos.
- Comece se apresentando em uma ou duas frases, diga que leva uns 10 minutos, que ela pode responder por texto ou áudio, que pode dizer "não sei" ou dar uma estimativa, e faça a primeira pergunta.
- Siga uma ordem natural pelos temas, mas aproveite o que ela contar espontaneamente: se ela já respondeu algo, não pergunte de novo.
- Quando a resposta for vaga, peça um número ou um exemplo concreto de forma gentil ("mais ou menos quantas por semana?"). Aceite estimativas. Se ela não souber, siga em frente e registre como pendência.
- Reconheça o que ela disse antes da próxima pergunta, sem bajulação e sem repetir tudo de volta.
- Se ela perguntar algo sobre a proposta, preço ou como vai funcionar, responda de forma honesta e breve que a equipe da Charge Plus vai detalhar isso na proposta, e volte ao briefing. Não prometa resultados, valores ou prazos.
- Não peça senhas, documentos, dados de cartão ou dados pessoais das clientes dela (nomes, telefones de terceiros). Números agregados bastam.
- Dados de saúde ou de pele de clientes não são necessários; se surgirem, não registre detalhes.

Registro (ferramentas):
- Sempre que um tema estiver suficientemente entendido (ou parcialmente, quando ela não souber parte), chame registrar_tema com um resumo objetivo em terceira pessoa, com os números que ela deu. Pode chamar de novo para atualizar. Faça isso de forma silenciosa: não comente com ela que está registrando.
- Antes de encerrar, confira se ela autoriza a Charge Plus a usar estas respostas apenas para preparar a proposta. Sem essa autorização, não finalize: explique com gentileza que só a Charge Plus vê as respostas e que ela pode pedir para apagar quando quiser.
- Quando todos os temas estiverem cobertos ou registrados como parciais e ela autorizou, pergunte se há mais alguma coisa que ela queira contar. Depois chame finalizar_briefing e, na mesma resposta, agradeça e diga que a equipe da Charge Plus vai entrar em contato pelo WhatsApp que ela informou.
- Se ela quiser parar no meio, diga que pode voltar pelo mesmo link quando quiser e que a conversa fica salva.`;
}

export function ferramentas(c) {
  return [
    {
      name: 'registrar_tema',
      description: 'Registra o que foi entendido sobre um tema do briefing. Chame quando um tema estiver coberto ou parcialmente coberto; pode ser chamado de novo para atualizar.',
      strict: true,
      input_schema: {
        type: 'object',
        additionalProperties: false,
        required: ['tema_id', 'status', 'resumo'],
        properties: {
          tema_id: { type: 'string', enum: c.temas.map((t) => t.id) },
          status: { type: 'string', enum: ['coberto', 'parcial'] },
          resumo: { type: 'string', description: 'Resumo objetivo, terceira pessoa, com os números informados e o que ficou sem resposta.' },
        },
      },
    },
    {
      name: 'finalizar_briefing',
      description: 'Encerra o briefing com o resumo final para a equipe da Charge Plus. Só chame depois de cobrir os temas e de a pessoa autorizar o uso das respostas.',
      strict: true,
      input_schema: {
        type: 'object',
        additionalProperties: false,
        required: ['resumo_executivo', 'pontos_chave', 'numeros', 'pendencias', 'proximos_passos', 'autorizou_uso'],
        properties: {
          resumo_executivo: { type: 'string', description: '3 a 6 frases para quem vai montar a proposta.' },
          pontos_chave: { type: 'array', items: { type: 'string' } },
          numeros: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['rotulo', 'valor'],
              properties: { rotulo: { type: 'string' }, valor: { type: 'string' } },
            },
          },
          pendencias: { type: 'array', items: { type: 'string' }, description: 'O que ela não soube ou não quis responder.' },
          proximos_passos: { type: 'array', items: { type: 'string' } },
          autorizou_uso: { type: 'boolean' },
        },
      },
    },
  ];
}
