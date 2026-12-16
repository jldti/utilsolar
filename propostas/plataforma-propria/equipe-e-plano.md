# Plataforma própria para espaços de bronzeamento e estética: equipe e plano

Documento interno da agência. Data: 16/12/2026.
Base de produto: `propostas/espaco-bronzeamento/analise-e-proposta.md` (seções 2, 3, 5 e 6): CRM simples, agenda por turno e capacidade, assistente de IA no WhatsApp oficial (Cloud API) para atendimento, reativação, lembretes, pós-sessão, pacotes, sinal via Pix e painel de resultados.

**Marcações de origem**

- **[Pesquisa]**: dado encontrado na web em dez/2026, com fonte numerada na seção 12.
- **[Estimativa]**: cálculo ou julgamento nosso. Não é preço de tabela nem fato de mercado.

---

## 1. Resumo executivo

1. **Como um especialista montaria o time.** Product studios e software houses começam um SaaS B2B com um núcleo de 3 pessoas apoiado por IA: produto, um desenvolvedor full-stack forte e design. Crescem para 5 a 7 pessoas quando o escopo e o volume pedem [Pesquisa, fontes 1, 2, 3]. Venture studios fazem a validação com time compartilhado e só dedicam gente quando o problema está provado [Pesquisa, fontes 4, 5].
2. **Recomendação para nós.** Começar no **cenário enxuto**: o fundador como PM, um tech lead sênior que domine IA, um desenvolvedor pleno, design freelance, e marketing e CS emprestados da agência. Custo de **R$ 45 mil a R$ 50 mil por mês** [Estimativa]. O cenário padrão de product studio (6 a 7 pessoas) custa cerca de **R$ 125 mil a R$ 135 mil por mês**, e o robusto (10 a 12 pessoas), cerca de **R$ 185 mil a R$ 200 mil por mês** [Estimativa sobre salários de Pesquisa].
3. **A conta que decide.** SaaS de nicho para bronze é vendido hoje por R$ 69 a R$ 497 por mês (análise anterior, seção 4.3). Com ticket de R$ 297, o enxuto só empata com **cerca de 230 clientes pagantes**. Com ticket médio de R$ 597, empata com **cerca de 110**. Com R$ 1.290 (software com operação inclusa), empata com **cerca de 50** [Estimativa]. O padrão exige de 130 a 610 clientes e o robusto, de 190 a 900, conforme o ticket.
4. **Construir ou revender.** Construir só se justifica se a plataforma for o veículo de um serviço que vendemos caro (setup mais R$ 597 a R$ 1.290 por mês), e não para competir em preço com Sysbronze, Trinks ou Bellory. Por isso a ordem recomendada é: (a) **validar com 5 a 10 clientes pagantes em stack pronta ou low-code** (caminhos B e C da análise); (b) **construir o MVP próprio apenas da camada que diferencia**, ou seja, agente, campanhas e painel, integrando agendas existentes; (c) **contratar para o cenário padrão só após cerca de 30 pagantes** com churn abaixo de 3% ao mês.
5. **Capital necessário.** Mesmo no enxuto, a soma dos meses até o ponto de equilíbrio fica entre **R$ 0,7 milhão e R$ 1 milhão**, considerando 2 meses de discovery, 4 de MVP e 12 a 18 de beta e crescimento [Estimativa]. Se a agência não tiver esse fôlego, o caminho é seguir vendendo serviço sobre plataforma de terceiros e reinvestir a margem.
6. **Maiores riscos de equipe.** Dependência de um único desenvolvedor (bus factor 1), fundador sem tempo de PM, suporte e pedidos sob medida de clientes da agência consumindo o time de produto, e código gerado por IA sem revisão. A mitigação está na seção 9.

---

## 2. Como especialistas montam o time [Pesquisa]

| Modelo | Composição | Quando usam | Fonte |
|---|---|---|---|
| Enxuto com IA | PM + 1 full-stack + 1 designer (3 pessoas), com Cursor, Copilot ou Claude Code | Bootstrapped, SaaS web | 1 |
| Tradicional equilibrado | PM + back-end + front-end + mobile + designer + QA + DevOps (7 pessoas) | Bem financiado, produto complexo | 1 |
| Híbrido | PM interno + 1 dev forte interno + time terceirizado guiado por ele | Seed, visão de longo prazo | 1 |
| Startup inicial | 1 PM + alguns devs + designer só se necessário | Primeiros meses | 2 |
| Squad maduro | PM + líder de engenharia + 3 a 6 engenheiros + designer | Produto em escala | 3 |
| Nascente | Pode ser 1 PM + 1 engenheiro | Pré-MVP | 6 |
| Venture studio | Time central compartilhado (produto, engenharia, design, growth, financeiro, jurídico) que atende 3 a 4 startups em paralelo; pods dedicados encarecem rápido; validação de cerca de 3 meses antes de dedicar fundadores | Portfólio de ideias | 4, 5 |

