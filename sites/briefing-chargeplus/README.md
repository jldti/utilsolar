# Briefing ChargePlus

Formulário de briefing em etapas para clientes da ChargePlus. É um site estático (HTML, CSS e JavaScript puros, sem build), feito para rodar na Vercel num subdomínio próprio, por exemplo `briefing.chargeplus.com.br`.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Página e estilos. A marca "ChargePlus" aparece em texto no topo e no rodapé (há comentários `MARCA:` onde trocar por logo). |
| `perguntas.js` | Textos de abertura (`intro`) e perguntas (`etapas`). Edite aqui para mudar o questionário. |
| `config.js` | `ENDPOINT` (Apps Script) e `WHATSAPP` (número da agência). |
| `app.js` | Lógica: etapas, validação, rascunho, revisão e envio. |
| `apps-script.gs` | Código para colar no Google Apps Script; grava as respostas numa planilha. Não é publicado no site. |
| `vercel.json` | URLs limpas e cabeçalhos de segurança (CSP, X-Frame-Options etc.). |
| `robots.txt` | Bloqueia buscadores. A página também tem `<meta name="robots" content="noindex">`. |
| `.vercelignore` | Impede que `README.md` e `apps-script.gs` sejam publicados. |

## Como funciona o envio

1. A pessoa responde; tudo fica salvo no próprio aparelho (localStorage), separado por cliente.
2. Campos obrigatórios (`req:true` em `perguntas.js`) e a autorização `lgpd` = "Concordo" são conferidos antes de avançar e antes de enviar. Se faltar algo, aparece a mensagem embaixo do campo e o cursor vai até ele.
3. Na revisão, **Enviar respostas** faz um `POST` para o `ENDPOINT` (Google Apps Script), com `Content-Type: text/plain` e `mode: 'no-cors'`, para não disparar a verificação CORS que o Apps Script não atende. Corpo enviado:
   ```json
   {"cliente":"espaco-sol","enviadoEm":"2026-12-16T13:00:00.000Z","pagina":"https://briefing.../","respostas":{"nome":"...","serv":"A, B"},"rotulos":{"nome":"Nome do espaço"}}
   ```
   Com `no-cors` o navegador não deixa ler a resposta. Por isso a página considera "enviado" quando não há erro de rede e mostra a tela de sucesso. Confira a planilha nos testes.
4. **Enviar pelo WhatsApp** sempre aparece como opção secundária. Ele abre `https://wa.me/<WHATSAPP>?text=...` com as respostas já montadas. Se o `ENDPOINT` estiver vazio, o botão do WhatsApp vira o principal. Se o envio falhar (sem internet ou tempo esgotado), aparece um aviso e o WhatsApp ganha destaque. **Copiar respostas** também fica sempre disponível.

## 1. Configurar a planilha (Google Apps Script)

1. Crie uma planilha no Google Sheets com a conta da agência.
2. Na planilha, vá em **Extensões > Apps Script**, apague o conteúdo e cole todo o `apps-script.gs`.
3. Se quiser receber e-mail a cada envio, preencha `EMAIL_AVISO` no topo do script. Depois salve.
4. Vá em **Implantar > Nova implantação > App da Web**, com **Executar como: Eu** e **Quem pode acessar: Qualquer pessoa**. Implante e autorize.
5. Copie a URL que termina em `/exec`. Ao abri-la no navegador, deve aparecer `{"ok":true,"status":"online"}`.
6. Para atualizar o script depois, use **Gerenciar implantações > editar > Nova versão**. Assim a URL continua a mesma.

A aba `Respostas` é criada sozinha. A linha 1 traz os ids das perguntas (mais Data/hora, Cliente e Página) e a linha 2 traz o texto de cada pergunta. Se uma pergunta nova aparecer, ela ganha uma coluna nova no fim.

## 2. Preencher o `config.js`

```js
window.CONFIG = {
  ENDPOINT: 'https://script.google.com/macros/s/XXXX/exec',
  WHATSAPP: '5511987654321'   // DDI + DDD + número, só dígitos
};
```

