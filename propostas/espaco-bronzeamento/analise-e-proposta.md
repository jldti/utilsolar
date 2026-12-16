# Espaço de Bronzeamento — Análise e Proposta

Documento interno de estratégia, base para a proposta comercial. Data: 16/12/2026.

**Como ler as marcações de origem**

- **[PDF]** — está escrito na "Documentação do Projeto — Espaço de Bronzeamento" (12 páginas).
- **[Pesquisa]** — dado encontrado na web em dez/2026, com fonte numerada na seção 9.
- **[Estimativa]** — julgamento ou cálculo nosso; não é fato sobre a cliente nem preço de tabela.

---

## 1. Resumo executivo

O documento recebido não pede site, app nem redes sociais: pede **um CRM simples + uma assistente de IA no WhatsApp oficial** para reativar e reter uma base de "mais de 5 mil clientes", com agenda, lembretes, campanhas segmentadas e painel, começando por um piloto de 30 dias [PDF]. O diagnóstico de negócio está correto (reter é mais barato que adquirir; bronze é serviço de manutenção), mas o documento está escrito como material de venda e deixa em branco tudo o que decide a viabilidade: preço da sessão, capacidade da agenda, onde está a base, se há consentimento e que tipo de bronze é oferecido.

Recomendação: **não construir software sob medida agora.** Agenda, lembrete e "secretária no WhatsApp" já são commodity no nicho por R$ 69 a R$ 497/mês [Pesquisa]. O que a cliente não consegue comprar pronto é a **operação**: limpar a base, segmentar, redigir e aprovar modelos, calibrar a assistente, rodar campanhas em lotes e provar o resultado. A proposta deve vender isso, em modelo **setup + mensalidade + custos da Meta repassados**, com piloto de 30 dias e critérios de sucesso combinados antes. Pacote recomendado: **Crescimento — R$ 3.500 de implantação + R$ 1.290/mês** [Estimativa]. O maior risco não é técnico: é o ticket baixo do serviço (R$ 59 a R$ 100 por sessão no mercado [Pesquisa]) frente ao custo mensal, e a saúde do número ao chamar contatos antigos.

---

## 2. Entendimento do projeto

### 2.1 Natureza do documento (ponto de atenção)

O PDF **não é um briefing escrito pela cliente**. É uma documentação de projeto no formato de proposta, endereçada à dona do espaço ("Projeto para [nome da clínica]"), com campos em branco para nome, preços, horários, valores e condições. Consequências:

- Quase nada ali é fato confirmado sobre a cliente. O único dado concreto é "mais de 5 mil clientes" na base.
- O texto afirma que "já existe uma versão de demonstração com painel, base por grupos, assistente testável, agenda e campanhas" [PDF]. Não localizamos essa demonstração no repositório de trabalho. É preciso confirmar quem a construiu, em que tecnologia e em que estado está, porque isso muda o caminho de desenvolvimento (seção 5).

### 2.2 O que está pedido [PDF]

**Objetivo declarado**

- Cuidar da base existente todos os dias para que nenhuma cliente se perca por esquecimento, antes de gastar com anúncio para gente nova.
- Reduzir quatro dores: cliente que some, buracos na agenda, faltas sem aviso, atendimento manual no WhatsApp que consome a equipe.

**Peça 1 — o sistema**

- Importação e limpeza da base (número válido, duplicados, quem pediu para sair).
- Grupos automáticos: veio nos últimos 30 dias; sumiu há 60, 90 ou 180 dias; pacote aberto; só veio uma vez; aniversariante do mês.
- Etiquetas automáticas e registro definitivo de quem pediu para sair.
- Caixa de entrada única do WhatsApp, com a equipe assumindo a conversa com um clique.
- Agenda ligada ao atendimento, respeitando dias, horários e quantas clientes cabem por horário.
- Painel: clientes chamadas e respostas, agendamentos pela assistente, reativadas, faltas e remarcações, saídas e bloqueios, custo por agendamento.

**Peça 2 — a assistente no WhatsApp oficial**

- Conversa em linguagem natural, pelo nome, com o histórico da cliente; sem menu numérico.
- Oferece horários reais, agenda, confirma e manda lembrete um dia antes e algumas horas antes, com confirmar/remarcar.
- Responde dúvidas (preço, preparo da pele, duração, o que levar) só com informação aprovada.
- Respeita "agora não" (volta na data sugerida), saída imediata e definitiva, e para após poucas tentativas sem resposta.
- Passa para uma pessoa em reclamação, problema de pele ou pedido fora do padrão; nunca inventa preço, horário ou orientação de saúde.

**Campanhas e automações**

- Reativação (60 a 90 dias), aniversário, horário vago para um grupo pequeno, datas sazonais com 2 a 3 semanas de antecedência (verão, festas, carnaval, formatura, casamento, viagem).
- Acompanhamento de quem pediu preço e não agendou (1, 3 e 7 dias).
- Pós-sessão: cuidados, pergunta de satisfação e convite para a próxima já com data sugerida.
- Apoio a pacotes e, opcionalmente, clube mensal.
- Envio em lotes pequenos, controle de frequência, só em horário comercial.

**Implantação em etapas**

1. Organizar a base. 2. Ligar atendimento e agenda (receptivo). 3. Primeira reativação em lote pequeno, com clientes dos últimos 90 dias. 4. Ampliar e ligar automações. 5. Só depois: anúncios no Instagram/Facebook com botão para o WhatsApp e indicação premiada.

**Modelo comercial previsto**

- Implantação (uma vez) + mensalidade + conversas do WhatsApp repassadas conforme uso. Todos os valores em branco.
- Sem promessa de resultado: mede no piloto e decide com dado na mão.

**Regras e privacidade**

- Só recebe quem já é cliente e autorizou; saída fácil desde a primeira mensagem; modelos aprovados pela Meta; a base continua sendo da cliente.

### 2.3 O que NÃO está pedido