Prazo de MVP por tamanho de time, segundo a mesma fonte do modelo enxuto: 1 pessoa leva 6 a 12 meses; 3 pessoas com IA, 2 a 3 meses; 5 pessoas, 1 a 3 meses; 7 pessoas, 1,5 a 2,5 meses; com mais de 10 pessoas, o ganho é decrescente [Pesquisa, fonte 1].

**Ressalva sobre a IA no código [Pesquisa].** Um experimento controlado do METR no início de 2025 mediu que desenvolvedores experientes ficaram **19% mais lentos** com IA em repositórios maduros, embora acreditassem estar 20% mais rápidos [fonte 7]. A atualização de fev/2026 aponta efeito próximo de zero a positivo com ferramentas do fim de 2025 [fonte 8]. O relatório DORA 2025 (cerca de 5 mil profissionais) mostra que 90% usam IA, que a adoção está associada a mais throughput de entrega e que 30% confiam pouco no código gerado. O ganho depende de arquitetura desacoplada e feedback rápido [fonte 9]. **Conclusão [Estimativa]:** a IA permite um time enxuto, mas não substitui um sênior que revise e decida a arquitetura. O argumento de que "um júnior com IA faz o trabalho de dois" não vale para integrações sensíveis como Meta, Pix e LGPD.

---

## 3. Organograma por fase (papel × fase × dedicação)

Fases e critérios de passagem:

- **F0 — Discovery** (6 a 8 semanas): 15 a 20 entrevistas, mais 3 a 5 clientes-piloto rodando em stack pronta ou low-code.
- **F1 — MVP** (3 a 4 meses): produto próprio com os pilotos migrados.
- **F2 — Beta pago** (meses 6 a 12): de 10 a 50 pagantes.
- **F3 — Escala** (após o mês 12): mais de 50 pagantes, com aquisição ativa.

Dedicação em FTE (1,0 = tempo integral). "Ag." significa uma pessoa da agência cedida e rateada.

| Papel | F0 Discovery | F1 MVP | F2 Beta pago | F3 Escala | Contratação |
|---|---|---|---|---|---|
| Fundador / Product Manager | 0,5–1,0 | 0,7–1,0 | 1,0 | 1,0 (ou PM dedicado e fundador em vendas) | Fundador; PM contratado só na F3 |
| Tech Lead full-stack sênior (dono da arquitetura) | 0,5 | 1,0 | 1,0 | 1,0 | PJ ou CLT, **interno** |
| Dev full-stack pleno | — | 1,0 | 1,0 | 2,0 | CLT ou PJ |
| Engenheiro de IA / agentes | spike pelo TL | 0,5 (ou o TL acumula) | 0,5–1,0 | 1,0 | Interno a partir da F2 |
| Especialista Meta / WhatsApp Cloud API | consultoria | o TL acumula; consultoria pontual | o TL ou o eng. de IA | 0,5 dentro do time | Consultor BSP pontual |
| Product designer (UX/UI) | 0,3 freelance | 0,5 freelance | 0,3–0,5 | 1,0 | Terceirizado até a F3 |
| QA / testes | — | devs + testes automatizados | 0,5 | 1,0 | Interno na F3 |
| DevOps / SRE | — | o TL, com infraestrutura gerenciada | consultoria | 0,5 | Terceirizado ou PJ parcial |
| Customer Success / onboarding | Ag. 0,3 (opera os pilotos) | Ag. 0,5 | 1,0 | 2,0 (1 para cada 80 a 150 contas) [Estimativa] | Interno; bom ponto de entrada |
| Growth / marketing | Ag. 0,2 | Ag. 0,3 | Ag. 0,5 | 1,0 + SDR 1,0 | Agência até a F3 |
| LGPD / DPO e jurídico | advogado pontual | DPO como serviço | DPO como serviço | DPO como serviço | Terceirizado |
| **Pessoas na folha do projeto** | **1–2** | **3–4** | **4–5** | **9–12** | |

---

## 4. Descrição dos papéis

### 4.1 Fundador como Product Manager

- **Responsabilidades:** visão e posicionamento no nicho; discovery contínuo, com pelo menos 3 conversas com clientes por semana; priorização do backlog; definição de preço e pacotes; métricas de produto; decisões de "não fazer".
- **Entregáveis:** roadmap trimestral de uma página; especificações curtas (problema, critério de aceite, métrica); relatório semanal de métricas; atas de entrevistas.
- **Perfil:** conhece o cliente (a agência já atende o nicho); escreve bem; aceita cortar escopo. **Precisa de pelo menos 50% do tempo**. Se não tiver, é o primeiro papel a contratar (PM com salário mediano de R$ 14,6 mil, [Pesquisa, fonte 10]).

### 4.2 Tech Lead full-stack sênior

- **Responsabilidades:** arquitetura multi-cliente (multi-tenant), modelo de dados, segurança, revisão de todo o código (inclusive o gerado por IA), pipeline de deploy, integrações críticas (Cloud API, Pix, agenda), contratação técnica.
- **Entregáveis:** ADRs (registros de decisão de arquitetura); ambientes de staging e produção; CI/CD; monitoramento; documentação de onboarding técnico.
- **Perfil:** 6 anos ou mais de experiência, já colocou SaaS em produção, domina TypeScript/Next.js ou similar, Postgres e filas, e usa Claude Code ou Cursor com disciplina de revisão. É o papel que **não se terceiriza**.

