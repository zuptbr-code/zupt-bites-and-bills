# Zupt — Plano da Vercel (o app publicado também na Vercel)

> **Criado em 29/12/2026, a pedido do dono:** "Sim, pode escrever o plano da Vercel". Antes, o dono perguntou se podia pedir ao Lovable uma análise para "publicar este aplicativo na Vercel, mantendo o banco de dados atual e todas as funcionalidades". O Claude fez a análise no projeto, sem mudar nada, e o dono pediu o plano.
>
> **Quando começa:** só quando o dono mandar, por exemplo: "pode começar o plano da Vercel com a recomendação". O Claude não começa sozinho.
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O que fica pronto:** o mesmo app, com o mesmo banco de verdade, aberto também por um endereço da Vercel. O endereço do Lovable continua funcionando o tempo todo, porque os cartazes com QR code já impressos usam ele.
- **O que não muda:**
  - o banco de verdade e os dados: nenhuma tabela e nenhum dado muda. A única mudança no Supabase é acrescentar o endereço novo na lista de endereços que o login aceita (seção 5, Etapa 87);
  - as funções do banco ("pedido" e "avisos") e as chaves secretas, que continuam só no Supabase;
  - o Lovable: o projeto continua lá, ligado ao mesmo GitHub, e o endereço do Lovable continua publicado;
  - as telas, as regras, o dinheiro, as cores, a fonte e o logo.
- **Fora deste plano:**
  - um endereço próprio (por exemplo, um ".com.br"). É outra ideia, para depois;
  - tirar o app do Lovable. Este plano só **acrescenta** a Vercel;
  - trocar o endereço dos links e dos QR codes para o da Vercel. Isso só acontece na Etapa 89, e só se o dono mandar (decisão D4).

## 2. Como as etapas andam

- **Começa só quando o dono mandar.** Diferente dos outros planos, este não roda inteiro sozinho: algumas partes só o dono pode fazer (criar a conta na Vercel, pagar o plano, apertar o botão de publicar). Cada etapa diz quando espera o dono.
- **Só o que está neste plano.** Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e **não é feita**.
- **Cada etapa de código:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `etapa-N`;
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando, e a verificação do código sem erro novo;
     - **a montagem para a Vercel também passando**, com as telas abrindo nela (Início, Entrar do Painel da loja, Entrar do entregador e a página de uma loja);
     - o app aberto no navegador, no banco de teste, no celular de 390 px e no de 320 px;
     - **as conferências de sempre, para nada quebrar em outro lugar** (regra 9 do dono): um pedido do começo ao fim, o "Peguei o pedido" ao mesmo tempo, a retirada e o "Cheguei", a impressora e o "Aceitar pedidos automático", o bloqueio de cliente, a busca e a sacola, o perfil do entregador e a tela da entrega;
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Sem pedir o teste no celular a cada etapa** (regra 10 do dono): o que só dá para ver no celular vai para a lista do [`teste-no-celular.md`](teste-no-celular.md), para o teste final.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica: nem no Lovable, nem na Vercel. Quem aperta o botão de publicar é sempre o dono;
  - o banco de verdade só muda com a permissão do dono na hora, e só na Etapa 87, só a lista de endereços do login;
  - nenhum pedido de verdade é feito no endereço publicado, em nenhum dos dois;
  - nenhuma chave secreta no app, no GitHub, na Vercel ou no chat. O Claude nunca pede para o dono colar uma chave;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 3. O ponto de partida (29/12/2026)

O que o Claude conferiu no projeto, sem mudar nada:

| Assunto                          | Como está hoje                                                                                                                                                                                                                                   | O que precisa para a Vercel                                                                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A montagem do site               | Feita para a hospedagem do Lovable (Cloudflare). A mesma ferramenta também monta para a Vercel: o Claude testou em 29/12/2026, a montagem passou e as telas abriram (Início, os dois Entrar e a página de uma loja)                              | Um arquivo pequeno de configuração da Vercel no projeto (`vercel.json`), dizendo para montar para a Vercel e rodar em São Paulo, perto do banco. O Lovable não usa esse arquivo |
| Qual banco o app usa             | Escolhido pelo endereço aberto: só `zupt-bites-and-bills.lovable.app` usa o banco de verdade. Qualquer outro endereço usa o banco de teste (`src/lib/bancos.ts`). A página da loja, no servidor, faz a mesma escolha (`src/lib/link-da-loja.ts`) | Pôr o endereço da Vercel na lista do banco de verdade. **Até isso ser feito, a Vercel usa o banco de teste**, o que é seguro: nenhum pedido de verdade vai para o lugar errado  |
| A caixinha "Não sou um robô"     | Ligada no banco de verdade desde 22/12/2026 (Cloudflare Turnstile), só no endereço do Lovable (`src/lib/robots.ts`)                                                                                                                              | O endereço novo no Turnstile (o dono, no Cloudflare) **e** no app. Sem os dois, ninguém consegue entrar, criar conta ou trocar a senha no endereço novo                         |
| O login (e-mail e Google)        | O banco de verdade aceita voltar para o endereço do Lovable, para os endereços de prévia do Lovable e para o computador de quem programa                                                                                                         | Acrescentar o endereço da Vercel nessa lista. O Google não muda: ele volta primeiro para o Supabase                                                                             |
| As fotos do app                  | A foto do Início, as fotos de exemplo e as do cardápio de exemplo (15 fotos em `src/assets`) ficam guardadas na hospedagem do Lovable e só abrem por ela                                                                                         | Trazer as 15 fotos para dentro do projeto, sem mudar nenhuma. As fotos que as lojas sobem ficam no Supabase e já funcionam em qualquer endereço                                 |
| Links, QR codes e prévia do link | O link da loja, o cartaz com QR code e a foto que aparece ao mandar o link no WhatsApp usam o endereço do Lovable (`src/lib/head.ts`)                                                                                                            | Nada, enquanto o endereço do Lovable continuar no ar. Trocar para o da Vercel só na Etapa 89, se o dono mandar                                                                  |
| Variáveis da Vercel              | O endereço do banco e as chaves públicas já estão dentro do app. As chaves secretas ficam só no Supabase                                                                                                                                         | **Nenhuma variável precisa ser digitada na Vercel.** O jeito de montar vai no `vercel.json`, no projeto                                                                         |
| As funções do banco              | "pedido" e "avisos" rodam no Supabase e aceitam chamadas de qualquer endereço                                                                                                                                                                    | Nada                                                                                                                                                                            |
| Quem já usa o app                | A entrada de cada pessoa, os avisos com o app fechado e o app instalado na tela do celular ficam presos ao endereço onde foram feitos                                                                                                            | No endereço novo, cada pessoa entra de novo, liga os avisos de novo e instala de novo. Por isso o endereço do Lovable continua no ar                                            |
| Publicar                         | O dono publica no Lovable (Publish → Update)                                                                                                                                                                                                     | Na Vercel, publicar também é um botão do dono (decisão D3). Cada mudança juntada na `main` vira só uma prévia na Vercel, com o banco de teste, até o dono apertar o botão       |

## 4. As decisões do dono (com a minha recomendação)

O plano já está escrito com a recomendação. Se o dono concordar, basta dizer: **"pode começar o plano da Vercel com a recomendação"**.

- **D1 — Qual plano da Vercel?**
  - **Recomendo:** o plano pago (Pro), por volta de US$ 20 por mês. Pelas regras da Vercel, o plano grátis (Hobby) é só para uso pessoal, sem negócio. O preço de hoje está em https://vercel.com/pricing.
  - Outra opção: o grátis só para testar, sem clientes de verdade, e o pago antes de usar com as lojas.
- **D2 — Qual endereço?**
  - **Recomendo:** o endereço grátis que a Vercel dá, terminado em `.vercel.app` (por exemplo, `zupt.vercel.app`, se o nome estiver livre). O dono escolhe o nome ao criar o projeto.
  - Um endereço próprio (".com.br") é outra ideia, para depois.
- **D3 — Quem publica na Vercel?**
  - **Recomendo:** só o dono, com um botão, como no Lovable. Na Vercel, o "endereço de verdade" passa a seguir uma branch chamada `producao`. Cada mudança na `main` vira só uma prévia, com o banco de teste. Para publicar, o dono abre a prévia nova e aperta **Promote** (o Claude manda o link e o passo a passo).
  - Outra opção: a Vercel publica sozinha a cada mudança juntada na `main`. É mais rápido, mas o app de verdade muda sem o dono apertar nada.