Site, landing page, app/PWA, identidade visual, gestão de redes sociais, pagamentos online. Tráfego pago aparece apenas como etapa 5, futura. A proposta não deve inflar o escopo com esses itens na fase inicial.

### 2.4 Lacunas e perguntas para a reunião de descoberta

**Negócio (definem se a conta fecha)**

1. Quais serviços oferece: bronze natural (sol, com fita), a jato (DHA), ou máquina/câmara com lâmpadas? (Ver risco regulatório em 3.1.)
2. Preço da sessão avulsa e dos pacotes. Existe pacote hoje? Quantas sessões, validade?
3. Capacidade real: dias e turnos, quantas clientes por turno, política de chuva (se natural).
4. Quantos atendimentos por mês hoje e quantos horários ficam vagos? Em quais dias?
5. Taxa de faltas atual (mesmo estimada). Cobra sinal?
6. Sazonalidade: como é o movimento de maio a agosto?
7. O que seria "um bom resultado no piloto" para ela, em número?

**Base de dados**

8. Onde estão os 5 mil contatos: planilha, sistema de agenda, agenda do celular, conversas do WhatsApp?
9. Existe data da última sessão por cliente? Sem isso não há segmentação por tempo sem vir.
10. Quantos vieram nos últimos 12 meses? (Estimamos que a base "viva" seja bem menor que 5 mil.)
11. Como os contatos foram coletados e existe registro de autorização para receber mensagens?
12. Já fez disparos em massa por esse número? Já sofreu bloqueio ou restrição?

**Operação e tecnologia**

13. Usa algum sistema de agenda hoje? Qual? Está satisfeita?
14. O número atual é WhatsApp comum, WhatsApp Business (app) ou já está em alguma API? Tem CNPJ e conta de negócios Meta verificada?
15. Quem atende o WhatsApp hoje, em que horário, e quem assumiria as conversas transferidas?
16. Tem Instagram ativo? Quantos seguidores, quem produz o conteúdo?
17. A demonstração citada no documento existe? De quem é?

**Comercial**

18. Quem decide e qual o orçamento mensal que ela considera razoável?
19. Já recebeu outras propostas (ex.: sistema de agenda com IA)? Por quanto?

---

## 3. Análise crítica

### 3.1 Riscos

| # | Risco | Por que importa | Mitigação |
|---|---|---|---|
| 1 | **Economia unitária apertada** | Sessão de bronze no Brasil fica tipicamente entre R$ 59 e R$ 100 [Pesquisa, fonte 9]. Com custo total de ~R$ 1.700/mês (mensalidade + Meta), a cliente precisa de cerca de 22 sessões extras por mês só para empatar em faturamento, e ~28 considerando margem de contribuição [Estimativa]. | Dimensionar o pacote ao ticket real; empurrar pacotes e clube (receita antecipada); medir comparecimento, não só agendamento. |
| 2 | **Saúde do número** | Chamar contatos parados há 6+ meses gera bloqueios e denúncias; a Meta rebaixa a qualidade e pode limitar o número. Um concorrente do setor declara explicitamente que não inclui "base antiga sem motivo para voltar" [Pesquisa, fonte 6]. | Começar pelos mais recentes (como o PDF propõe); não chamar 180+ dias no piloto; opt-out em toda primeira mensagem; parar se a taxa de bloqueio subir. |
| 3 | **Consentimento e LGPD** | O PDF promete "só quem autorizou recebe", mas é improvável que exista prova de autorização para 5 mil contatos. Envio com fim econômico é tratamento de dados sujeito à LGPD; as bases usuais são consentimento ou legítimo interesse, com opt-out funcional [Pesquisa, fontes 15 e 16]. | Tratar a primeira mensagem como revalidação de relacionamento; registrar aceite e recusa; contrato definindo a cliente como controladora e nós como operadores; não importar listas de origem desconhecida. |
| 4 | **Tipo de serviço e ANVISA** | Câmara/máquina de bronzeamento com UV para fim estético é proibida desde a RDC 56/2009, e a RE 1.260/2025 proibiu também as lâmpadas, inclusive a propaganda [Pesquisa, fontes 12, 13, 14]. Bronze a jato e bronze natural são permitidos. O PDF não diz o que a cliente oferece. | Perguntar na primeira reunião. Se houver câmara UV, não automatizar a divulgação desse serviço e deixar isso por escrito. |
| 5 | **Assistente falando de saúde da pele** | A Sociedade Brasileira de Dermatologia não recomenda bronzeamento; orientação errada sobre pele, queimadura ou contraindicação vira problema para a cliente [Pesquisa, fonte 14]. | Base de conhecimento fechada e aprovada; qualquer menção a lesão, alergia, gravidez, medicação ou queimadura transfere para humano. O PDF já prevê isso; precisa virar regra testada. |
| 6 | **Custo da Meta subestimado** | Desde 01/10/2026 a Meta cobra por mensagem: R$ 0,3217 por mensagem de marketing e R$ 0,035 por utilidade ou serviço, com 1.000 mensagens de serviço grátis por número/mês. Lembrete com oferta é reclassificado como marketing [Pesquisa, fontes 1 e 2]. O PDF fala em cobrança "por conversa", modelo antigo. | Corrigir o texto da proposta; orçar por mensagem; nunca embutir a Meta num preço fixo [Pesquisa, fonte 4]. |
| 7 | **Limite de envio** | Conta nova na API começa com 250 destinatários únicos por 24h e sobe para 2.000 após verificação/caminho de escala [Pesquisa, fonte 3]. | Compatível com o piloto em lotes. Iniciar a verificação da empresa na semana 1. |
| 8 | **Capacidade e clima** | Bronze natural depende de sol, acontece em turnos e precisa de política de chuva [Pesquisa, fonte 14]. O exemplo de conversa do PDF oferece "quinta às 17h30", o que não combina com bronze natural. | Modelar a agenda por turno e capacidade; fluxo de cancelamento por chuva com reagendamento automático. |
| 9 | **Promessa de "conversa de verdade" fora da janela** | A primeira mensagem para quem não falou nas últimas 24h tem de ser um modelo aprovado; a personalização é por variáveis, não texto livre [PDF reconhece; Pesquisa, fonte 1]. | Alinhar expectativa: abertura por modelo (3 a 5 variações), conversa livre só depois da resposta. |
| 10 | **Dependência de dado que talvez não exista** | Segmentar por "última sessão" exige histórico. Se a base for só agenda do celular, a segmentação do PDF é inviável no início. | Orçar a limpeza da base separadamente após ver uma amostra; plano B: segmentar por última conversa no WhatsApp. |