### 4.3 Dev full-stack pleno

- **Responsabilidades:** telas de CRM, agenda e painel; importação e limpeza de base; testes; correções.
- **Perfil:** 3 a 5 anos de experiência; autonomia para entregar uma funcionalidade de ponta a ponta com revisão do TL.

### 4.4 Engenheiro de IA / agentes

- **Responsabilidades:** desenho do agente (prompts, ferramentas, chamada de função para consultar e gravar na agenda); base de conhecimento fechada por cliente; **guardrails** (assuntos de saúde de pele, gravidez, medicação e queimadura vão para um humano; ver risco 5 da análise); suíte de avaliação (evals) com conversas reais anonimizadas; controle de custo por token e escolha de modelo; detecção de intenção para handoff; resumos semanais das conversas.
- **Entregáveis:** conjunto de evals com taxa de acerto por intenção; painel de custo de IA por cliente; playbook de configuração de um novo cliente em menos de 1 dia.
- **Perfil:** dev sênior com experiência em LLM em produção, não pesquisador de ML. O Guia Robert Half 2026 coloca o Engenheiro de IA entre R$ 19,5 mil e R$ 27,1 mil [Pesquisa, fonte 10]. No MVP, o TL pode acumular a função se tiver esse perfil.

### 4.5 Integrações Meta / WhatsApp (função, não necessariamente uma pessoa)

- **Responsabilidades:** tornar a plataforma **Tech Provider** da Meta, com Embedded Signup para o cliente conectar o próprio número sozinho. Isso exige conta de desenvolvedor, App Review e permissões avançadas de `whatsapp_business_management`. O Embedded Signup v2 foi descontinuado em 15/10/2026; usar a v4 [Pesquisa, fontes 11, 12]. Também cabem aqui: webhooks, gestão e aprovação de modelos, monitoramento da qualidade do número, limites de envio, cobrança por mensagem, coexistência com o app.
- **Alternativa:** operar via BSP ou parceiro (ex.: Twilio como ISV) para encurtar o caminho, com custo por mensagem maior [Pesquisa, fonte 13].
- **Perfil:** o TL ou o engenheiro de IA, com um consultor de BSP por algumas horas na F1.

### 4.6 Product designer (UX/UI)

- **Responsabilidades:** fluxos de onboarding, agenda por turno, inbox de handoff e painel de seis números; protótipos para teste com pilotos; design system enxuto (ex.: shadcn/ui).
- **Perfil:** product designer que já trabalhou com SaaS B2B. Freelance até a F3. Faixa CLT de pleno entre R$ 6,5 mil e R$ 11 mil [Pesquisa, fonte 14].

### 4.7 Customer Success / onboarding

- **Responsabilidades:** implantação (importar a base, configurar serviços, aprovar modelos, verificar a empresa na Meta); treinamento da dona e da equipe; acompanhamento das 4 primeiras semanas; health score; renovação e upsell; coleta de feedback estruturado para o PM.
- **Entregáveis:** checklist de implantação com meta de menos de 7 dias; central de ajuda; relatório mensal por cliente.
- **Perfil:** analista com experiência em SaaS ou atendimento, que entende o salão ou a clínica. Média nacional de R$ 4,1 mil, com teto em torno de R$ 7 mil [Pesquisa, fonte 15]. Nas F0 e F1, quem faz é a equipe da agência que já opera WhatsApp para clientes.

### 4.8 Growth / marketing e vendas

- **Responsabilidades:** posicionamento, site e página de preços, conteúdo para o nicho (Instagram e comunidades de bronze e estética), parcerias com fornecedores e cursos de bronze, Click-to-WhatsApp, funil de teste grátis, indicação. Na F3, um SDR para prospecção ativa.
- **Perfil:** a agência já tem essa competência; manter rateado até a F3. Analista de growth tem média de R$ 4,9 mil; Growth Marketing Manager, R$ 11,5 mil [Pesquisa, fontes 16, 17].

### 4.9 QA, DevOps e segurança

- **QA:** até a F2, testes automatizados escritos pelos devs (unitários e ponta a ponta dos fluxos críticos: agendar, lembrar, cobrar sinal, transferir para humano). QA dedicado entra na F3. Pleno: R$ 7,7 mil a R$ 12,9 mil [Pesquisa, fonte 10].
- **DevOps:** usar infraestrutura gerenciada (ex.: Vercel/Supabase ou AWS gerenciada) para adiar o papel. DevOps custa entre R$ 14,2 mil e R$ 23,8 mil [Pesquisa, fonte 10]; terceirizar parcialmente.
- **Segurança:** revisão externa (pentest leve) antes de abrir a escala [Estimativa].

### 4.10 LGPD / DPO

