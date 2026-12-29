# Zupt — Plano do domínio zupz.com.br e do nome Zupz

> **Criado em 29/12/2026, a pedido do dono:** "Comprei um domínio para por no sistema, então pelo jeito teremos que usar subdomínios né, o domínio que comprei é zupz.com.br gostaria de um plano para deixar todos os subdomínios e domínios prontos prontos na vercel, também corrigir o nome no app pois vai mudar para zupz, mais tem que ser um plano sem chance de erros ok você vai me ensinar a fazer a ficar isso tudo funcional na vercel".
>
> **Quando começa:** só quando o dono mandar, por exemplo: "pode começar o plano do domínio com as recomendações". O Claude não começa sozinho.
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O que fica pronto:**
  - o app aberto pelo domínio do dono, `zupz.com.br`, na Vercel, com o banco de verdade, a caixinha "Não sou um robô" e o login (e-mail e Google) funcionando;
  - `www.zupz.com.br` levando para `zupz.com.br`;
  - o nome **Zupz** em tudo o que as pessoas veem: as telas, o app instalado, o logo, a foto do link, os e-mails e o SMS do login;
  - depois do teste no celular, e só quando o dono mandar, os links e os QR codes novos com o domínio.
- **O que não muda:**
  - o banco e os dados. No banco de verdade, mudam só a lista de endereços do login (Etapa 91), os textos dos e-mails e do SMS (Etapa 93) e o endereço principal do login (Etapa 94), sempre com a permissão do dono na hora. Nenhum dado é apagado nem renomeado;
  - os dois endereços de hoje (`zupt-bites-and-bills.lovable.app` e `zupt-bites-and-bills.vercel.app`) continuam no ar e funcionando, com os QR codes já impressos e os links já mandados;
  - as telas, as regras, o dinheiro, as cores, a fonte e o ícone do app (o Z);
  - os nomes de dentro, que ninguém de fora vê (seção 3).
- **Fora deste plano** (ideias para depois, na seção 12 da fonte da verdade):
  - subdomínios para as áreas, como `loja.zupz.com.br` (decisão DZ2);
  - um e-mail com o nome novo (por exemplo, `contato@zupz.com.br`), que pode ter custo;
  - tirar o app do Lovable.

## 2. Precisa de subdomínios? Não

O app já tem as cinco áreas num endereço só, separadas pelo caminho. Com o domínio, fica assim:

| Área                                          | Endereço                 |
| --------------------------------------------- | ------------------------ |
| Global e Cliente (Início, lojas, Termos)      | `zupz.com.br`            |
| Loja (Painel da loja)                         | `zupz.com.br/painel`     |
| Entregador                                    | `zupz.com.br/entregador` |
| ADM (Painel da Zupt, que vira Painel da Zupz) | `zupz.com.br/admin`      |

Por que não usar um subdomínio para cada área:

- para o celular, cada subdomínio é um endereço diferente: a pessoa entra na conta de novo, instala de novo e liga os avisos de novo em cada um;
- cada subdomínio é mais uma entrada no DNS, na caixinha "Não sou um robô" e na lista do login: mais lugares para errar.

O único subdomínio do plano é o `www`, e ele só leva para `zupz.com.br`. Se o dono quiser, depois, atalhos como `loja.zupz.com.br` levando para `zupz.com.br/painel`, é uma etapa pequena e separada (decisão DZ2).

## 3. O ponto de partida (29/12/2026)

O que o Claude conferiu no projeto, sem mudar nada:

| Assunto                      | Como está hoje                                                                                                                                                                                                                                                                                                            | O que muda com o domínio                                                                                                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Qual banco o app usa         | Escolhido pelo endereço aberto: só o do Lovable e o da Vercel usam o banco de verdade; qualquer outro usa o de teste (`src/lib/bancos.ts`; a página da loja, no servidor, faz a mesma escolha em `src/lib/link-da-loja.ts`)                                                                                               | `zupz.com.br` e `www.zupz.com.br` na lista do banco de verdade. **Sem isso, o domínio abriria com o banco de teste**, mostrando as lojas de exemplo                                                                              |
| A caixinha "Não sou um robô" | Só nos dois endereços de hoje (`src/lib/robots.ts`). No Cloudflare, a caixinha "Zupt" tem 2 dos 10 endereços que o plano grátis aceita                                                                                                                                                                                    | O domínio no app e no Cloudflare. No Cloudflare, basta `zupz.com.br`: pelas regras do Cloudflare, ele vale também para `www.zupz.com.br`. Ficam 3 de 10                                                                          |
| O login (e-mail e Google)    | Os dois bancos aceitam voltar para o Lovable, as prévias do Lovable, o computador de testes e a Vercel. O endereço principal do login é o do Lovable. A conta nova não precisa confirmar o e-mail                                                                                                                         | Acrescentar os dois endereços do domínio na lista, sem tirar nada. O Google não muda: ele volta primeiro para o Supabase. O endereço principal do login só muda com os links (Etapa 94)                                          |
| Links e QR codes             | A prévia do link no WhatsApp (foto e título) usa o endereço do Lovable (`src/lib/head.ts`). **Achado:** o link da loja (Compartilhar e Dados da loja) e o QR code do cartaz usam o endereço em que a loja abriu o Painel. Quem abre pela Vercel sai com o endereço da Vercel, que também funciona, com o banco de verdade | Na Etapa 94, só quando o dono mandar: tudo com o domínio, em qualquer endereço publicado. Os QR codes já impressos continuam funcionando, porque os endereços antigos continuam no ar                                            |
| O DNS do domínio             | O dono comprou `zupz.com.br`. Ainda não aponta para lugar nenhum do app                                                                                                                                                                                                                                                   | Duas entradas, no lugar onde o domínio foi comprado (Passo C), com os valores que a Vercel mostrar. O cadeado (https) vem sozinho, de graça                                                                                      |
| O nome "Zupt"                | Em mais de 200 lugares do app, mais o logo, a foto do link, o nome do app instalado, os e-mails do login (assuntos, textos e o nome de quem manda) e o SMS do código                                                                                                                                                      | "Zupz" em tudo o que as pessoas veem (Etapa 93)                                                                                                                                                                                  |
| Os nomes de dentro           | Os bancos (`zupt` e `zupt-teste`), a organização `zupt`, o repositório, os projetos no Lovable, na Vercel, no Cloudflare e no Google e os nomes guardados no celular de cada pessoa                                                                                                                                       | **Não mudam, de propósito.** Ninguém de fora vê. Trocar os nomes guardados no celular tiraria todo mundo da conta e esvaziaria as sacolas                                                                                        |
| O e-mail de contato          | O app mostra um e-mail de contato que é um Gmail, com "zupt" no nome                                                                                                                                                                                                                                                      | Continua o mesmo: um Gmail não troca de nome. Um e-mail com o nome novo (por exemplo, `contato@zupz.com.br`) é ideia para depois e pode ter custo                                                                                |
| Quem já usa o app            | A entrada de cada pessoa, o app instalado e os avisos com o app fechado ficam presos ao endereço onde foram feitos                                                                                                                                                                                                        | No domínio, cada pessoa entra de novo, instala de novo e liga os avisos de novo (seção 7). O app antigo continua funcionando                                                                                                     |
| Custos                       | O domínio já foi comprado. A Vercel está no plano grátis (Hobby). A caixinha do Cloudflare é grátis                                                                                                                                                                                                                       | Nenhum custo novo para pôr o domínio. Mas, pelas regras da Vercel, o plano grátis é para uso pessoal, sem negócio: com as lojas usando o domínio, a decisão D1 do plano da Vercel (o plano pago) precisa ser resolvida pelo dono |

## 4. As decisões do dono (com a minha recomendação)

O plano já está escrito com a recomendação. Se o dono concordar, basta dizer: **"pode começar o plano do domínio com as recomendações"**.

**Decidido em 29/12/2026:** o dono mandou começar com as recomendações ("Sim, pode começar o plano do domínio com as recomendações"). DZ1: `zupz.com.br` é o principal, e o `www.zupz.com.br` leva para ele. DZ2: sem subdomínios para as áreas. DZ3: o logo escrito "zupz", que ainda espera o "pode" do dono ao ver o desenho, na Etapa 93. DZ4: os links e os QR codes só na Etapa 94, quando o dono mandar. A D1 do plano da Vercel continua com o dono.

- **DZ1 — Qual é o endereço principal?**
  - **Recomendo:** `zupz.com.br` (sem www), com o `www.zupz.com.br` levando para ele. É o que o dono comprou e o que as pessoas vão digitar, e o link impresso no cartaz e o QR code ficam mais curtos, mais fáceis de ler pela câmera.
  - Outra opção: `www.zupz.com.br` como principal (a Vercel prefere essa forma, porque dá a ela mais controle do caminho). As duas funcionam, e quem digitar qualquer uma chega no app.
- **DZ2 — Subdomínios para as áreas?**
  - **Recomendo:** não, por agora (seção 2). Um endereço só, com as áreas pelo caminho.
  - Outra opção: atalhos depois, como `loja.zupz.com.br` levando para `zupz.com.br/painel`, numa etapa pequena e separada.
- **DZ3 — O logo com o nome novo?**
  - A regra do projeto diz que o logo não muda. Com o nome novo, o desenho "zupt" ficaria diferente do nome do app.
  - **Recomendo:** o logo escrito "zupz", no mesmo traço, nas mesmas cores e do mesmo jeito: só a última letra muda, de "t" para "z". O ícone do app (o Z) continua igual. O Claude mostra o desenho antes de pôr no app e só segue com o "pode" do dono. A exceção à regra fica anotada na seção 13 da fonte da verdade.
  - Outra opção: manter o desenho "zupt" (não recomendo: o nome e o logo ficariam diferentes).
- **DZ4 — Quando os links e os QR codes passam a usar o domínio?**
  - **Recomendo:** só depois do teste no celular no domínio, quando o dono mandar (Etapa 94). Até lá, os links e os QR codes continuam como hoje.