### 3.2 Gargalos

- **Aprovação de modelos e verificação da empresa na Meta**: fora do nosso controle, pode atrasar o início.
- **Tempo da dona**: aprovar tom, preços, regras e acompanhar conversas nas primeiras semanas. Sem isso a assistente erra.
- **Atendimento humano de retaguarda**: se ninguém assume as conversas transferidas em minutos, a experiência piora em vez de melhorar.
- **Registro de comparecimento**: sem a equipe marcar quem veio, não existe "custo por cliente recuperada".

### 3.3 Pontos fracos do documento recebido

- Lista funcionalidades demais para um MVP (clube mensal, indicação premiada, horário vago, datas sazonais, acompanhamento de preço). Ligar tudo de uma vez impede saber o que funcionou.
- Não define linha de base. Sem medir faltas e ocupação antes, o piloto não prova nada.
- Não define critério de sucesso nem condição de saída ("[condições]" em branco).
- Trata o sistema como o produto. No mercado, o sistema custa menos de R$ 120/mês no nicho; o valor está na operação.
- Não menciona sinal via Pix, que é a alavanca mais direta contra falta e já é padrão nos sistemas de nicho [Pesquisa, fonte 10].

### 3.4 Oportunidades (ordem de impacto esperado) [Estimativa]

1. **Reagendamento no pós-sessão.** É onde nasce a recorrência; custa uma mensagem de utilidade (R$ 0,035) em vez de marketing (R$ 0,32).
2. **Lembrete com confirmação + sinal via Pix.** Reduz falta, efeito visível no primeiro mês.
3. **Pacotes pré-pagos.** Antecipam caixa e travam a recorrência; a assistente avisa das sessões restantes.
4. **Reativação da base recente (até 90 dias).** Onda inicial de receita que ajuda a pagar a implantação.
5. **Campanha de pré-temporada** (outubro a fevereiro) e de datas.
6. **Tráfego Click-to-WhatsApp** depois que o atendimento estiver redondo: a resposta em até 24h abre janela de até 7 dias sem cobrança de mensagens [Pesquisa, fonte 2].

### 3.5 O que NÃO vale construir agora

- **App ou PWA próprio.** A cliente final já está no WhatsApp; ninguém instala app de um espaço de bronze.
- **Sistema de agenda do zero.** Existem pelo menos cinco SaaS voltados a bronze.
- **Site institucional.** Só uma página simples com botão de WhatsApp quando houver tráfego pago.
- **Clube de assinatura com cobrança recorrente.** Só depois de validar pacotes.
- **Reativação de 180+ dias no piloto.** Maior risco para o número, menor retorno.
- **Painel sofisticado.** Seis números numa tela bastam; começar com relatório semanal.

### 3.6 Cenário de resultado do piloto [Estimativa — premissas a validar]

Premissas: ticket de R$ 80; 300 clientes recentes chamadas no piloto; taxa de retorno entre 3% e 8% (benchmarks de reativação em serviços ficam em um dígito baixo; 3% para multicanal, 8% para operação bem treinada [Pesquisa, fonte 17]).

| Cenário | Clientes que voltam | Receita da 1ª visita | Custo Meta do envio (300 x R$ 0,3217) |
|---|---|---|---|
| Conservador (3%) | 9 | R$ 720 | R$ 97 |
| Provável (5%) | 15 | R$ 1.200 | R$ 97 |
| Otimista (8%) | 24 | R$ 1.920 | R$ 97 |

Leitura honesta: **a reativação sozinha não paga a mensalidade em regime.** Aplicada à base inteira (supondo 4.000 contatos válidos), a onda gera de 120 a 320 retornos, ou R$ 9,6 mil a R$ 25,6 mil, mas é um evento único. O que sustenta o contrato mês a mês é recorrência (pós-sessão, pacotes) e redução de faltas. A proposta precisa dizer isso com clareza.

---

## 4. Benchmark: como agências apresentam esse tipo de proposta

### 4.1 Estrutura que o mercado usa

Guias de agências e de fornecedores para agências convergem em uma estrutura curta [Pesquisa, fontes 4 e 5]:

1. **Contexto e diagnóstico** — o problema nas palavras do cliente, com números dele.
2. **Objetivo mensurável** — "em [prazo], [resultado], medido por [indicador e fonte do dado]".
3. **Escopo quantificado** — entregas com quantidade (nº de campanhas, de modelos, de rodadas de ajuste, frequência de relatório).
4. **Fora do escopo** — explícito. É o item que mais protege margem.
5. **Cronograma** — semana 1 é onboarding e acessos.
6. **Investimento** — honorários separados de verba de mídia e de custos de terceiros.
7. **Condições** — validade da proposta, reajuste, prazo mínimo, saída.
8. **Como aceitar** — próximo passo único.

### 4.2 Como se precifica agente de IA no WhatsApp

O preço tem partes distintas, e a boa prática é mostrá-las separadas [Pesquisa, fontes 4 e 7]:

| Componente | Como cobrar | Quem carrega o risco de volume |
|---|---|---|
| Plataforma (agente, caixa de entrada, CRM) | Mensalidade do fornecedor | Cliente |
| Taxa da Meta | Uso real, repassado | Cliente |
| Consumo de IA | Dezenas a poucas centenas de reais/mês em PMEs | Cliente ou embutido |
| Implantação | Projeto fechado, por etapas | Agência |
| Operação mensal | Retainer por faixa de volume | Compartilhado |
| Mudança fora do escopo | Hora ou aditivo | Ninguém, se estiver escrito |