- **Responsabilidades:** contratos com o cliente final, em que o espaço é controlador e nós somos operadores (já previsto na análise); DPA com provedores de LLM e nuvem; registro de operações; política de retenção; resposta a titulares e incidentes; revisão do uso de dados em prompts (minimizar, sem treino).
- **Modelo:** DPO como serviço, com mensalidade fixa e sem encargos [Pesquisa, fonte 18]. Não encontramos preço público; estimamos **R$ 800 a R$ 2.500 por mês** para porte pequeno [Estimativa, pedir 3 cotações].

---

## 5. Valores de mercado por papel (Brasil, 2026)

Valores mensais em R$ mil. Na coluna CLT, salário-base de contratação: Guia Robert Half 2026, percentis 25 a 75 e mediana [Pesquisa, fonte 10], ou outras fontes indicadas. A coluna PJ traz valor de nota mensal. A coluna Freelancer traz valor por hora ou por projeto.

| Papel | CLT (salário) | PJ (nota/mês) | Freelancer | Fontes |
|---|---|---|---|---|
| Product Manager | 11,4–18,6 (med. 14,6) | 16–24 [Estimativa: +30% a 50%] | R$ 150–250/h consultoria [Estimativa] | 10, 19 |
| Product Owner | 7,8–14,0 (med. 11,2) | 10–18 [Estimativa] | — | 10 |
| Tech Lead | 14–22 (Brasil); 20–35 (SP) | 28–45 (SP) | — | 20, 21 |
| Full-stack sênior | 12,4–20,9 (med. 16,2) | 22–36 | R$ 150–250/h [Estimativa] | 10, 19 |
| Full-stack pleno | 9,5–15,9 (med. 12,3) | 12–20 | R$ 130–200/h | 10, 19, 22 |
| Engenheiro de IA | 19,5–27,1 (med. 25,0) | 25–45 (Data/IA sênior) | — | 10, 19 |
| Product / UX designer pleno | 6,5–11,0 | 9–15 [Estimativa] | R$ 8–20 mil por MVP [Estimativa] | 14 |
| Product designer sênior | 13–22 | 18–30 [Estimativa] | — | 14 |
| QA pleno | 7,7–12,9 (med. 10,0) | 10–17 [Estimativa] | — | 10 |
| DevOps | 14,2–23,8 (med. 18,5) | 20–32 [Estimativa] | por hora/projeto | 10 |
| CTO | 29,6–49,5 (med. 38,3) | — | CTO fracionado [Estimativa] | 10 |
| Customer Success (analista) | 2,7–7,0 (média 4,1) | raro | — | 15 |
| Analista de growth | média 4,9 | 6–9 [Estimativa] | agência | 16 |
| Growth Marketing Manager | média 11,5 | — | — | 17 |
| DPO | — | — | serviço R$ 0,8–2,5 mil/mês [Estimativa] | 18 |

**Custo da empresa sobre o salário CLT.**

- No **Simples Nacional** (Anexo III, ou V com Fator R), o INSS patronal está dentro do DAS. A empresa arca com FGTS, 13º e férias com 1/3, cerca de **27% sobre o salário** [Pesquisa, fonte 23]. Com benefícios (VR e plano de saúde), usamos **multiplicador de 1,45** [Estimativa]. Fora do Simples, ou no Anexo IV, o custo fica entre **1,5 e 1,9 vez o salário** [Pesquisa, fontes 23, 24]. Confirmar o enquadramento com o contador: em software, o Fator R (folha a partir de 28% da receita) muda a alíquota.
- **PJ** costuma pedir de 30% a 50% acima do bruto CLT para compensar 13º, férias e benefícios [Pesquisa, fonte 19]. Para seniores numa empresa do Simples, **o custo total de PJ e CLT fica parecido** [Estimativa]. A vantagem do PJ é a flexibilidade, e o custo é o risco trabalhista (subordinação mais habitualidade caracteriza vínculo) e a rotatividade.
- **Ferramentas de IA para código:** Claude Max por US$ 100 a US$ 200 por mês; Cursor Pro por US$ 20 e Teams por US$ 40 por usuário [Pesquisa, fonte 25]. Contamos R$ 1,1 mil por dev por mês, com câmbio de R$ 5,50 [Estimativa].

---

## 6. Custo mensal por cenário

Premissas [Estimativa]: multiplicador CLT de 1,45; PJ no meio das faixas da seção 5; o fundador não entra como custo de caixa (é custo de oportunidade); "ferramentas e infra" inclui IA para código, nuvem, banco, observabilidade, LLM de desenvolvimento e ambiente de testes da Meta; "overhead" inclui contador, jurídico, DPO e softwares de gestão.

### 6.1 Enxuto (2 a 3 pessoas, mais o fundador)

| Item | CLT (custo empresa) | PJ |
|---|---|---|
| Tech Lead sênior com IA (salário R$ 16,2 mil) | 23,5 | 26,0 |
| Dev full-stack pleno (R$ 12,3 mil) | 17,8 | 16,0 |
| Designer freelance (média mensal) | 3,0 | 3,0 |
| Ferramentas e infra | 3,5 | 3,5 |
| Overhead (contador, jurídico, DPO) | 1,5 | 1,5 |
| **Total mensal (R$ mil)** | **≈ 49** | **≈ 50** |
| CS e growth rateados da agência (F2) | +6 a +10 | +6 a +10 |