- **A decisão D1 do plano da Vercel (o plano pago), que continua aberta:** o domínio funciona no plano grátis, mas o grátis é para uso pessoal. Recomendo resolver a D1 antes de divulgar o domínio para as lojas. Nada é contratado sem o dono.

## 5. Como as etapas andam

- **Começa só quando o dono mandar.** Partes só o dono pode fazer (o Cloudflare, a Vercel, o DNS, publicar e dar as permissões). Cada parte do dono vai **um passo de cada vez, com o link**, e o Claude confere o print antes do próximo passo.
- **A ordem é a proteção.** O app (Etapa 90), a caixinha (Passo A) e o login (Etapa 91) ficam prontos **antes** de o domínio apontar para a Vercel (Passos B e C). Assim, desde o primeiro minuto em que o domínio abrir, ele já usa o banco de verdade, com a caixinha e o login funcionando. Ninguém fica trancado do lado de fora, e nenhuma loja de exemplo aparece.
- **Só o que está neste plano.** Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e **não é feita**.
- **Cada etapa de código:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `etapa-N`;
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando, e a verificação do código sem erro novo;
     - a montagem para a Vercel também passando;
     - o app aberto no navegador, no banco de teste, no celular de 390 px e no de 320 px;
     - **as conferências de sempre, para nada quebrar em outro lugar** (regra 9 do dono): um pedido do começo ao fim, o "Peguei o pedido" ao mesmo tempo, a retirada e o "Cheguei", a impressora e o "Aceitar pedidos automático", o bloqueio de cliente, a busca e a sacola, o perfil do entregador e a tela da entrega;
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Publicar é sempre do dono:** no Lovable (Publish → Update) e, na Vercel, com a autorização dele, o Claude leva a `main` para a cópia `producao` (decisão D3 do plano da Vercel).
- **Sem pedir o teste no celular a cada etapa** (regra 10 do dono): o que só dá para ver no celular vai para a lista do [`teste-no-celular.md`](teste-no-celular.md).
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica;
  - o banco de verdade só muda com a permissão do dono na hora, e só no que está escrito aqui;
  - nenhum pedido de verdade e nenhuma entrada em conta de verdade nos endereços publicados;
  - nenhuma chave secreta no app, no GitHub, na Vercel ou no chat. O Claude nunca pede para o dono colar uma chave;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).
- **Botões que o dono não aperta:**
  - na Vercel: "Buy" (comprar), "Transfer" (transferir), nada de "Nameservers" ou "Vercel DNS", "Upgrade" e os outros do plano pago;
  - no Cloudflare: "Delete" e a parte "Widget Keys" (nem abrir, nem mandar print);
  - onde o domínio foi comprado: os "servidores DNS" (DNS servers) e as entradas de e-mail (MX e TXT) não mudam.

## 6. As etapas

### Etapa 90 — O app pronto para o domínio (Claude, sem mudar banco nem tela)

- [x] `zupz.com.br` e `www.zupz.com.br` na lista do banco de verdade (`src/lib/bancos.ts`), **depois** dos dois endereços de hoje. O primeiro da lista continua o do Lovable: a prévia do link não muda até a Etapa 94.
- [x] Os dois na caixinha "Não sou um robô" (`src/lib/robots.ts`).
- [x] Testes novos: os dois endereços do domínio usam o banco de verdade, também na página da loja montada no servidor; endereços parecidos (por exemplo, `zupz.com.br.outro.com` e `outrozupz.com.br`) e as prévias continuam no banco de teste; a caixinha aparece nos dois; a prévia do link continua com o Lovable.
- [x] As duas montagens e as conferências de sempre.
- [x] Juntar na `main`. O dono publica no Lovable e autoriza a Vercel.
- **Enquanto o domínio não aponta para a Vercel (Passos B e C), esta etapa não muda nada para ninguém.**

### Passo A — O domínio na caixinha "Não sou um robô" (só o dono, no Cloudflare)

1. Entrar em https://dash.cloudflare.com/?to=/:account/turnstile, na conta do Zupt (a mesma da Etapa 87).
2. Nos três pontinhos da caixinha **"Zupt"**, tocar em **"Edit Widget"**.
3. Em **"Hostname Management"**, digitar `zupz.com.br` (sem `https://` e sem `www`) e tocar em **"Add zupz.com.br as a custom hostname"**. Pelas regras do Cloudflare, ele vale também para `www.zupz.com.br`.
4. Salvar e mandar o print da mensagem de salvo. Ficam 3 de 10 endereços.

### Etapa 91 — O domínio na lista do login (Claude; banco de teste e, com a permissão do dono na hora, o de verdade)

- [x] Antes de cada mudança, conferir o nome do projeto e a organização "zupt".
- [x] No banco de teste: acrescentar `https://zupz.com.br/**` e `https://www.zupz.com.br/**` na lista do login, e ler de volta.
- [x] No banco de verdade, **só com a permissão do dono na hora**: o mesmo, guardando antes como estava e conferindo depois que só a lista mudou. Nada sai da lista, e nenhum dado muda.
- [x] O endereço principal do login continua o do Lovable, até a Etapa 94.
- [x] Anotar em `supabase/auth/enderecos-do-login.json`, no checklist e na fonte da verdade.