Modelos de cobrança em uso [Pesquisa, fontes 4, 6, 8]:

- **Setup + mensalidade** — padrão dominante.
- **Projeto fechado sem mensalidade** — existe, mas o agente degrada sem revisão.
- **Por resultado** — exemplo real: R$ 30 por paciente que voltou e foi atendido, sobre plano de R$ 297 a R$ 497/mês e implantação de R$ 997. Faltou, não cobra. Recomendado como bônus sobre o retainer, nunca como única receita, e só com medição confiável de comparecimento.

Erros apontados pelo próprio mercado [Pesquisa, fonte 4]: preço fixo com a Meta embutida; cobrar só a implantação; prometer resultado sem linha de base; escopo aberto ("integra com o sistema do cliente" sem nomear o sistema).

### 4.3 Faixas de preço no Brasil (2026) [Pesquisa]

| Serviço | Faixa encontrada | Fonte |
|---|---|---|
| Mensagem WhatsApp — marketing | R$ 0,3217 por mensagem | 1, 2 |
| Mensagem WhatsApp — utilidade / serviço | R$ 0,035 (1.000 de serviço grátis por número/mês) | 1, 2 |
| SaaS de agenda para bronze | R$ 69 a R$ 119/mês (plano topo inclui IA no WhatsApp) | 10 |
| SaaS de agenda para bronze (outro) | a partir de R$ 69,90/mês | 11 |
| SaaS de agenda genérico de beleza | ~R$ 35 a R$ 99/mês de entrada | 18 |
| Plataforma de agente de IA no WhatsApp | R$ 597 / R$ 897 / R$ 1.897 por mês + implantação de R$ 199 a R$ 599 | 8 |
| WhatsApp oficial com IA para clínicas | R$ 297 a R$ 497/mês + R$ 997 de implantação + R$ 30 por paciente recuperado | 6 |
| Agente de IA vendido por agência | cliente final reconhece a partir de R$ 1.500/mês; implantação ilustrativa de R$ 6.000 | 4, 7 |
| Gestão de tráfego pago (PME) | R$ 500 a R$ 3.000/mês, sem a verba | 19 |
| Gestão de redes sociais | R$ 800 a R$ 2.000 (básico) ou R$ 1.500 a R$ 3.000/mês | 20, 21 |
| Landing page | R$ 500 a R$ 2.000 (simples) até R$ 2.500 a R$ 8.000 (agência pequena) | 19, 22 |
| App/PWA sob medida | não pesquisado em fonte; ver estimativa na seção 5 | — |

### 4.4 Como o nicho de bronze se comunica e vende [Pesquisa]

- **Serviços**: bronze natural (sol, em turnos, várias clientes por vez, depende do clima) e bronze a jato (individual, qualquer horário, cor dura cerca de 7 a 12 dias) [fonte 14]. A duração curta da cor confirma a tese de recorrência do PDF.
- **Canais**: Instagram, TikTok e WhatsApp. A oferta típica é pacote de sessões com preço promocional e gatilho de verão ("o verão está chegando, garanta seu pacote com 3 sessões") [busca, fonte 23].
- **Ticket**: R$ 59 a R$ 100 por serviço, a partir de 16 preços reais coletados [fonte 9]. Demonstração de um SaaS do nicho usa R$ 90 por sessão, sinal de R$ 30 via Pix e pacote de 5 sessões [fonte 10].
- **Ferramentas do nicho**: Sysbronze, Cliente Preferido (módulo Bronze, com fechamento de turno por chuva e sinal no Pix), Bellory, Fluya, além dos genéricos Trinks ("Trinks IA: sua recepção nunca mais fecha"), Booksy, Avec, Reservio, Fresha [fontes 10, 11, 14, 18, 24].
- **Sazonalidade**: pico no verão e pré-datas; não encontramos número público de variação. Tratar como hipótese a validar com a cliente.
- **Implicação**: a cliente provavelmente já foi ou será abordada por um sistema de R$ 89 a R$ 119/mês "com IA no WhatsApp". A proposta precisa responder a essa comparação de frente (seção 7).

### 4.5 Regras de anúncio na Meta (para a fase de tráfego) [Pesquisa, fonte 25]

- Anúncios de procedimentos e produtos cosméticos devem ser direcionados a maiores de 18 anos.
- Não podem conter declarações de inferioridade sobre a aparência ("cansada de estar branca?").
- Antes e depois de procedimentos cosméticos é permitido para 18+, mas clareamento/alteração de cor de pele é tema sensível; criativos devem mostrar o resultado sem atacar a aparência anterior.
- A política de atributos pessoais veta insinuar característica de quem lê.
- Propaganda de câmara/lâmpada UV é proibida pela ANVISA independentemente da Meta [fonte 13].

---

## 5. Caminhos de desenvolvimento

Custos e prazos desta seção são **[Estimativa]** nossa, ancorada nos preços de plataforma da seção 4.3.