Variante "ultra-enxuta", só com o TL e o fundador: cerca de R$ 30 mil por mês. O prazo de MVP sobe para 5 a 8 meses e o bus factor é 1 [Estimativa].

### 6.2 Padrão de product studio (6 a 7 pessoas)

| Item | CLT | PJ |
|---|---|---|
| Product Manager (14,6) | 21,2 | 19,0 |
| Tech Lead (18,0) | 26,1 | 26,0 |
| Engenheiro de IA sênior (22,0) | 31,9 | 30,0 |
| Full-stack pleno (12,3) | 17,8 | 16,0 |
| Product designer pleno (9,0) | 13,1 | 12,0 |
| Customer Success (4,5) | 6,5 | 6,5 (CLT) |
| QA 0,5 FTE (10,0) | 7,3 | 6,5 |
| Ferramentas e infra | 6,0 | 6,0 |
| Overhead | 3,0 | 3,0 |
| **Total mensal (R$ mil)** | **≈ 133** | **≈ 125** |

### 6.3 Robusto (10 a 12 pessoas)

O padrão, mais: 1 full-stack pleno, QA integral, DevOps 0,5, um segundo CS, analista de growth e SDR.

| Bloco | CLT | PJ |
|---|---|---|
| Time de produto e engenharia (PM, TL, IA, 2 plenos, designer, QA, DevOps 0,5) | 155,8 | 144,0 |
| Clientes e receita (2 CS, growth, SDR, todos CLT) | 27,6 | 27,6 |
| Ferramentas, infra e overhead | 15,0 | 15,0 |
| **Total mensal (R$ mil)** | **≈ 198** | **≈ 187** |

Os custos variáveis por cliente (LLM em produção, envio de mensagens, gateway Pix) não estão nessas tabelas. Eles entram na margem de contribuição da seção 10. As mensagens da Meta são repassadas ao cliente.

---

## 7. Roadmap de contratação e gatilhos

| Quando | Contratar / ativar | Gatilho objetivo para avançar [Estimativa] |
|---|---|---|
| Mês 0 | Fundador assume como PM; consultor de Meta e advogado (pontual); designer freelance | Decisão de investir no discovery |
| Mês 1 | **Tech Lead sênior** (é a contratação que mais importa; levar 4 a 8 semanas para recrutar) | 15 entrevistas feitas, dor confirmada, 3 pilotos rodando em stack pronta |
| Mês 2–3 | **Dev full-stack pleno** | 5 clientes dispostos a pagar no mínimo R$ 500 por mês (carta de intenção ou piloto pago) |
| Mês 3 | DPO como serviço; início do processo de Tech Provider na Meta | Primeiro deploy multi-cliente em staging |
| Mês 6 | **CS dedicado** (ou transferido da agência) | 10 pagantes, ou o suporte passa de 20% do tempo do time de dev |
| Mês 6–9 | Eng. de IA (se o TL não cobrir); designer 0,5 | Agente resolve 60% ou mais sem humano em 5 clientes; o custo de IA por cliente é conhecido |
| Mês 12+ | PM dedicado (fundador vai para vendas), 2º dev, QA, growth e SDR | 30 a 50 pagantes; churn abaixo de 3% ao mês; payback de CAC abaixo de 12 meses; onboarding em menos de 7 dias |
| Mês 18+ | DevOps parcial, 2º CS | 100 ou mais pagantes; SLA comercial |

Regra prática dos venture studios: **não dedicar time antes de provar o problema**, e validar por cerca de 3 meses com estrutura compartilhada [Pesquisa, fonte 4].

---

## 8. O que terceirizar e o que manter dentro

| Manter interno (é o ativo) | Terceirizar ou ratear |
|---|---|
| Arquitetura e código-fonte (TL) | Design visual e UX até a F3 (freelance ou estúdio) |
| Agente de IA, prompts, evals e base de conhecimento do nicho | DPO, jurídico (termos de uso, DPA), contabilidade |
| Integração com a Meta e qualidade do número | Pentest e revisão de segurança |
| Discovery e relacionamento com clientes | DevOps até a F3 (infra gerenciada) |
| CS a partir da F2 | Conteúdo, tráfego e social (a própria agência) |
| Dados e métricas de produto | Recrutamento técnico (hunter por vaga) |
| | Componentes não diferenciais: inbox (ex.: Chatwoot), gateway Pix, autenticação, e-mail |

**Evitar** terceirizar o MVP inteiro para outra software house. O conhecimento sai junto com o fornecedor e o custo de manutenção vira dependência. Esse é o modelo "outsourced" da fonte 1, adequado para fundador não técnico, o que não é o nosso caso.

---

## 9. Ritos e processo (como especialistas operam)