### Passo B — O domínio na Vercel (só o dono)

> **Como foi feito (29/12/2026):** a tela certa é https://vercel.com/zuptbr-code/zupt-bites-and-bills/settings/domains (o nome da conta na Vercel é `zuptbr-code`; os links com outro nome dão erro). Na tela do projeto, "Add Custom Domain" abre uma busca para **comprar** domínio: o certo é "Connect an existing domain". Ao adicionar `zupz.com.br`, a Vercel pôs sozinha o `www` como principal; o dono corrigiu na hora, em "Edit" de cada um (primeiro `zupz.com.br` em "Connect to an environment" → "Production"; depois `www.zupz.com.br` em "Redirect to Another Domain" → "308 Permanent Redirect" → `zupz.com.br`).

1. Entrar em https://vercel.com/dashboard e tocar no **nome** do projeto `zupt-bites-and-bills` (no nome, não no endereço cinza, que abre o app).
2. Tocar em **"Find"**, digitar `Domains` e abrir a tela de domínios do projeto.
3. Tocar em **"Add Domain"** e digitar `zupz.com.br`.
4. A Vercel oferece pôr também o `www`. Escolher a opção em que **`zupz.com.br` é o principal** e o `www.zupz.com.br` leva para ele (decisão DZ1), no ambiente **Production**. **Antes de confirmar, mandar o print:** o Claude confere.
5. A Vercel mostra os dois endereços com o aviso **"Invalid Configuration"** e as duas entradas que faltam no DNS: uma do tipo **A**, para `zupz.com.br`, e uma do tipo **CNAME**, para `www`. É normal: falta o Passo C. Mandar o print dessa tela: o Claude confere e escreve os valores certinhos para o Passo C.

- Se a Vercel pedir uma terceira entrada (do tipo **TXT**, para provar que o domínio é do dono), o Claude explica pelo print.
- Até o Passo C, nada muda para ninguém: o domínio ainda não aponta para a Vercel.

### Passo C — As duas entradas do DNS (só o dono, onde o domínio foi comprado)

> **Os valores que a Vercel pediu (29/12/2026, tela Domains → "1 issue" → "DNS Records"):**
>
> | Tipo  | Nome                      | Valor                                                                                          |
> | ----- | ------------------------- | ---------------------------------------------------------------------------------------------- |
> | A     | vazio (a Vercel mostra @) | `216.198.79.1`                                                                                 |
> | CNAME | `www`                     | `42297b7fff6b7dff.vercel-dns-017.com` (copiado pelo botão ⧉ da Vercel e conferido com o print) |
>
> O domínio foi comprado no **registro.br** (o dono disse em 29/12/2026).
>
> No registro.br, as entradas ficam em "Configurar zona DNS", no **modo avançado** (o dono ligou o modo avançado em 29/12/2026; a zona estava vazia, sem entradas antigas). O registro.br não aceita o `@`: o nome da entrada A fica vazio.

Todo domínio `.com.br` é registrado no registro.br, mas as entradas do DNS podem ficar no próprio registro.br ou na empresa onde o domínio foi comprado (por exemplo, Hostinger, Locaweb, HostGator ou GoDaddy). **O dono diz onde comprou**, e o Claude manda o caminho daquela tela.

Se foi direto no registro.br:

1. Entrar em https://registro.br/painel/ com a conta do registro.br e tocar em `zupz.com.br`.
2. Na parte **DNS**, abrir a edição da zona. Se ela estiver no **modo básico**, passar para o **modo avançado** e esperar os minutos que a tela pedir.
3. **"Nova entrada"**: tipo **A**, nome **vazio**, e o valor da entrada A que a Vercel mostrou.
4. **"Nova entrada"**: tipo **CNAME**, nome **www**, e o valor da entrada CNAME que a Vercel mostrou.
5. **Antes de salvar, mandar o print:** o Claude confere letra por letra. Só então salvar.

- Se já existir alguma entrada antiga do tipo A, AAAA ou CNAME `www`, o Claude diz pelo print o que fazer com ela.
- Os "servidores DNS" (DNS servers) e as entradas de e-mail (MX e TXT) não mudam.

Depois, em qualquer lugar onde o domínio foi comprado:

6. Esperar a Vercel mostrar **"Valid Configuration"** nos dois endereços. Pode levar de alguns minutos a algumas horas (às vezes, até um dia). O cadeado (https) vem sozinho, sem pagar nada.
7. Mandar o print para o Claude.

### Etapa 92 — A conferência no domínio (Claude, só olhando; inclui a Etapa 88 do plano da Vercel)

Sem entrar em conta de verdade e sem fazer pedido:

- [x] O computador do Claude precisa alcançar o domínio e a caixinha do Cloudflare: o Claude pede, e o dono aprova uma janelinha. (Feito em 29/12/2026: o dono aprovou.)
- [x] `zupz.com.br` abre com o cadeado, e `www.zupz.com.br` leva para `zupz.com.br`, mantendo o resto do endereço (por exemplo, `/painel`). (Conferido em 29/12/2026: a Vercel mostra o sinal azul nos dois; `www` → 308 → `zupz.com.br` em `/`, `/painel`, `/entregador/entrar`, `/admin/entrar` e num endereço de loja com `?x=1`.)
- [x] As telas das cinco áreas abrem sem erro: Início, a página de uma loja, Sobre a loja, os três Entrar (cliente, loja e entregador) e o Painel da Zupt. (Cada tela passou sem erro no navegador automático do Claude. No começo, alguns arquivos falharam por causa do computador do Claude, não do app: o domínio novo ainda se espalhando pela internet e a proteção contra robôs da Vercel barrando o navegador automático. Os mesmos arquivos abriram normalmente em seguida, e a conferência repetida passou sem erro.)
- [x] O banco de verdade, só lendo: as lojas de verdade aparecem, sem as lojas de exemplo.
- [x] A caixinha "Não sou um robô" aparece nas telas de Entrar. (O app pede a caixinha ao Cloudflare nos três Entrar, e não apareceu o erro 110200, o de domínio fora da lista da caixinha. A caixinha passando de verdade fica para o teste no celular, itens D3 e D8.)
- [x] As 15 fotos, o app instalável e o arquivo dos avisos abrem. (Nos três endereços. O app instalável começa no próprio endereço: instalado pelo domínio, abre no domínio.)
- [x] Os dois endereços de hoje continuam iguais, sem erro. (Lovable: 41 de 41. Vercel: as 15 fotos, o app instalável e o arquivo dos avisos abrem, e ela serve a mesma montagem do domínio; a conferência completa no navegador tinha passado nela hoje, depois de a Etapa 91 ser publicada, com 41 de 41 e esta mesma montagem. Agora, a proteção contra robôs da Vercel, a "Vercel Security Checkpoint", barra o navegador automático do Claude, que fez muitas conferências seguidas; o navegador de uma pessoa passa por ela sozinho, e o dono abriu o domínio normalmente no celular.)
- [x] A conferência da Etapa 88 do plano da Vercel, feita junto, no endereço da Vercel. (Rapidez, medida do computador do Claude: a primeira resposta do Início e de uma loja ficou entre 0,26 e 0,50 segundo nos três endereços, parecida.)
- [x] A lista do teste no celular ganha os itens do domínio: entrar com e-mail e com Google, trocar a senha, um pedido de teste do começo ao fim, os avisos com o app fechado e instalar o app. (Parte D do [`teste-no-celular.md`](teste-no-celular.md), que vale também para o endereço da Vercel.)
- Nada é divulgado ainda.

### Etapa 93 — O nome Zupz (Claude; no banco, só os textos do login, com a permissão do dono na hora)

Antes de mudar qualquer coisa, o Claude mostra ao dono o desenho do logo "zupz" e a nova foto do link (decisão DZ3), e só segue com o "pode".

- [x] "Zupz" em todo texto que as pessoas veem: o nome do app instalado ("Zupz" e "Zupz Entregador"), os títulos das páginas, o Início, os Termos e a Privacidade, as mensagens das telas, o cartaz ("Peça pelo Zupz"), a impressão da loja ("Obrigado por pedir pelo Zupz!"), os avisos do celular, o "Baixe o app", o Painel da Zupz e a cópia de segurança.
  - Feito em 29/12/2026 (branch `etapa-93`): 229 textos em 96 arquivos do app, trocados só dentro dos textos (nunca nos nomes de dentro do código), mais o nome do app instalado nos dois arquivos do app e o título do aviso do celular.
  - Os arquivos que o dono baixa passam a começar com `zupz-`: a cópia de segurança (`zupz-copia-…json`) e as planilhas (`zupz-pedidos-…`, `zupz-comissoes-…` e `zupz-lancamentos-…`).
- [x] O logo escrito "zupz" e a nova foto do link no WhatsApp. O ícone do app (o Z) não muda.
  - O desenho A, aprovado pelo dono ao ver o desenho ("Sim, pode seguir com os dois z com o risco rosa", 29/12/2026): o mesmo traço, as mesmas cores e o mesmo tamanho; só a última letra mudou, para um "z" igual ao primeiro, com o risco rosa. O ícone do app (o Z) não mudou.
  - A foto nova do link está num arquivo de nome novo (`public/zupz-link.png`, 1200 × 630), para o WhatsApp não reaproveitar a foto antiga que ele guarda. O endereço da foto continua o do Lovable até a Etapa 94; por isso, o Lovable é publicado antes da Vercel.