| Abordagem | Stack típica | Custo de implantação | Custo mensal de ferramenta | Prazo | Prós | Contras |
|---|---|---|---|---|---|---|
| **A. SaaS de nicho + configuração** | Sysbronze, Cliente Preferido Bronze, Bellory, Trinks | R$ 800 a R$ 2.000 | R$ 70 a R$ 250 | 1 a 2 semanas | Mais barato e rápido; agenda, pacotes, sinal Pix, ficha de anamnese e política de chuva prontos | Campanhas e IA limitadas ao que o fornecedor oferece; pouca segmentação por comportamento; nem sempre usa a API oficial; nossa margem é pequena |
| **B. Plataforma de agente de IA + API oficial** | We Ramp, Tolky, Zaia, Helena CRM ou similar, sobre Cloud API da Meta | R$ 1.500 a R$ 6.000 | R$ 300 a R$ 900 + Meta | 2 a 4 semanas | Caixa de entrada, handoff, modelos e relatório prontos; API oficial; a agência foca em operar | Mensalidade maior; dependência do fornecedor; agenda própria pode ser fraca para turnos de bronze |
| **C. Low-code orquestrado** | n8n + Chatwoot + Supabase + Cloud API + LLM por API | R$ 4.000 a R$ 10.000 | R$ 150 a R$ 400 de infra + IA + Meta | 3 a 6 semanas | Controle total das regras e dos dados; custo marginal baixo; reaproveitável para outros clientes | Manutenção é nossa; mais pontos de falha; exige disciplina de monitoramento |
| **D. Sob medida** | Next.js + Supabase + Cloud API + LLM, painel próprio | R$ 25.000 a R$ 80.000 | R$ 1.500 a R$ 4.000 de manutenção | 2 a 4 meses | Produto próprio, multi-cliente, diferenciação | Inviável para o ticket desta cliente; risco de construir o que já existe |
| **E. Híbrido (recomendado)** | SaaS de agenda como fonte de verdade + camada de agente e campanhas (B ou C) + relatório leve | R$ 3.000 a R$ 6.000 | R$ 300 a R$ 800 + Meta | 3 a 4 semanas | Usa o melhor de cada lado; não reinventa agenda; mantém nossa inteligência na camada de campanhas | Depende de integração (API ou planilha-ponte) entre agenda e agente |

### Recomendação: caminho E, decidido em duas perguntas

1. **A cliente já usa um sistema de agenda?** Se sim, mantemos e integramos. Se não, implantamos um SaaS de nicho (o critério de escolha é ter API ou exportação, pacotes, capacidade por turno e sinal via Pix).
2. **A demonstração citada no PDF é nossa e funciona?** Se sim, ela vira a camada de agente e campanhas (caminho C), desde que rode sobre a API oficial e tenha handoff e opt-out testados. Se não, começamos com plataforma pronta (caminho B) e só migramos para stack própria quando houver três ou mais clientes do mesmo perfil que justifiquem o investimento.

Justificativa: o ticket da cliente não comporta desenvolvimento sob medida; a agenda é commodity; e o que diferencia resultado é segmentação, redação, cadência e calibragem, que independem da ferramenta. Começar em plataforma pronta também reduz o risco do piloto: se não der resultado, o custo afundado é pequeno para os dois lados.

### Onde a IA entra de forma prática

| Uso | Como | Ferramenta | Cuidado |
|---|---|---|---|
| Atendimento receptivo | Responde preço, preparo, duração, endereço; qualifica e agenda | Agente da plataforma ou LLM por API com base de conhecimento fechada; avaliar também o Meta Business Agent, cobrado por token desde 01/08/2026 [Pesquisa, fonte 1] | Nunca orientar sobre saúde; responder em uma mensagem só (cada mensagem é cobrada) |
| Agendamento | Consulta horários reais e grava na agenda | Chamada de função na API da agenda | Capacidade por turno; confirmação explícita antes de gravar |
| Reativação | Abre com modelo aprovado; continua em texto livre após a resposta | Modelos de marketing + agente | Lotes pequenos; parar em poucas tentativas |
| Limpeza e segmentação da base | Deduplicação, normalização de telefone, classificação por recência | Script + planilha/Supabase | Fazer com amostra antes de orçar |
| Triagem e handoff | Detecta reclamação, problema de pele, pedido atípico | Classificador no próprio agente | Testar com casos reais antes de ligar |
| Conteúdo | Roteiros de Reels, legendas, variações de modelos | LLM com guia de tom da marca | Revisão humana; respeitar política de anúncios |
| Leitura de conversas | Resumo semanal: dúvidas frequentes, objeções, motivos de perda | LLM sobre o histórico | Dados pessoais: minimizar e não treinar modelos com eles |

---

## 6. Proposta recomendada (pronta para adaptar)

Todos os valores desta seção são **[Estimativa]** e devem ser ajustados após a reunião de descoberta, principalmente ao ticket e à capacidade reais.

### 6.1 Escopo por fases

**Fase 0 — Descoberta e linha de base (semana 1)**

- Reunião de descoberta (perguntas da seção 2.4).
- Amostra da base (200 contatos) para medir qualidade.
- Registro da linha de base: atendimentos/mês, faltas, ocupação por dia, tempo de resposta no WhatsApp.
- Início da verificação da empresa na Meta e decisão sobre o número (coexistência com o app ou número novo).
- Entregável: diagnóstico de uma página + critérios de sucesso do piloto assinados.

**Fase 1 — MVP / piloto de 30 dias (semanas 2 a 6)**

- Importação e limpeza da base; segmentos por recência.
- Agenda configurada (turnos, capacidade, serviços, preços).
- Assistente receptiva: dúvidas + agendamento + handoff.
- Lembretes (um dia antes e no dia) com confirmar/remarcar.
- Pós-sessão: cuidados + convite para a próxima com data sugerida.
- Uma campanha de reativação para clientes de até 90 dias, em lotes.
- Relatório semanal e reunião de fechamento com decisão de continuar ou parar.

**Fase 2 — Crescimento (meses 2 a 4)**

- Reativação ampliada (90 a 180 dias), se os indicadores de qualidade permitirem.
- Aniversário, acompanhamento de quem pediu preço, horário vago.
- Pacotes: oferta, controle de saldo e aviso de sessões restantes.
- Sinal via Pix para reduzir falta.
- Campanha sazonal (pré-verão, carnaval, datas).
- Painel de resultados.

**Fase 3 — Aquisição (a partir do mês 4, opcional)**

- Anúncios Click-to-WhatsApp atendidos pela assistente.
- Página simples de captura e Perfil da Empresa no Google.
- Indicação premiada.
- Conteúdo para Instagram.

### 6.2 Cronograma resumido