1. **Dual track:** discovery e entrega em paralelo. O PM, e às vezes o designer e o TL, faz pelo menos 3 contatos com clientes por semana (entrevista, teste de protótipo, leitura de conversas reais do agente) [Estimativa sobre prática de mercado; ver Continuous Discovery Habits, fonte 26].
2. **Ciclos curtos:** sprints de 1 ou 2 semanas, ou ciclos de 6 semanas com apetite fixo ao estilo Shape Up [fonte 27]. Recomendamos ciclos de 2 semanas no MVP e de 6 semanas a partir da F2.
3. **Rotina semanal:** planejamento (30 min), demo para 1 ou 2 clientes-piloto (30 min), revisão de métricas (30 min) e leitura de 20 conversas do agente com classificação de erros (60 min).
4. **Qualidade:** todo PR revisado por humano, inclusive o gerado por IA; testes automatizados nos fluxos críticos; suíte de evals do agente rodando antes de cada release de prompt ou modelo; feature flags por cliente.
5. **Suporte sem afogar o time:** rodízio semanal de "dev de plantão" que absorve bugs e dúvidas técnicas, enquanto o restante do time não é interrompido. O CS faz a triagem, com SLA de 1 dia útil, e a central de ajuda é alimentada por cada chamado repetido.
6. **Pedidos sob medida:** nenhuma funcionalidade nasce de um único cliente. Ela entra no backlog com evidência de pelo menos 3 clientes ou é recusada. Os pedidos dos clientes da agência passam pelo PM, não direto pelo dev.
7. **Métricas acompanhadas:**
   - Produto: ativação (cliente com agente no ar em até 7 dias), uso semanal, % de conversas resolvidas sem humano, agendamentos gerados por cliente, receita atribuída por cliente.
   - Negócio: MRR, churn de logos e de receita, NRR, CAC, payback.
   - Engenharia (DORA): frequência de deploy, lead time, taxa de falha de mudança e tempo de recuperação [fonte 9].
   - Plataforma: qualidade do número na Meta, taxa de bloqueio e custo de IA por cliente.
8. **Postmortem sem culpa** para incidentes que afetem envio de mensagens ou agenda.

---

## 10. Riscos de equipe e mitigação

| Risco | Como aparece | Mitigação usada por especialistas |
|---|---|---|
| **Bus factor 1** (tudo na cabeça do TL) | Saída ou doença trava o produto; ninguém entende o código gerado por IA | Contas (Meta Business, nuvem, domínio, repositório, chaves) **em nome da empresa**; ADRs e README de operação; infraestrutura como código; revisão cruzada entre TL e pleno; contrato com cessão de propriedade intelectual e confidencialidade (essencial em PJ); 2º dev já na F1 |
| **Falta de PM** | Backlog ditado pelo cliente mais barulhento ou pelo dev; produto vira um projeto sob medida | Fundador com pelo menos 50% do tempo bloqueado; se não houver, PM antes do 2º dev; roadmap de uma página revisado mensalmente |
| **Suporte consome o time** | Dev passa o dia respondendo cliente; entregas param | CS dedicado a partir de 10 clientes; rodízio de plantão; central de ajuda; onboarding padronizado; meta de menos de 20% do tempo de engenharia em suporte |
| **Agência canibaliza o produto** | Projetos pagos da agência puxam os devs da plataforma | Time da plataforma com dedicação formal e centro de custo próprio; pedidos da agência entram como cliente, pelo PM |
| **Código de IA sem controle** | Velocidade aparente com dívida técnica e falhas de segurança (METR mostra a percepção de ganho maior que o ganho real) | Sênior revisa tudo; testes e evals obrigatórios; limitar IA autônoma em módulos de pagamento, LGPD e Meta [Pesquisa, fontes 7, 9] |
| **Dependência da Meta** | Mudança de preço, política ou bloqueio de número afeta todos os clientes | Monitoramento de qualidade por número; limites de envio por cliente; opt-out; acompanhar changelog e deprecações (ex.: Embedded Signup v2 em out/2026) [fonte 12] |
| **Contratar o sênior de IA errado** | Mercado disputado (mediana de R$ 25 mil); pesquisador sem foco em produto | Teste prático pago (montar um agente com ferramenta e evals em 1 dia); preferir dev de produto com experiência em LLM |
| **Fundador acumulando papéis** | PM, vendas e operação da agência ao mesmo tempo | Delegar a operação da agência antes de começar a F1 |
| **Risco trabalhista do PJ** | PJ com subordinação e horário fixo | Contrato por escopo e entregas, ou CLT para os papéis centrais; orientação jurídica |

---

## 11. Break-even em clientes pagantes

### 11.1 Margem de contribuição por cliente [Estimativa]

- Receita líquida = mensalidade × 0,87 (cerca de 10% de impostos no Simples e 3% de meios de pagamento).
- Menos o custo variável de LLM e infra por cliente: R$ 40 (ticket de R$ 297), R$ 50 (R$ 597) e R$ 80 (R$ 1.290). As mensagens da Meta são repassadas ao cliente.
- Resultado: **R$ 218** (plano R$ 297), **R$ 469** (R$ 597) e **R$ 1.042** (R$ 1.290 por mês).

### 11.2 Clientes necessários para cobrir a equipe