- [x] Os assuntos e os textos dos e-mails do login, o nome de quem manda os e-mails e o texto do SMS do código: no banco de teste e, **com a permissão do dono na hora**, no de verdade. Os textos antigos ficam guardados em `supabase/auth`, para poder voltar. Nenhum dado muda.
  - Banco de teste (29/12/2026, conferidos o nome e a organização "zupt"): o texto do SMS do código passou a "Zupz: o seu código é …". Os e-mails de lá não mudam: o banco de teste não tem e-mail próprio, e sem ele o Supabase não deixa mudar os textos (respondeu que precisa do e-mail próprio ou do plano pago); eles continuam os do Supabase, em inglês e sem o nome do app. Nada mais mudou (o endereço principal e a lista do login conferidos, iguais).
  - Os textos de antes, lidos dos dois bancos, estão em `supabase/auth/textos-antes-da-etapa-93.json`; os novos, em `supabase/auth/textos-dos-emails.json`.
  - Banco de verdade (29/12/2026), com a permissão do dono na hora ("Sim, pode colocar no banco de verdade"), conferidos antes o nome "zupt", a organização e que os textos de lá eram iguais aos guardados: o nome de quem manda os e-mails ("Zupt" → "Zupz"), os 4 assuntos, os 4 textos e o texto do SMS. Conferido depois, lendo: os 10 textos certos; o endereço principal, a lista do login e o e-mail próprio iguais a antes. Nenhum dado mudou.
- [x] Continuam com "zupt", de propósito: os nomes de dentro e o e-mail de contato (seção 3).
  - Também ficam como estão: o que o celular guarda (as chaves `zupt:…`, para ninguém sair da conta nem perder a sacola), as tabelas e funções do banco, a chave Pix de exemplo e o nome da conta de dono de exemplo no banco de teste ("Dono da Zupt", que é dado do banco de teste).
- [x] Um teste novo procura "Zupt" nos textos das telas: não pode sobrar nenhum. Os testes que conferem textos passam a esperar "Zupz".
  - `src/test/nome-zupz.test.ts` (7 testes): nenhum texto das telas diz "Zupt"; o nome do app instalado; o título do aviso do celular; o logo; a foto do link; os nomes dos arquivos baixados; e os nomes de dentro que continuam "zupt". 28 arquivos de teste passaram a esperar "Zupz". Testes: 1199 passando.
- [x] As duas montagens, as conferências de sempre, 390 px e 320 px.
  - As duas montagens passaram (a do Lovable e a da Vercel), e a verificação do código sem erro novo.
  - 23 telas abertas em 390 px e em 320 px, no banco de teste: todas com "Zupz" no título, o logo novo onde ele aparece, nada saindo da tela, nenhum "Zupt" e nenhum erro.
  - As 24 conferências de sempre, no banco de teste (o pedido do começo ao fim, a retirada, a impressora, o entregador, o bloqueio, a cópia de segurança e o resto): 412 passos certos, nenhuma falha. Os roteiros que procuravam o nome antigo na tela passaram a procurar "Zupz".
  - A montagem da Vercel aberta no computador, no banco de teste: as cinco áreas, 61 passos certos, nenhuma falha.
- [ ] Juntar na `main`. O dono publica no Lovable e autoriza a Vercel.
  - Juntado na `main` em 29/12/2026, com os testes e as montagens passando. Falta o dono publicar no Lovable (primeiro, porque a foto do link mora lá até a Etapa 94) e autorizar a Vercel.
- **Passo do dono, se ele quiser, depois:** o nome do app na tela do "Entrar com Google", no Google Cloud. O Claude manda o link e o caminho. Se o Google pedir verificação, o dono não continua e manda o print.
- Quem já instalou o app pode continuar vendo "Zupt" embaixo do ícone por um tempo. Instalando pelo domínio, já vem "Zupz".

### Etapa 94 — Os links e os QR codes com o domínio (só quando o dono mandar, decisão DZ4)

Fica parada até o dono mandar, depois do teste no celular no domínio. Se este plano for aprovado, ela fica no lugar da Etapa 89 do plano da Vercel (os links vão para o domínio, não para o endereço da Vercel).

- [ ] `zupz.com.br` passa a ser o primeiro da lista: a prévia do link no WhatsApp (foto e título) usa o domínio.
- [ ] O link da loja (Compartilhar e Dados da loja) e o QR code do cartaz saem sempre com o domínio, em qualquer endereço publicado em que a loja abrir o Painel (corrige o achado da seção 3). No computador de testes e nas prévias, continuam com o próprio endereço.
- [ ] O endereço principal do login passa a ser `https://zupz.com.br`: no banco de teste e, com a permissão do dono na hora, no de verdade.
- [ ] Os endereços antigos continuam no ar: os QR codes já impressos e os links já mandados continuam funcionando.
- [ ] Testes, as duas montagens e as conferências de sempre. O dono publica nos dois.
- [ ] O Claude escreve a mensagem pronta para o dono mandar às lojas e aos entregadores (seção 7).

## 7. O que muda para quem já usa o app

- **Nada quebra.** Quem continuar no endereço antigo continua usando normalmente, com o banco de verdade.
- **Para passar para o domínio,** a pessoa abre `zupz.com.br`, entra na conta de novo, instala o app de novo e liga os avisos de novo.
- **Antes de apagar o app antigo do celular, desligar os avisos nele.** Senão, o celular pode receber o mesmo aviso duas vezes, um de cada app.
- O dono decide quando avisar as lojas e os entregadores. O Claude escreve a mensagem pronta na Etapa 94.