| Semana | Atividade | Depende da cliente |
|---|---|---|
| 1 | Descoberta, amostra da base, linha de base, verificação Meta | Acessos, CNPJ, exportação da base |
| 2 | Limpeza e segmentação; agenda; redação dos modelos | Preços, horários, tom de voz |
| 3 | Assistente em teste interno; aprovação dos modelos na Meta | Testar como cliente; aprovar respostas |
| 4 | Atendimento receptivo no ar; lembretes ligados | Equipe pronta para assumir conversas |
| 5 | Primeiro lote de reativação (50 a 100 contatos); ajustes | Registrar comparecimento |
| 6 | Lotes seguintes; pós-sessão ligado | — |
| 7 | Fechamento do piloto: números contra a linha de base; decisão | Reunião de decisão |

### 6.3 Pacotes de investimento

| | **Essencial** | **Crescimento (recomendado)** | **Premium** |
|---|---|---|---|
| Para quem | Quer organizar agenda e parar de perder cliente por falta de lembrete | Quer a base trabalhando todo mês, com operação feita por nós | Quer também trazer cliente nova |
| **Implantação (uma vez)** | **R$ 1.500** | **R$ 3.500** | **R$ 6.500** |
| **Mensalidade** | **R$ 497** | **R$ 1.290** | **R$ 2.900** |
| Plataforma e IA | Inclusas | Inclusas | Inclusas |
| Limpeza e segmentação da base | Até 5 mil contatos, segmentos por recência | Idem + etiquetas por comportamento | Idem |
| Assistente no WhatsApp oficial | Receptiva: dúvidas e agendamento | Receptiva + ativa, com tom e base de conhecimento sob medida | Idem + atendimento dos leads de anúncio |
| Lembretes e confirmação | Sim | Sim + sinal via Pix | Sim + sinal via Pix |
| Pós-sessão e reagendamento | Sim | Sim | Sim |
| Campanhas | 1 reativação por mês | Até 4 por mês (reativação, aniversário, horário vago, sazonal) | Até 6 por mês |
| Pacotes e recorrência | — | Oferta e controle de saldo | Idem + desenho de clube mensal |
| Revisão de conversas e ajustes | Mensal | Semanal | Semanal |
| Relatório | Mensal, em PDF | Painel + reunião mensal | Painel + reunião quinzenal |
| Tráfego pago | — | — | Gestão de Meta Ads (verba à parte, sugerida a partir de R$ 1.000/mês) |
| Conteúdo | — | — | 8 peças/mês (roteiros e criativos para anúncio e Instagram) |
| Página de captura e Google Perfil da Empresa | — | — | Inclusos na implantação |
| Bônus por resultado (opcional) | — | R$ 15 por cliente reativada que compareceu, com teto mensal de R$ 600 | Idem |

**Cobrado à parte em todos os pacotes**

- **Mensagens da Meta**, pelo valor da tabela, sem margem, com fatura detalhada por categoria. Referência para orçar [Estimativa sobre tabela da fonte 1]:
  - Onda inicial (4.000 contatos x R$ 0,3217): cerca de R$ 1.290, distribuídos pelos meses de ampliação.
  - Regime mensal (1.000 marketing + 600 lembretes + ~2.000 respostas de serviço além das grátis): cerca de R$ 410/mês.
- **Verba de anúncios** (Premium), paga direto à Meta.
- **Mensalidade do sistema de agenda**, se a cliente já tiver um contratado em nome dela.

**Fora do escopo (escrever na proposta)**

- App, site institucional, identidade visual, fotografia e filmagem.
- Atendimento humano das conversas transferidas (é da equipe da cliente).
- Integração com sistemas não nomeados na proposta.
- Envio para contatos sem relação prévia com o espaço ou listas compradas.
- Divulgação de serviço com equipamento proibido pela ANVISA.
- Garantia de faturamento ou de número de agendamentos.

**Condições**

- Piloto: implantação + primeira mensalidade. Ao fim de 30 dias de operação, a cliente decide; sem multa de saída no piloto.
- Após o piloto: contrato de 6 meses, aviso prévio de 30 dias, reajuste anual pelo IPCA.
- Validade da proposta: 15 dias.
- Dados: a base é da cliente (controladora); atuamos como operadores, com exportação integral em caso de encerramento.
- Reclassificação de preços da Meta segue a tabela vigente.

**Racional de preço [Estimativa]**

- Crescimento custa à cliente cerca de R$ 1.700/mês com a Meta. A R$ 80 por sessão, empata em ~22 sessões extras/mês; considerando custo variável de ~R$ 20 por sessão (exemplo ilustrativo de R$ 22 da fonte 26), ~28 sessões, ou cerca de 7 por semana.
- Se o ticket real for abaixo de R$ 60 ou a agenda não tiver 7 vagas ociosas por semana, **o pacote certo é o Essencial**. Recomendar o menor é o que constrói confiança para o upgrade.
- Nossa margem no Crescimento: mensalidade menos plataforma (R$ 300 a R$ 600) e IA (R$ 50 a R$ 150) deixa R$ 550 a R$ 950 para 6 a 8 horas mensais de operação. É apertada; só se sustenta com processo padronizado e reaproveitado entre clientes.

### 6.4 KPIs e metas por fase

Metas são **[Estimativa]** e devem ser recalibradas com a linha de base da Fase 0.

| Fase | Indicador | Meta inicial | Fonte do dado |
|---|---|---|---|
| 0 | Linha de base registrada | 100% dos indicadores medidos | Agenda atual / equipe |
| 1 | Contatos válidos após limpeza | Medir (hipótese: 70% a 85%) | Sistema |
| 1 | Taxa de resposta na reativação (até 90 dias) | 20% ou mais | Plataforma |
| 1 | Agendamentos sobre chamadas | 5% ou mais | Agenda |
| 1 | Comparecimento dos agendados | 80% ou mais | Registro da equipe |
| 1 | Pedidos de saída + bloqueios | Abaixo de 3%; pausar acima de 5% | Plataforma / Meta |
| 1 | Qualidade do número na Meta | Manter "alta" | Gerenciador do WhatsApp |
| 1 | Conversas resolvidas sem humano | 60% ou mais | Plataforma |
| 2 | Redução de faltas contra a linha de base | 30% ou mais | Agenda |
| 2 | Reagendamento em até 30 dias após a sessão | +10 pontos percentuais | Agenda |
| 2 | Receita atribuída / custo total mensal | 3x ou mais | Painel |
| 2 | Participação de pacotes na receita | Crescente mês a mês | Financeiro da cliente |
| 3 | Custo por agendamento vindo de anúncio | Abaixo de 30% do ticket | Meta Ads + agenda |
| 3 | Clientes novas que voltam uma segunda vez | 40% ou mais | Agenda |