- **D4 — Os links e os QR codes passam a usar o endereço da Vercel?**
  - **Recomendo:** **ainda não.** Os dois endereços funcionam com o banco de verdade, e os links e QR codes continuam com o endereço do Lovable. Assim nada que já foi impresso ou mandado quebra. A troca fica para a Etapa 89, só quando o dono mandar, depois do teste no celular.

## 5. As etapas

### Etapa 86 — Preparar o projeto para a Vercel (sem mudar o banco)

- [x] O arquivo `vercel.json`: montar para a Vercel e rodar em São Paulo (perto do banco). O Lovable não usa esse arquivo; a montagem dele continua igual.
- [x] As 15 fotos de `src/assets` dentro do projeto, iguais às de hoje (conferir que cada foto baixada é a mesma, do mesmo tamanho), e o `src/lib/photos.ts` usando elas. Nenhuma foto muda de lugar na tela.
- [x] Conferir as duas montagens, a do Lovable e a da Vercel, e as conferências de sempre.
- [x] Testes novos: o `vercel.json` existe e monta para a Vercel em São Paulo; nenhuma foto do app depende mais da hospedagem do Lovable.
- **Depois desta etapa,** o dono publica no Lovable, para as fotos novas irem para o ar lá também (o Claude manda o link).

### O dono cria o projeto na Vercel (só o dono)

O Claude manda cada passo com o link, um de cada vez:

1. Criar a conta na Vercel, entrando com o GitHub: https://vercel.com/signup
2. Escolher o plano (decisão D1).
3. Importar o projeto `zuptbr-code/zupt-bites-and-bills`: https://vercel.com/new
4. Escolher o nome do endereço (decisão D2) e apertar **Deploy**. Nenhuma variável precisa ser digitada.
5. Dizer ao Claude o endereço que a Vercel mostrou.
6. Se a decisão D3 for a recomendada: nas configurações do projeto na Vercel, fazer o endereço de verdade seguir a branch `producao` (o Claude manda o link exato da tela).

Nesse momento, o endereço da Vercel ainda usa o **banco de teste**. Não tem risco: nenhum pedido de verdade vai para lá.

### Etapa 87 — O endereço novo usa o banco de verdade

A ordem importa, para ninguém ficar trancado do lado de fora:

- [x] **O dono** acrescenta o endereço da Vercel no Turnstile, no Cloudflare, na mesma caixinha criada em 22/12/2026: https://dash.cloudflare.com/?to=/:account/turnstile
- [x] **Com a permissão do dono na hora** ("pode mudar o banco de verdade"), o Claude acrescenta o endereço da Vercel na lista de endereços do login, no banco de teste primeiro e depois no de verdade. Nada é tirado da lista, e nenhum dado muda. Fica anotado em `supabase/` e no checklist.
- [x] No app: o endereço da Vercel na lista do banco de verdade (`src/lib/bancos.ts`), na caixinha "Não sou um robô" (`src/lib/robots.ts`) e na lista de endereços que os buscadores podem ler (o `public/robots.txt` já libera tudo, sem endereço; não precisou mudar). O endereço dos links e dos QR codes continua o do Lovable (decisão D4).
- [x] Testes novos: os dois endereços usam o banco de verdade; a prévia da Vercel e a do Lovable continuam no banco de teste; a caixinha aparece nos dois endereços.
- [x] Juntar na `main`, conferir que a prévia da Vercel montou e usa o banco de teste.
- **Depois desta etapa, o dono publica nos dois:** no Lovable (Publish → Update) e na Vercel (com a autorização dele, o Claude leva a `main` para a cópia `producao`, ou o dono usa o botão Promote, decisão D3). O Claude manda os dois links.

### Etapa 88 — A conferência no endereço da Vercel

Feita em 29/12/2026, junto com a Etapa 92 do [plano do domínio](plano-dominio.md) (o domínio abre a mesma montagem da Vercel). Sem entrar em conta de cliente de verdade e sem fazer pedido:

- [x] As telas abrem sem erro no endereço da Vercel: Início, a página de uma loja, Sobre a loja, os três Entrar (cliente, loja e entregador) e o Painel da Zupt. (41 de 41 no navegador automático, depois de a Etapa 91 ser publicada.)
- [x] O endereço da Vercel usa o banco de verdade (as lojas de verdade aparecem, sem as lojas de exemplo), só lendo.
- [x] A caixinha "Não sou um robô" aparece nas telas de Entrar.
- [x] As 15 fotos do app abrem.
- [x] A rapidez das telas, comparada com o endereço do Lovable. (Medida do computador do Claude: a primeira resposta do Início e de uma loja ficou entre 0,26 e 0,50 segundo no Lovable, na Vercel e no domínio, parecida.)
- [x] O endereço do Lovable continua igual, sem erro.
- [x] A lista do teste no celular ganha os itens da Vercel: entrar (e-mail e Google), trocar a senha, um pedido de teste do começo ao fim, os avisos com o app fechado e instalar o app na tela do celular. (Parte D do [`teste-no-celular.md`](teste-no-celular.md), feita no domínio, que é o mesmo app.)

### Etapa 89 — Os links e os QR codes com o endereço da Vercel (só se o dono mandar, decisão D4)

Fica parada até o dono mandar, depois do teste no celular. Quando ele mandar, o Claude escreve antes o que muda em cada lugar (o link da loja, o cartaz com QR code, a prévia do link no WhatsApp, os e-mails do login) e o que acontece com quem abrir o endereço antigo. Só depois de o dono aprovar, faz.

## 6. O que depende do dono (fora do código)

- Mandar começar (com a recomendação, ou outras escolhas para D1 a D4).
- Criar a conta e o projeto na Vercel e pagar o plano.
- Acrescentar o endereço no Turnstile, no Cloudflare.
- A permissão para mudar a lista de endereços do login no banco de verdade.
- Publicar no Lovable e na Vercel.
- O teste no celular, só no fim, como o dono pediu.

## 7. Registro deste plano