| Cenário | Custo mensal | Ticket R$ 297 | Ticket R$ 597 | Ticket R$ 1.290 |
|---|---|---|---|---|
| Enxuto (F1) | R$ 50 mil | **≈ 230** | **≈ 107** | **≈ 48** |
| Enxuto + CS e growth (F2) | R$ 62 mil | ≈ 285 | ≈ 132 | ≈ 60 |
| Padrão de product studio | R$ 133 mil | ≈ 610 | ≈ 285 | ≈ 128 |
| Robusto | R$ 198 mil | ≈ 910 | ≈ 420 | ≈ 190 |

### 11.3 Leitura crítica [Estimativa]

- **O ticket de R$ 1.290 inclui operação humana** (campanhas, revisão, reuniões). Com 6 a 8 horas por cliente por mês (análise, seção 6.3), 50 clientes nesse plano exigem de 300 a 400 horas por mês de operação, ou 2 a 3 pessoas a mais. O break-even real nesse ticket fica entre **60 e 70 clientes** no enxuto.
- **Churn:** com SaaS para pequenas empresas perdendo de 3% a 8% dos clientes por mês [Pesquisa, fonte 28], manter 110 clientes exige captar de 3 a 9 por mês só para repor.
- **Tempo até o equilíbrio:** com 8 adições líquidas por mês a partir do mês 7, o enxuto chega a cerca de 130 clientes (ticket médio de R$ 597) por volta do mês 22 a 24. O consumo de caixa acumulado até lá fica entre **R$ 0,7 milhão e R$ 1 milhão**.
- **Concorrência de preço:** Sysbronze, Trinks, Bellory e outros cobram de R$ 69 a R$ 497 (análise, seção 4.3). Brigar na faixa de R$ 297 exige centenas de clientes e o cenário padrão, o que é inviável sem capital externo.

### 11.4 Construir ou revender / white label

| Critério | Revender ou white label | Construir (enxuto) |
|---|---|---|
| Investimento inicial | Baixo (setup do fornecedor) | R$ 250 mil a R$ 350 mil até o MVP com pilotos (F0 + F1) |
| Tempo até vender | Dias a semanas | 4 a 6 meses |
| Margem por cliente | Mensalidade menos a licença do fornecedor (R$ 100 a R$ 900 por cliente, conforme a análise, seção 5) | 80% a 85% de margem de contribuição |
| Controle do roadmap (agenda por turno, chuva, pacotes, Pix) | Nenhum | Total |
| Valor de ativo e propriedade intelectual | Nenhum; risco de o fornecedor mudar preço ou fechar | Ativo vendável se houver tração |
| Risco | Dependência do fornecedor | Execução, caixa e equipe |

Existem plataformas white label para agências com WhatsApp e IA (ex.: ClickMassa, com mais de 100 revendas; Wassenger; ofertas internacionais) [Pesquisa, fontes 29, 30], mas nenhuma encontrada é especializada em agenda por turno para bronze.

**Ponto de virada [Estimativa]:** construir passa a valer quando a soma das licenças pagas a terceiros mais o que deixamos de ganhar em margem supera o custo do time enxuto. Exemplo: com 50 clientes pagando R$ 400 de licença cada, são R$ 20 mil por mês, ainda abaixo dos R$ 50 mil do enxuto. Por isso o build se justifica pela **diferenciação e pelo valor de ativo**, não pela economia de licença, e só depois de provar que conseguimos vender e reter.

---

## 12. Recomendação

1. **Agora (F0, 2 meses, cerca de R$ 15 mil a R$ 20 mil por mês):**
   - Fundador como PM, um TL contratado a 50% (PJ), designer freelance e a equipe da agência operando.
   - Vender o pacote de serviço da análise (setup + R$ 497 a R$ 1.290) para **5 a 10 espaços**, rodando em stack B ou C (plataforma pronta ou n8n + Chatwoot + Cloud API).
   - Ampliar a hipótese para estética em geral (sobrancelha, depilação, unhas), que tem a mesma dor de recorrência. Validar nas entrevistas antes de assumir [Estimativa].
2. **MVP próprio (F1, 4 meses, cerca de R$ 50 mil por mês, time enxuto):**
   - Construir só agente + campanhas + painel + agenda leve por turno, com integração às agendas mais usadas.
   - Migrar os pilotos.
   - Iniciar o processo de Tech Provider na Meta.
3. **Beta pago (F2):** adicionar CS dedicado e growth da agência. Ticket-alvo médio de **R$ 597 ou mais** (software) e R$ 1.290 (software + operação). Meta: 30 a 50 pagantes em 6 meses.
4. **Escala (F3):** migrar para o cenário padrão **apenas** com os gatilhos da seção 7 atingidos, ou com capital externo (anjo ou venture studio). O cenário robusto só com mais de 150 pagantes ou rodada de investimento.
5. **Não fazer:** contratar 6 a 7 pessoas antes de 30 pagantes; terceirizar o núcleo técnico; competir em preço com SaaS de agenda.

---

## 13. Fontes