## 8. Voltar atrás (se algo der errado)

| O que foi feito                            | Como voltar                                                                                                                                                       |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uma mudança de código publicada na Vercel  | O dono aperta **Instant Rollback** na página do projeto (volta na hora). Depois, o Claude desfaz a mudança na `main` com uma mudança nova, sem apagar o histórico |
| Uma mudança de código publicada no Lovable | O Claude desfaz a mudança na `main` com uma mudança nova, e o dono publica de novo                                                                                |
| As entradas do DNS                         | Apagar as duas entradas onde o domínio foi comprado: o domínio para de abrir o app, e os endereços antigos não mudam                                              |
| O domínio na Vercel                        | Tirar o domínio do projeto na Vercel, com o Claude guiando pelo print                                                                                             |
| A lista do login e a caixinha              | Só ganharam endereços. Ficar com eles não atrapalha nada                                                                                                          |
| Os textos dos e-mails e do SMS             | Os textos antigos ficam guardados em `supabase/auth`, para pôr de volta                                                                                           |

## 9. O que depende do dono (fora do código)

- Mandar começar (com as recomendações, ou outras escolhas para DZ1 a DZ4).
- Dizer onde comprou o domínio, para o Passo C.
- Os Passos A, B e C.
- As permissões do banco de verdade, na hora (Etapas 91, 93 e 94).
- Publicar no Lovable e autorizar a Vercel, a cada etapa de código.
- Aprovar o desenho do logo novo (DZ3).
- A decisão D1 do plano da Vercel, antes de divulgar o domínio para as lojas.
- O teste no celular, no fim, como o dono pediu.

## 10. Registro deste plano

