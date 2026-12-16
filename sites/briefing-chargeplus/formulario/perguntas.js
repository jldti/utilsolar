/* Perguntas do briefing ChargePlus para espaços de bronzeamento.
   Formato das etapas: {t, why, f:[{id, l, k:'text'|'area'|'one'|'multi', o:[...], h, req}]}.
   O campo `why` aceita <b>…</b>; os demais são texto simples. */
window.BRIEFING = {
  intro: {
    titulo: 'Vamos conhecer o seu espaço de bronzeamento',
    texto: 'Com estas respostas montamos uma proposta feita para o seu negócio, com números reais e sem chute. Responda no seu ritmo: se não souber algo agora, deixe em branco ou dê uma estimativa. A gente completa junto na conversa.',
    itens: ['6 etapas curtas', 'Cerca de 12 minutos', 'Quase tudo é só tocar na opção', 'Salva sozinho neste aparelho']
  },
  etapas: [
    {t:'Seu espaço', why:'Primeiro, o básico. Saber <b>que tipo de bronze</b> você faz já muda muita coisa: o que pode ser divulgado, os horários oferecidos e o que a assistente pode responder sobre cuidados com a pele.', f:[
      {id:'nome', l:'Nome do espaço', k:'text', req:true},
      {id:'resp', l:'Seu nome', k:'text', req:true},
      {id:'tel', l:'Seu WhatsApp para contato', k:'text', h:'Com DDD. Ex.: (11) 98765-4321.', req:true},
      {id:'email', l:'Seu e-mail (opcional)', k:'text', h:'Se preferir receber a proposta também por e-mail.'},
      {id:'cidade', l:'Cidade e bairro', k:'text'},
      {id:'serv', l:'Quais serviços você oferece?', k:'multi', o:['Bronze natural (no sol, com fita)','Bronze a jato','Máquina ou cabine com lâmpadas','Depilação','Outros serviços de estética','Venda de produtos'], h:'Pode marcar mais de um.', req:true},
      {id:'insta', l:'Instagram do espaço', k:'text', h:'Ex.: @meuespaco. Se quiser, diga mais ou menos quantos seguidores tem.'}
    ]},
    {t:'Preços e agenda', why:'Com o <b>valor da sessão</b> e <b>quantas clientes você atende</b>, calculamos quantos agendamentos a mais por mês já pagam o investimento. Assim você decide com a conta na mão.', f:[
      {id:'preco', l:'Quanto custa uma sessão avulsa?', k:'one', o:['Até R$ 60','R$ 61 a R$ 80','R$ 81 a R$ 100','R$ 101 a R$ 150','Acima de R$ 150']},
      {id:'pacote', l:'Você vende pacotes de sessões?', k:'one', o:['Sim','Não','Já vendi, mas parei']},
      {id:'pacote_d', l:'Se vende, como são os pacotes?', k:'area', h:'Quantas sessões, preço e validade. Ex.: 4 sessões por R$ 260, válido por 60 dias.'},
      {id:'dias', l:'Em quais dias você atende?', k:'multi', o:['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo']},
      {id:'cap', l:'Quantas clientes você consegue atender ao mesmo tempo?', k:'one', o:['1','2 ou 3','4 a 6','7 ou mais']},
      {id:'chuva', l:'Quando chove, o que costuma acontecer?', k:'one', o:['Remarcamos a sessão','Atendemos em área coberta','Devolvemos o valor','Não se aplica: não faço bronze no sol']}
    ]},
    {t:'Seu movimento', why:'Aqui anotamos <b>como está hoje</b>. É o ponto de partida para mostrar, depois de 30 dias, o que mudou de verdade. Estimativas já ajudam muito.', f:[
      {id:'atend', l:'Quantas sessões você faz por mês, em média?', k:'one', o:['Até 50','51 a 100','101 a 200','201 a 400','Mais de 400','Não sei dizer']},
      {id:'vagos', l:'Em quais dias costuma sobrar horário livre?', k:'multi', o:['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo','Quase nunca sobra']},
      {id:'faltas', l:'De cada 10 clientes agendadas, quantas costumam faltar sem avisar?', k:'one', o:['Nenhuma','1','2','3 ou mais','Não sei dizer']},
      {id:'sinal', l:'Você pede um sinal (por exemplo, via Pix) para reservar o horário?', k:'one', o:['Sim, sempre','Às vezes','Não']},
      {id:'retorno', l:'De cada 10 clientes, quantas voltam para outra sessão em até 2 meses?', k:'one', o:['Até 2','3 a 5','6 a 8','Quase todas','Não sei dizer']},
      {id:'fracos', l:'Quais meses costumam ser mais fracos?', k:'multi', o:['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro','O movimento é parecido o ano todo'], h:'Se souber, conte em “Algo mais” quanto o movimento cai nesses meses.'}
    ]},
    {t:'Suas clientes', why:'Quem já conhece o seu trabalho é quem volta mais fácil. Queremos entender <b>onde estão esses contatos</b> e como falar com elas do jeito certo, cuidando do seu número de WhatsApp e da privacidade de cada cliente.', f:[
      {id:'onde', l:'Onde ficam os contatos das clientes?', k:'multi', o:['Planilha','Sistema de agenda','Agenda do celular','Só nas conversas do WhatsApp','Caderno ou fichas de papel'], h:'Pode marcar mais de um.'},
      {id:'ultima', l:'Dá para saber quando foi a última sessão de cada cliente?', k:'one', o:['Sim, de todas','De parte delas','Não']},
      {id:'ano', l:'Quantas clientes diferentes vieram nos últimos 12 meses?', k:'one', o:['Até 200','201 a 500','501 a 1.000','1.001 a 3.000','Mais de 3.000','Não sei dizer']},
      {id:'coleta', l:'Como esses contatos chegaram até você?', k:'multi', o:['Ficha ou cadastro no atendimento','Conversas no WhatsApp','Instagram','Indicação de clientes','Lista de outra origem','Não lembro']},
      {id:'autoriz', l:'As clientes sabem que podem receber mensagens do espaço?', k:'one', o:['Sim, e isso fica anotado (ficha ou formulário)','Sim, combinamos na conversa','Não tenho certeza']},
      {id:'disparo', l:'Você já mandou a mesma mensagem para muitas clientes de uma vez por este número?', k:'one', o:['Nunca','Sim, e correu tudo bem','Sim, e o WhatsApp limitou ou bloqueou o número','Não sei dizer']}
    ]},
    {t:'Atendimento e ferramentas', why:'Assim sabemos se dá para <b>aproveitar o que você já usa</b> ou se precisamos preparar algo novo, e quanto tempo leva para começar.', f:[
      {id:'sist', l:'Como você organiza a agenda hoje?', k:'one', o:['Caderno ou agenda de papel','Agenda do celular ou Google Agenda','Um sistema de agendamento','Pelas conversas do WhatsApp'], h:'Se usa um sistema, conte o nome e se gosta dele em “Algo mais”.'},
      {id:'wa', l:'Qual WhatsApp o espaço usa?', k:'one', o:['WhatsApp comum','WhatsApp Business (o app com a maleta)','WhatsApp ligado a uma plataforma de atendimento','Não sei dizer']},
      {id:'cnpj', l:'O espaço tem CNPJ?', k:'one', o:['Sim','Sim, sou MEI','Ainda não']},
      {id:'meta', l:'O espaço tem uma conta comercial no Facebook (Gerenciador de Negócios da Meta)?', k:'one', o:['Sim, e já é verificada','Sim, mas não sei se é verificada','Não','Não sei o que é isso'], h:'Tudo bem não saber: a gente ajuda com essa parte.'},
      {id:'quem', l:'Quem responde o WhatsApp hoje?', k:'multi', o:['Eu mesma','Recepcionista ou atendente','Outra pessoa da equipe','Quem estiver livre']},
      {id:'apoio', l:'Quando uma cliente precisar falar com uma pessoa, alguém consegue responder em poucos minutos?', k:'one', o:['Sim, quase sempre','Só em alguns horários','Dificilmente']}
    ]},
    {t:'Seus objetivos', why:'Por fim, queremos combinar com você <b>o que seria um bom resultado, em números</b>. É isso que guia a proposta e o primeiro mês de teste.', f:[
      {id:'dor', l:'O que você mais gostaria de resolver?', k:'multi', o:['Clientes que somem','Horários vazios na agenda','Faltas sem aviso','Tempo gasto respondendo WhatsApp','Poucas clientes novas','Vender mais pacotes'], h:'Pode marcar mais de um.'},
      {id:'meta30', l:'Em 30 dias, o que deixaria você satisfeita?', k:'area', h:'Ex.: 30 clientes antigas de volta, metade das faltas, terças com agenda cheia.'},
      {id:'orc', l:'Para a proposta caber no seu momento, qual faixa de investimento mensal parece confortável?', k:'one', o:['Até R$ 500','R$ 500 a R$ 1.000','R$ 1.000 a R$ 2.000','Acima de R$ 2.000','Prefiro conversar antes']},
      {id:'decide', l:'Quem participa da decisão?', k:'one', o:['Só eu','Eu e sócio(a)','Eu e alguém da família','Outra pessoa decide']},
      {id:'outras', l:'Você já conversou com outras empresas sobre algo parecido?', k:'one', o:['Não','Sim, estou avaliando','Sim, já uso ou já usei'], h:'Se quiser, conte em “Algo mais” o que ofereceram.'},
      {id:'obs', l:'Algo mais que a gente deva saber?', k:'area', h:'Dúvidas, ideias, o nome do sistema que você usa, o que for.'},
      {id:'lgpd', l:'Autorizo a ChargePlus a usar estas respostas somente para preparar a minha proposta.', k:'one', o:['Concordo'], h:'Seus dados ficam só com a ChargePlus, não são repassados a ninguém e você pode pedir para apagá-los quando quiser.'}
    ]},
    {t:'Revisar e enviar', review:true}
  ]
};