Critério de decisão do piloto (sugestão): continuar se houver pelo menos 5% de agendamento sobre chamadas, bloqueios abaixo de 3% e queda visível de faltas. Caso contrário, reduzir para o Essencial ou encerrar.

---

## 7. Roteiro de apresentação para a cliente

### 7.1 Ordem dos slides

1. **O que ouvimos de você** — as quatro dores, nas palavras dela, com os números colhidos na descoberta.
2. **Quanto isso custa hoje** — horários vagos por semana x ticket; faltas por mês x ticket. Conta feita com os números dela.
3. **A ideia em uma frase** — "sua base cuidada no WhatsApp, sem você chamar uma por uma".
4. **Demonstração ao vivo (5 minutos)** — ela conversa com a assistente como cliente, agenda, e pede para sair. Vale mais que qualquer slide.
5. **Como funciona no dia a dia** — antes da sessão (lembrete), depois (cuidados e próxima data), quando some (convite).
6. **O que não fazemos** — sem disparo em massa, sem insistência, sem conselho de saúde, sem promessa de faturamento.
7. **Piloto de 30 dias** — o que entra, o que medimos, o que ela precisa fazer.
8. **Como saberemos se valeu** — os três critérios de decisão e a conta de empate em número de sessões.
9. **Investimento** — três pacotes lado a lado, recomendado em destaque, custos da Meta explicados com exemplo.
10. **Depois do piloto** — pacotes, datas sazonais, clientes novas.
11. **Próximo passo** — o que precisamos dela nesta semana.

Regras de condução: começar pelo problema e pelos números dela, não pela tecnologia; mostrar a demonstração antes do preço; dizer o preço sem rodeio e mostrar a conta de empate em seguida.

### 7.2 Objeções prováveis e respostas

| Objeção | Resposta |
|---|---|
| "Vi um sistema de agenda com IA por R$ 119 por mês." | Existe e é bom para organizar a agenda; podemos inclusive usar um deles. O que ele não faz é limpar sua base, decidir quem chamar, escrever e aprovar as mensagens, acompanhar as conversas toda semana e mostrar o resultado. Você pode contratar só o sistema e operar sozinha, ou contratar a operação. O Essencial é o meio do caminho. |
| "E se bloquearem meu número?" | É o risco que mais cuidamos: API oficial, lotes pequenos, começando por quem veio há pouco, saída em uma palavra, e pausamos sozinhos se os bloqueios passarem de 5%. Se preferir, usamos um número novo só para as campanhas. |
| "Minhas clientes vão achar que é robô." | A assistente se apresenta como assistente do espaço, fala pelo nome e passa para uma pessoa quando pedem. Você testa antes de qualquer cliente receber. |
| "Não tenho tempo para isso." | Precisamos de cerca de 2 horas suas na primeira semana e 20 minutos por semana depois. O resto é conosco. |
| "Está caro." | A conta é simples: o pacote se paga com [N] sessões a mais por mês. Se sua agenda não tem essas vagas ou o ticket não comporta, o pacote certo é o menor. O piloto existe para você decidir com número. |
| "Você garante resultado?" | Não garantimos número, e desconfie de quem garante. Garantimos o método, a medição semanal e que você pode sair ao fim do piloto sem multa. Há a opção de bônus por cliente que voltou, para dividir o risco. |
| "E a LGPD? Posso mandar mensagem para todo mundo?" | Para quem já é sua cliente, com identificação clara e saída fácil, sim, com registro. Para quem nunca foi cliente ou lista de terceiros, não, e não fazemos. |
| "Já tentei disparo e não funcionou." | Disparo é o mesmo texto para todo mundo. Aqui cada grupo recebe uma mensagem diferente, no momento do ciclo dela, e a conversa continua até virar horário marcado. |
| "Quanto vou gastar com a Meta?" | Cerca de R$ 0,32 por convite e R$ 0,035 por lembrete. Para 300 convites no piloto, menos de R$ 100. A fatura vem detalhada e sem margem nossa. |
| "E quando chove?" (se bronze natural) | A agenda fecha o turno e a assistente avisa e reagenda todas de uma vez. |

---

## 8. Próximos passos (checklist)

**Antes da reunião**

- [ ] Confirmar a origem do PDF e a existência da demonstração citada; se for nossa, validar que roda sobre a API oficial, com handoff e opt-out.
- [ ] Preparar a demonstração com um nome fictício de espaço e dois serviços (natural e jato).
- [ ] Levar a lista de perguntas da seção 2.4 impressa.
- [ ] Escolher dois SaaS de nicho para comparar ao vivo, caso ela não tenha agenda.

**Na reunião de descoberta**

- [ ] Tipo de bronze oferecido (checar risco ANVISA).
- [ ] Ticket, pacotes, capacidade por turno, faltas, meses fracos.
- [ ] Onde está a base e se há data da última sessão.
- [ ] Situação do número de WhatsApp, CNPJ e conta Meta.
- [ ] Pedir exportação de amostra de 200 contatos.
- [ ] Combinar o que é "bom resultado" no piloto.

**Depois da reunião**

- [ ] Analisar a amostra e recalcular a conta de empate com o ticket real.
- [ ] Decidir caminho B ou C para a camada de agente.
- [ ] Ajustar pacotes e preencher a proposta (validade de 15 dias).
- [ ] Redigir cláusula de dados (controladora/operador) e de fora de escopo.
- [ ] Enviar a proposta em até 48 horas, com vídeo curto da demonstração.

**Ao fechar**