## 3. Publicar na Vercel

**Pelo painel:** suba esta pasta para um repositório no GitHub. Na Vercel, clique em **Add New > Project** e importe o repositório. Em **Root Directory**, escolha `sites/briefing-chargeplus`. Em **Framework Preset**, escolha **Other**, sem comando de build e sem diretório de saída. Depois clique em **Deploy**.

**Pelo terminal**, dentro desta pasta:

```bash
npx vercel          # primeira vez: login e criação do projeto (gera um link de pré-visualização)
npx vercel --prod   # publica em produção
```

## 4. Apontar o subdomínio

1. Na Vercel, abra o projeto e vá em **Settings > Domains > Add**. Digite `briefing.chargeplus.com.br`.
2. No painel onde o DNS do domínio é gerenciado (Registro.br, Cloudflare, provedor de hospedagem etc.), crie o registro:

   | Tipo | Nome | Valor |
   |---|---|---|
   | CNAME | `briefing` | `cname.vercel-dns.com` |

   No Cloudflare, deixe a nuvem **cinza** (somente DNS). Se a Vercel mostrar um valor de CNAME específico para o projeto, use o valor que ela mostrar.
3. Se a Vercel pedir verificação (quando o domínio já está em outra conta), crie o registro **TXT** `_vercel` com o valor indicado.
4. Espere a Vercel mostrar **Valid Configuration**. O certificado HTTPS é emitido automaticamente, o que leva de alguns minutos a algumas horas, conforme a propagação do DNS.

## 5. Gerar um link por cliente

Acrescente `?c=` com o nome do cliente:

```
https://briefing.chargeplus.com.br/?c=espaco-sol-dourado
```

- O nome aparece no título da aba e no topo da página, como "Espaco Sol Dourado".
- Ele também separa o rascunho salvo no aparelho e vai na coluna **Cliente** da planilha.
- Só são aceitos `a-z`, `0-9` e `-`. Acentos e espaços são convertidos e o resto é removido. Prefira nomes sem acento.
- Sem `?c=`, o cliente fica registrado como `geral`.

## Checklist de teste (antes de mandar para o cliente)

- [ ] O link abre em HTTPS no subdomínio, no celular e no computador.
- [ ] O cabeçalho mostra o texto de `intro` e o nome do cliente (`?c=`).
- [ ] Clicar em "Continuar" sem preencher os obrigatórios (nome, seu nome, WhatsApp e serviços) mostra a mensagem embaixo do campo e não avança.
- [ ] Um telefone sem DDD e um e-mail inválido são recusados.
- [ ] Recarregar a página mantém as respostas. Um link com outro `?c=` começa vazio.
- [ ] Na revisão, sem marcar "Concordo" (LGPD), o envio não acontece e a página leva até o campo.
- [ ] "Enviar respostas" mostra a tela de sucesso e cria uma linha nova na planilha, com o cliente certo.
- [ ] Se `EMAIL_AVISO` estiver preenchido, o e-mail de aviso chega.
- [ ] "Enviar pelo WhatsApp" abre a conversa com o número da agência e o texto montado.
- [ ] "Copiar respostas" copia o texto.
- [ ] Com o `ENDPOINT` vazio, só aparecem WhatsApp e Copiar.
- [ ] Os cabeçalhos de segurança estão ativos. Rode `curl -sI https://briefing.chargeplus.com.br/` e confira `content-security-policy`, `x-frame-options` e `x-robots-tag`.
- [ ] `https://briefing.chargeplus.com.br/robots.txt` responde com `Disallow: /`.
- [ ] `README.md` e `apps-script.gs` respondem com 404 no domínio publicado.

## Privacidade

As respostas ficam no navegador da pessoa até o envio. Depois do envio, ficam só na planilha da agência. O consentimento `lgpd` é obrigatório para enviar. Se um cliente pedir para apagar os dados, remova a linha dele na planilha. Para limpar o rascunho do aparelho, basta apagar os dados do site no navegador.