| Data       | O que mudou                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 29/12/2026 | Plano escrito a pedido do dono ("Sim, pode escrever o plano da Vercel"). Espera o dono mandar começar e as decisões D1 a D4. Nada mudou no app nem no banco.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 29/12/2026 | O dono mandou começar **só a Etapa 86**, com as quatro recomendações e condições (as cinco áreas funcionando, o Lovable e os QR codes iguais, o banco de produção sem mudar, nenhuma publicação nem serviço pago sem a autorização dele, nenhuma chave no GitHub, alertas e controle de gastos na Vercel, e poder voltar atrás). Ele já criou a conta na Vercel, ligou o GitHub e escolheu o repositório, sem publicar.                                                                                                                                                                                                                                                                                                                                                                                                              |
| 29/12/2026 | Etapa 86 feita (branch `etapa-86`): o `vercel.json` e as 15 fotos em `public/fotos`, iguais às de antes. A foto antiga guardada no banco (1 item no banco de verdade) abre da cópia do projeto, sem mudar o banco. Conferido nas duas montagens (a do Lovable e a da Vercel): as cinco áreas abrem sem erro e com todas as fotos (61 de 61 em cada uma), mais os roteiros de sempre. O banco de teste continua com o endereço antigo das fotos até a Etapa 87 (o app troca ao ler). A Etapa 87 espera o dono. (fonte da verdade 7.189)                                                                                                                                                                                                                                                                                               |
| 29/12/2026 | O dono criou o projeto na Vercel (plano grátis, Hobby) com o nome `zupt-bites-and-bills` e publicou: o endereço é `zupt-bites-and-bills.vercel.app`, usando o banco de teste. Conferido pelo Claude, só lendo: as telas das cinco áreas, as fotos, o ícone e o manifesto abrem; o app roda em São Paulo (gru1); o Chrome não aponta nenhum impedimento para instalar no endereço principal. Visitas automáticas seguidas fazem a Vercel pedir uma confirmação contra robôs (403); pessoas de verdade não são afetadas, mas a conferência da Etapa 88 precisa ir mais devagar. Ainda falta a decisão D3 na Vercel (publicar só com a autorização do dono): até lá, cada mudança na `main` vai sozinha para esse endereço, que só usa o banco de teste.                                                                                |
| 29/12/2026 | Decisão D3 ligada na Vercel: o dono trocou, em Settings → Environments → Production → Branch Tracking, o `main` pela cópia `producao`, criada pelo Claude igual à `main` daquele momento. Desde então, as mudanças na `main` viram só prévias (banco de teste); o endereço `zupt-bites-and-bills.vercel.app` só muda quando a `producao` muda, com a autorização do dono, ou pelo botão Promote. Para voltar atrás, o botão Instant Rollback, na página do projeto. Nenhuma chave guardada na Vercel (Environment Variables vazio).                                                                                                                                                                                                                                                                                                  |
| 29/12/2026 | Etapa 87 feita (branch `etapa-87`), a pedido do dono ("Pode começar a Etapa 87"): o dono acrescentou `zupt-bites-and-bills.vercel.app` na caixinha Zupt do Turnstile (2 endereços); o Claude acrescentou `https://zupt-bites-and-bills.vercel.app/**` na lista do login do banco de teste e, com a permissão do dono na hora ("Sim, pode colocar no banco de verdade"), na do banco de verdade, conferindo antes o nome e a organização "zupt"; só esse campo mudou, nenhum dado. No app, o endereço da Vercel usa o banco de verdade e mostra a caixinha; as prévias continuam no banco de teste; os links e QR codes continuam com o endereço do Lovable. Registro em `supabase/auth/enderecos-do-login.json`. Falta o dono publicar no Lovable e autorizar a Vercel. (fonte da verdade 7.190)                                     |
| 29/12/2026 | Publicado nos dois endereços, com a autorização do dono: no Lovable ("Publiquei, pode conferir") e na Vercel ("Sim, pode atualizar a Vercel"; o Claude levou a `main` para a cópia `producao`, e a Vercel publicou sozinha em menos de 1 minuto). Conferido só lendo, sem entrar em conta e sem pedido: no Lovable, as telas das áreas abrem sem erro, com as fotos e o banco de verdade; na Vercel, a página de uma loja de verdade tem o mesmo título que no Lovable, a loja de exemplo não aparece, e as fotos, o manifesto, o `sw.js` e as quatro telas de Entrar abrem. O navegador automático foi barrado pela proteção contra robôs da Vercel (403), e a caixinha "Não sou um robô" não desenha no computador do Claude porque a rede dele não alcança o Cloudflare; as duas coisas ficam para o teste no celular (Etapa 88). |
| 29/12/2026 | **Achado ao escrever o plano do domínio** ([`plano-dominio.md`](plano-dominio.md)): a decisão D4 vale para a prévia do link (a foto e o título no WhatsApp), que usa o endereço do Lovable. O link da loja (Compartilhar e Dados da loja) e o QR code do cartaz usam o endereço em que a loja abriu o Painel: aberto pela Vercel, saem com o endereço da Vercel, que também funciona, com o banco de verdade. Nada quebra. Se o plano do domínio for aprovado, a Etapa 88 é feita junto com a conferência do domínio (Etapa 92 dele) e a Etapa 89 dá lugar à Etapa 94 dele, que leva os links e os QR codes para o domínio.                                                                                                                                                                                                          |
| 29/12/2026 | Etapa 88 feita junto com a Etapa 92 do plano do domínio: as telas, o banco de verdade e a caixinha tinham passado na Vercel hoje, depois de a Etapa 91 ser publicada (41 de 41, a mesma montagem de agora); agora, as 15 fotos, o app instalável e o arquivo dos avisos abrem na Vercel, que serve a mesma montagem do domínio; o Lovable passou 41 de 41; a rapidez ficou parecida nos três endereços (0,26 a 0,50 segundo, medida do computador do Claude). A proteção contra robôs da Vercel passou a barrar o navegador automático do Claude, que fez muitas conferências seguidas; o navegador de uma pessoa passa por ela sozinho. Os itens da Vercel na lista do teste no celular estão na parte D (o domínio é o mesmo app).                                                                                                 |
| 31/12/2026 | A decisão D4 deixou de valer, por ordem do dono: na Etapa 105 do plano final (a Etapa 94 do plano do domínio; fonte da verdade 7.247), a prévia do link, o link da loja e o QR code do cartaz passam a sair com `zupz.com.br`, em qualquer endereço publicado. O endereço da Vercel e o do Lovable continuam no ar, com o banco de verdade.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