1. Space-O Technologies, "How to Build the Right MVP Development Team" (09/03/2026): https://www.spaceotechnologies.com/blog/mvp-development-team.txt
2. Pitchdrive, "Building a successful product squad": https://pitchdrive.com/academy/building-a-successful-product-squad-key-players-and-strategies-for-your-saas-startup
3. Rico Surridge, "Roles in a Product Engineering Squad" (Medium): https://medium.com/@rico.surridge/roles-in-a-product-engineering-squad-d395cf5a61ee
4. Highline Beta, "How To Properly Staff a Venture Studio": https://www.highlinebeta.com/blog/how-to-properly-staff-a-venture-studio
5. Focused Chaos, "How to Build the Right Venture Studio Team": https://www.focusedchaos.co/p/how-to-build-a-venture-studio-team
6. Index Ventures, "Scaling through chaos — technical team": https://www.indexventures.com/scaling-through-chaos/analytics
7. METR, estudo com desenvolvedores experientes (jul/2025): https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
8. METR, atualização (fev/2026): https://metr.org/blog/2026-02-24-uplift-update/
9. DORA 2025, State of AI-assisted Software Development: https://dora.dev/dora-report-2025/ e https://blog.google/technology/developers/dora-report-2025/
10. Robert Half, Guia Salarial 2026 (via Canaltech): https://canaltech.com.br/mercado/salario-de-r-19-mil-guia-mostra-as-profissoes-de-tecnologia-em-alta-em-2026/ e https://www.roberthalf.com/br/pt/guia-salarial
11. Meta, "Become a Tech Provider": https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers
12. Meta, "Upgrade to Tech Partner" e Embedded Signup: https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/upgrade-to-tech-partner/ e https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/overview/
13. Twilio, WhatsApp Tech Provider Program: https://www.twilio.com/docs/whatsapp/isv/tech-provider-program
14. JobRise, salário UX/UI designer 2026: https://jobrise.io/pt/blog/salario-ux-ui-designer-brasil-2026/ ; Portal Salário (CAGED): https://www.salario.com.br/profissao/designer-ux-cbo-262410
15. Portal Salário, Analista de Sucesso do Cliente (CAGED): https://www.salario.com.br/profissao/analista-de-sucesso-do-cliente-cbo-142360/
16. Portal Salário, Analista de Growth: https://www.salario.com.br/profissao/analista-de-growth-cbo-142335/
17. Alura, guia de growth marketing (cita o Guia Robert Half 2026): https://www.alura.com.br/guia/growth-marketing
18. Confidata, DPO interno vs. DPO as a Service: https://confidata.com.br/blog/dpo-interno-vs-externo-dpo-as-a-service
19. JobRise, "Salário Desenvolvedor Pleno vs Sênior 2026" (20/05/2026), faixas CLT e PJ: https://jobrise.io/pt/blog/salario-desenvolvedor-pleno-vs-senior-2026/
20. Serasa Experian, Tech Lead: https://www.serasaexperian.com.br/carreiras/blog-carreiras/tech-lead/
21. JobRise, Tabela de Salários Tech 2026: https://jobrise.io/pt/blog/tabela-de-salarios-tech-brasil-2026/
22. Monitor do Mercado, valor por hora de programador freelancer 2026: https://monitordomercado.com.br/noticias/399275-quanto-um-programador-freelancer-cobra-por-hora-no-brasil-em-2026-e-o-que-define-o-nivel-junior-pleno-e-senior/
23. ValorFinal, custo do funcionário CLT 2026: https://valorfinal.com.br/guia/custo-funcionario
24. sum.money, calculadora de custo de funcionário CLT 2026: https://sum.money/br/custo-funcionario/ ; Âmbito Jurídico: https://ambitojuridico.com.br/?p=9060781
25. Claude Max: https://claude.com/pricing/max ; Cursor (agregador): https://dev.to/rahulxsingh/cursor-pricing-in-2026-hobby-pro-pro-ultra-teams-and-enterprise-plans-explained-4b89
26. Teresa Torres, *Continuous Discovery Habits* (2021): https://www.producttalk.org/continuous-discovery-habits/
27. Basecamp, *Shape Up*: https://basecamp.com/shapeup
28. Rework, churn rate (cita Recurly Research, 2023): https://resources.rework.com/pt/libraries/pipeline-management/churn-rate
29. Mobile Time, ClickMassa supera 100 revendas white label: https://www.mobiletime.com.br/noticias/16/10/2024/clickmassa-supera-100/
30. Wassenger, programa de revenda: https://wassenger.com/reseller?lang=pt

### Limites desta pesquisa

- As faixas salariais variam muito entre fontes. Guias de recrutamento (Robert Half, JobRise) mostram o mercado de empresas de tecnologia; médias do CAGED (Portal Salário) são bem menores porque incluem todo o mercado formal. Usamos as primeiras, que é o que paga um bom profissional de SaaS.
- A página de salários da Revelo e o Glassdoor não retornaram números consultáveis nesta pesquisa.
- Não encontramos preço público de DPO como serviço nem benchmark de churn específico de SaaS para pequenas empresas brasileiras.
- Os valores de PJ "+30% a 50%" e de freelancer de PM e design são estimativas.
- Faixas de SaaS concorrentes e custos da Meta vêm da análise anterior (`espaco-bronzeamento/analise-e-proposta.md`, seções 3.1 e 4.3).
