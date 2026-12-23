# Roteiro do banco de verdade do Zupt (Etapa 59)

Como montar o banco de verdade **do zero, sem dados de teste**, num projeto novo do Supabase. Quem faz é o Claude, só depois que o dono criar o projeto novo e disser que pode montar. O que o dono faz está em [`docs/banco-de-verdade-passo-a-passo.md`](../../docs/banco-de-verdade-passo-a-passo.md). A decisão e o histórico estão na fonte da verdade, seção 17.18.

- **Nunca no "zupt-teste"** (`ajgludnzgjplxvoaltom`) nem num projeto do Vanzeiro. Antes de cada passo, conferir que o projeto é o novo, da organização "zupt", e que está vazio.
- **Nada de segredo aqui:** nenhuma senha nem chave secreta entra nestes arquivos.

## O que entra e o que fica de fora

| Entra                                                                                                                                   | Fica de fora                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Todas as mudanças de [`supabase/migrations`](../migrations), na ordem do nome, com os mesmos nomes (o histórico fica igual ao do teste) | [`supabase/dados-de-teste.sql`](../dados-de-teste.sql): as contas, lojas, itens e pedidos de exemplo                                               |
| [`acerto-final.sql`](acerto-final.sql): o banco deixa de ser o de teste e os avisos vão para a função do projeto novo                   | [`supabase/tests`](../tests): os testes do banco de teste (precisam dos exemplos)                                                                  |
| [`conferir.sql`](conferir.sql): a conferência, que só lê                                                                                | As funções de teste continuam no banco, mas **recusam** fora do banco de teste ("Recarregar dados de teste", contas de exemplo, código do celular) |

As mudanças só criam a estrutura: tabelas, travas, funções, as duas pastas de fotos (`fotos`, aberta, e `problemas`, fechada) e duas configurações (`banco_de_teste` e `avisos_url`). Os exemplos só entram pelo "Recarregar dados de teste", que no banco de verdade recusa.

## Passo a passo (o Claude)

1. **Conferir o projeto:** o código do projeto (o que vem antes de `.supabase.co`) é o novo, da organização "zupt", região São Paulo, e o banco está vazio (sem tabelas em `public`).
2. **Aplicar as mudanças:** cada arquivo de `supabase/migrations`, na ordem do nome, com a ferramenta de mudanças do Supabase e o mesmo nome do arquivo (sem a data). Se uma falhar, parar e avisar o dono; não seguir para a próxima.
3. **Acerto final:** trocar `PROJETO_NOVO` em [`acerto-final.sql`](acerto-final.sql) pelo código do projeto novo e aplicar com o nome `banco_de_verdade`. Ele recusa se o código não foi trocado ou se é o do teste.
4. **Conferir:** rodar [`conferir.sql`](conferir.sql) (consulta, nada fica gravado). **Todas as conferências precisam dar ok**: não é o banco de teste, os avisos vão para este projeto, nenhuma conta, todas as tabelas vazias, as pastas de fotos certas, as travas ligadas em todas as tabelas, as funções de teste recusando e as tabelas que avisam na hora.
5. **Funções do servidor:** publicar `supabase/functions/avisos` e `supabase/functions/pedido` no projeto novo com um par novo de chaves dos avisos com o app fechado, como na Etapa 54: a secreta só nos segredos da função "avisos" do projeto novo (nunca no chat nem no GitHub) e a pública no app (`PUSH_PUBLIC_KEY`, em `src/lib/push.ts`, junto com o passo 8).
6. **Entrar:** copiar do "zupt-teste" as configurações do Entrar: os textos dos e-mails ([`supabase/auth/textos-dos-emails.json`](../auth/textos-dos-emails.json)), o endereço do app para os links dos e-mails e o código do celular (Etapa 57: o gancho de SMS `private.send_sms`, o código vale 10 minutos (`sms_otp_exp` 600), um código por minuto (`sms_max_frequency` 60) e a mensagem do SMS em português). Isso não é mudança do banco: no teste foi feito pela API de gestão do Supabase. Os textos dos e-mails só mudam no plano pago.
7. **Segurança:** conferir os avisos de segurança do Supabase (o esperado é nenhum, com o plano pago e a proteção contra senha vazada ligada) e que as cópias de segurança diárias estão ligadas.
8. **Ligar o app ao banco novo:** numa etapa própria, com o "pode seguir" do dono, trocar em `src/lib/supabase.ts` o endereço e a chave pública pelos do projeto novo; testes, build e o teste completo das quatro áreas.
9. **A conta do dono:** depois que o dono criar a conta dele no app de verdade, dar o papel `dono` a essa conta e trocar o e-mail do dono no app (`OWNER_EMAIL`, em `src/lib/admin.ts`).
10. **Registrar** na fonte da verdade (17.18) e no checklist (Etapa 59).

## Conferência local (feita em 22/12/2026)

O roteiro foi montado do zero num **Postgres 17 vazio e separado, na máquina do Claude** (não no Supabase, não no "zupt-teste" e sem criar projeto nem conta em serviço nenhum):

- a base de um projeto novo do Supabase veio dos scripts oficiais de início do Supabase (github.com/supabase/postgres, `migrations/db/init-scripts`), mais o que os serviços do Supabase criam depois ([`conferencia-local/base-supabase.sql`](conferencia-local/base-supabase.sql)) e um pg_net que guarda os avisos em vez de mandar;
- as 19 mudanças montaram sem erro, o acerto final recusou sem o código do projeto e aceitou com um código de exemplo, e a conferência deu **40 de 40 ok**: [`conferencia-local/resultado-2026-12-22.txt`](conferencia-local/resultado-2026-12-22.txt);
- para repetir: [`conferencia-local/montar-local.sh`](conferencia-local/montar-local.sh) (explica o uso no começo).

**O limite da conferência local:** ela roda como administrador do banco. As permissões do Supabase de verdade já foram provadas no "zupt-teste", onde estas mesmas mudanças foram aplicadas uma a uma. Por isso o passo 4 roda de novo a conferência no projeto novo.

**Se entrar uma mudança nova no banco** antes da montagem, rodar a conferência local de novo.

## As permissões (fechamento, Etapa 4, 23/12/2026)

O projeto do banco de verdade foi criado com o acesso automático do Supabase às tabelas novas: cada tabela criada pelas mudanças ganhava tudo para `anon`, `authenticated` e `service_role`, o que o banco de teste não tem. As travas (RLS) seguravam, mas o banco de verdade não ficava igual ao testado. A mudança [`20261223050000_permissoes_iguais_nos_dois_bancos.sql`](../migrations/20261223050000_permissoes_iguais_nos_dois_bancos.sql) tira só o que o banco de teste não tem; numa montagem nova, ela entra junto com as outras, na ordem do nome.

Para conferir: rodar [`comparar-permissoes.sql`](comparar-permissoes.sql) (só lê) nos dois bancos. As duas listas têm que ser iguais (em 23/12/2026: 1295 permissões, iguais).