| Data       | O que mudou                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 29/12/2026 | Plano escrito a pedido do dono. Espera o dono mandar começar e as decisões DZ1 a DZ4. Nada mudou no app, nos bancos, na Vercel, no Cloudflare nem no DNS.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 29/12/2026 | O dono mandou começar, com as recomendações ("Sim, pode começar o plano do domínio com as recomendações"). DZ1 a DZ4 decididas (seção 4); o desenho do logo (DZ3) ainda espera o "pode" do dono, na Etapa 93.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 29/12/2026 | Etapa 90 feita (branch `etapa-90`): `zupz.com.br` e `www.zupz.com.br` usam o banco de verdade e mostram a caixinha "Não sou um robô" (`src/lib/bancos.ts` e `src/lib/robots.ts`), depois dos dois endereços de hoje; o primeiro continua o do Lovable. Testes: 1192 passando (7 novos, em `src/test/dominio.test.ts`), as duas montagens e as conferências de sempre (25 roteiros, nenhuma falha; a montagem da Vercel, 61 de 61). Conferido também, só lendo, a montagem da Vercel aberta no computador do Claude como se fosse o domínio: com `zupz.com.br` e com `www.zupz.com.br`, as telas das cinco áreas abrem sem erro, com as lojas de verdade e as fotos, e o app pede a caixinha nas três telas de Entrar (41 de 41 em cada um); um endereço fora do domínio (`loja.zupz.com.br`) fica no banco de teste, sem a caixinha, como deve. Nada muda para ninguém enquanto o domínio não aponta para a Vercel. Falta o dono publicar no Lovable e autorizar a Vercel, antes do Passo C. (fonte da verdade 7.192) |
| 29/12/2026 | Passo A feito pelo dono: `zupz.com.br` na caixinha "Zupt" do Turnstile, no Cloudflare ("Successfully updated site settings for Zupt"; 3 de 10 endereços). Etapa 91 começada (branch `etapa-91`): no banco de teste, conferidos o nome e a organização "zupt", e acrescentados `https://zupz.com.br/**` e `https://www.zupz.com.br/**` na lista do login; lido de volta, só esse campo mudou (o endereço principal do login continua o do Lovable). O banco de verdade espera a permissão do dono na hora.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 29/12/2026 | Etapa 91 feita, com a permissão do dono na hora para o banco de verdade ("Sim, pode colocar no banco de verdade"): conferidos o nome e a organização "zupt", guardado antes como estava, e acrescentados `https://zupz.com.br/**` e `https://www.zupz.com.br/**` na lista do login; lido de volta, só a lista mudou, nada saiu dela, e as listas dos dois bancos ficaram iguais. O endereço principal do login continua o do Lovable. Conferido também, só lendo: o login dos dois bancos responde normal, e, no banco de teste, um link de e-mail vencido volta para `zupz.com.br` e `www.zupz.com.br`, os dois endereços de antes continuam aceitos, e `loja.zupz.com.br`, um endereço parecido e o domínio sem o cadeado (`http://`) voltam para o endereço do Lovable, como deve. Nenhum dado mudou. (fonte da verdade 7.193)                                                                                                                                                                                     |
| 29/12/2026 | Etapas 90 e 91 publicadas nos dois endereços, com a autorização do dono: no Lovable ("Publiquei, pode conferir") e na Vercel ("Sim, pode atualizar a Vercel"; o Claude levou a `main` para a cópia `producao`, e a Vercel publicou sozinha em menos de 1 minuto). Conferido só lendo, sem entrar em conta e sem pedido, nos dois endereços (41 de 41 em cada um): a versão nova está no ar; as telas das áreas abrem sem erro, com as fotos e o banco de verdade, sem as lojas de exemplo; o app pede a caixinha "Não sou um robô" nas três telas de Entrar; a página de uma loja de verdade tem o mesmo título nos dois; os ícones, o manifesto e o `sw.js` abrem. Desta vez, a proteção contra robôs da Vercel deixou o navegador automático passar. A caixinha não desenha no computador do Claude porque a rede dele não alcança o Cloudflare; por isso a conferência olha se o app pede a caixinha. O próximo passo é o Passo B.                                                                                 |
| 29/12/2026 | Passo B feito pelo dono, com o Claude conferindo cada print: `zupz.com.br` em Production e `www.zupz.com.br` levando para ele (308, permanente), como na DZ1; a Vercel tinha escolhido sozinha o `www` como principal, e foi corrigido antes de qualquer mudança no DNS, sem afetar ninguém. Os dois mostram "1 issue" até o Passo C. Os links diretos da Vercel com o nome `zuptbr-codes-projects` deram erro; o nome certo da conta é `zuptbr-code`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 29/12/2026 | Passo C feito pelo dono no registro.br, com o Claude conferindo cada print antes de salvar: no modo avançado ("Configurar zona DNS"), a entrada **A** (nome vazio → `zupz.com.br`, `216.198.79.1`) e a entrada **CNAME** (`www.zupz.com.br` → `42297b7fff6b7dff.vercel-dns-017.com`), as duas salvas. A zona estava vazia; nenhuma entrada antiga, de e-mail ou de servidores DNS foi mexida. Com a aprovação do dono na janelinha, o computador do Claude passou a alcançar `zupz.com.br`, `www.zupz.com.br` e `challenges.cloudflare.com` (primeiro item da Etapa 92). Logo depois de salvar, o domínio ainda não abria: falta o registro.br publicar as entradas e a Vercel mostrar "Valid Configuration".                                                                                                                                                                                                                                                                                                         |
| 29/12/2026 | Etapa 92 feita (branch `etapa-92`), só olhando, sem entrar em conta e sem pedido: o registro.br publicou as entradas por volta das 06:56 (horário de Brasília), a Vercel mostrou o sinal azul nos três endereços, e o dono abriu `zupz.com.br` no celular ("Deu certo"). Conferidos no domínio: o cadeado, o `www` levando para `zupz.com.br` com o resto do endereço, as telas das cinco áreas, o banco de verdade sem as lojas de exemplo, a caixinha nos três Entrar (sem o erro 110200), as 15 fotos, o app instalável e o arquivo dos avisos; o domínio serve a mesma montagem da Vercel. O Lovable passou 41 de 41. A proteção contra robôs da Vercel ("Vercel Security Checkpoint") passou a barrar o navegador automático do Claude depois de muitas conferências seguidas; o navegador de uma pessoa passa por ela sozinho. A lista do teste no celular ganhou a parte D. Nada mudou no app nem nos bancos, e nada foi divulgado.                                                                            |
| 29/12/2026 | Etapa 93 feita (branch `etapa-93`), com a ordem do dono ("Sim, pode começar a Etapa 93") e o logo aprovado ao ver o desenho ("Sim, pode seguir com os dois z com o risco rosa"): o nome Zupz em tudo o que as pessoas veem (229 textos, o app instalado "Zupz" e "Zupz Entregador", o aviso do celular e os arquivos baixados com `zupz-`), o logo "zupz", a foto nova do link (`zupz-link.png`) e um teste novo que não deixa sobrar "Zupt" nas telas. No banco de teste, conferidos o nome e a organização "zupt": só o texto do SMS mudou (os e-mails de lá não mudam sem e-mail próprio); os textos de antes ficaram em `supabase/auth/textos-antes-da-etapa-93.json`. Testes: 1199 passando. As duas montagens, 23 telas em 390 px e 320 px, as 24 conferências de sempre (412 passos) e as cinco áreas na montagem da Vercel (61 passos) passaram, sem nenhuma falha. Falta: a permissão do dono na hora para os textos do login no banco de verdade; depois, o dono publica no Lovable e autoriza a Vercel.    |
| 29/12/2026 | Etapa 93, banco de verdade: com a permissão do dono na hora ("Sim, pode colocar no banco de verdade"), conferidos antes o nome "zupt", a organização e que os textos de lá eram os guardados em `supabase/auth/textos-antes-da-etapa-93.json`, mudaram o nome de quem manda os e-mails (Zupz), os 4 assuntos, os 4 textos e o texto do SMS. Conferido depois, lendo: os 10 textos certos e o resto igual (endereço principal, lista do login e e-mail próprio). Nenhum dado mudou. Falta o dono publicar no Lovable e autorizar a Vercel.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