- [ ] Coletar acessos e iniciar a verificação da empresa na Meta no primeiro dia.
- [ ] Registrar a linha de base antes de ligar qualquer automação.
- [ ] Redigir e submeter 3 a 5 variações de modelo por campanha.
- [ ] Treinar a equipe: assumir conversa, registrar comparecimento.

---

## 9. Fontes

Consultadas em 16/12/2026. Preços de fornecedores mudam; conferir antes de citar para a cliente.

**WhatsApp e Meta**

1. Meta for Developers — Pricing on the WhatsApp Business Platform (atualizado em 11/12/2026): https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
2. Aya — Custo da API do WhatsApp 2026, tabela em reais (fonte secundária; valores de R$ 0,3217 e R$ 0,035 atribuídos à tabela da Meta): https://www.aya-ia.com.br/custo-api
3. Meta for Developers — Messaging Limits: https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits
25. Meta — Política de anúncios de saúde e bem-estar: https://transparency.meta.com/pt-br/policies/ad-standards/restricted-goods-services/health-wellness/ e https://pt-br.facebook.com/business/help/2489235377779939

**Estrutura de proposta e precificação de agências**

4. Tolky — Quanto cobrar por um agente de IA no WhatsApp: guia para agências (20/11/2026): https://tolky.to/blog/quanto-cobrar-por-agente-de-ia-no-whatsapp
5. Wise Data Agency — Proposta comercial para agência de marketing: modelo e ferramenta (2026): https://blog.wisedataagency.com/geracao-de-proposta/ferramenta-para-criar-propostas-para-agencias/
6. We Ramp — Preços (planos, implantação e recall por paciente): https://weramp.com.br/precos
7. Agência Ideal — Quanto custa um agente de IA para WhatsApp em 2026: https://suaagenciaideal.com.br/blog/agentes-de-ia/quanto-custa-agente-de-ia-para-whatsapp e Zaia — Quanto cobrar por um agente de IA: https://zaia.app/blog/quanto-cobrar-por-um-agente-de-ia/
8. Assistente Smart — Melhores plataformas de agente de IA para WhatsApp 2026: https://assistentesmart.com.br/blog/melhores-plataformas-agente-ia-whatsapp
19. HBA Marketing — Quanto custa gestão de tráfego pago em 2026: https://hbamarketing.com.br/quanto-custa-um-gestor-de-trafego-pago/
20. WebFormas — Quanto cobra uma agência de marketing, tabela 2026: https://www.webformas.com.br/blog/quanto-cobra-agencia-de-marketing-precos/
21. Integrare — Quanto custa gestão de redes sociais em 2026: https://aintegrare.com.br/quanto-custa-gestao-redes-sociais
22. DevzDesign — Quanto custa uma landing page profissional, guia 2026: https://www.devzdesign.com.br/blog/quanto-custa-uma-landing-page-profissional-guia-2026 e Wix — Quanto custa uma landing page: https://pt.wix.com/blog/quanto-custa-uma-landing-page

**Mercado de bronzeamento**

9. Loqal — Quanto custa o bronzeamento (R$ 59 a R$ 100, 16 preços): https://loqal.com.br/precos/bronzeamento
10. Sysbronze — site e planos: https://sysbronze.com.br/
11. Bellory — Sistema para bronzeamento natural e a jato: https://bellory.com.br/sistema-para-bronzeamento
14. Cliente Preferido — Bronzeamento artificial é proibido? Câmara x jato x natural (14/12/2026): https://clientepreferido.com.br/blog/bronzeamento-artificial-proibido-jato-permitido
18. Reservio — 5 melhores sistemas para salão de beleza em 2026: https://www.reservio.com/pt-br/blog/dicas-de-negocios/como-escolher-o-melhor-software-de-reservas-para-saloes-de-beleza
23. Exemplo de oferta de pacote no Instagram (resultado de busca; evidência anedótica): https://www.instagram.com/p/Ddrb-K2R9sU/
24. Fluya — Sistema para bronzeamento: https://fluya.studio/bronzeamento ; Trinks: https://www.trinks.com/ ; Booksy: https://biz.booksy.com/pt-br
26. Pontal Cursos — Quanto cobrar por uma sessão de bronzeamento natural (12/09/2026): https://www.pontalcursos.com.br/quanto-cobrar-sessao-bronzeamento-natural/

**Regulação**

12. ANVISA — RDC nº 56/2009: https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&tipo=RDC&numeroAto=00000056&seqAto=000&valorAno=2009&orgao=RDC/DC/ANVISA/MS
13. ANVISA — Anvisa proíbe lâmpadas utilizadas em equipamentos de bronzeamento artificial (2025): https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2025/anvisa-proibe-lampadas-utilizadas-em-equipamentos-de-bronzeamento-artificial
15. Migalhas — Vendas por WhatsApp no contexto da LGPD: https://www.migalhas.com.br/depeso/411038/vendas-por-whatsapp-no-contexto-da-lgpd
16. DSF Advogados — Dicas para vender pelo WhatsApp respeitando a LGPD: https://www.dsfadvogados.com.br/blog/dicas-para-vender-pelo-whatsapp-respeitando-a-lgpd

**Benchmarks de reativação**

17. Winback Engine — Customer Reactivation Rate Benchmarks 2026 (referência internacional, não específica de bronze): https://winbackengine.com/blog/customer-reactivation-rate-benchmarks/

### Limites desta pesquisa

- Os valores em reais da Meta vieram de fonte secundária que cita a tabela oficial; a página oficial foi localizada, mas o CSV de tarifas não foi aberto. Conferir antes de enviar a proposta.
- Não encontramos dado público de sazonalidade nem de taxa de recompra específico de espaços de bronze no Brasil.
- Preços de Trinks, Avec, Belasis e AppBarber não foram verificados em página oficial.
- Custos de desenvolvimento sob medida e low-code (seção 5) são estimativa nossa, sem fonte externa.
- As orientações de LGPD vêm de artigos de escritórios de advocacia, não de parecer; recomendável revisão jurídica da cláusula de dados.
