# Banco de verdade do Zupt — o que o dono faz

> Etapa 59 (fonte da verdade 17.18). Preparado em 22/12/2026. O roteiro do Claude, já conferido num banco vazio, está em [`supabase/banco-de-verdade`](../supabase/banco-de-verdade/README.md). **Nada aqui é feito agora:** cada passo espera o dono.

O banco de verdade é um **projeto novo** no Supabase, só para o Zupt de verdade. Ele nasce **vazio**: sem as contas, lojas, itens e pedidos de exemplo. O banco de teste ("zupt-teste") continua do jeito que está, para testar.

## Antes: as decisões do dono

1. **Decidir o banco de verdade** (decisão B): a recomendação é **um projeto novo**. Basta dizer ao Claude "projeto novo".
2. **Decidir o plano pago do Supabase** para a organização do Zupt: cerca de **US$ 25 por mês** (seção 12 do plano do banco). Ele traz a cópia de segurança diária e a proteção contra senha vazada. Quem contrata é o dono; o Claude não contrata nada.

## Passo a passo do dono

1. **No Supabase, entre na organização "zupt"** e, se decidiu, ponha o plano pago nela (Billing).
2. **Crie o projeto novo** dentro da organização "zupt":
   - nome: por exemplo, **"zupt"**;
   - região: **São Paulo** (South America);
   - **a senha do banco:** guarde num lugar seguro. **Não** mande no chat e **não** ponha no GitHub.
3. **Mande para o Claude o endereço do projeto novo** (`https://….supabase.co`). Ele não é secreto.
4. **Deixe o Claude enxergar só esse projeto**, como na Etapa 48. O Claude manda o passo a passo na hora.
5. **Diga ao Claude "pode montar o banco de verdade".**

## O que o Claude faz depois (o dono não precisa fazer nada)

- Confere que o projeto é o novo, da organização "zupt", e que está vazio. **Nunca mexe no "zupt-teste".**
- Monta o banco com as mudanças registradas no GitHub, na mesma ordem do banco de teste, e deixa o banco como "não é de teste".
- Confere o banco montado (são 40 conferências, todas precisam dar certo) e os avisos de segurança.
- Põe as funções do servidor (avisos e confirmação do pedido) e as configurações do Entrar (textos dos e-mails, endereço do app e código do celular).
- Numa etapa própria, com o "pode seguir" do dono: liga o app ao banco novo e faz o teste completo das quatro áreas.

## Depois: o dono de novo

1. **Publicar o app no Lovable**, quando o Claude avisar.
2. **Criar a sua conta de dono** no app de verdade, com o seu e-mail, e dizer ao Claude qual é. O Claude libera o Painel da Zupt para essa conta.
3. **No Painel da Zupt → Configurações:** a chave Pix, quem recebe, o dia do vencimento e a regra de cobrança das lojas. O banco novo começa sem isso.
4. **Na tela do Supabase do projeto novo, ligar a proteção contra senha vazada** (só existe no plano pago). O Claude mostra onde.

## Antes da primeira loja de verdade

Ainda esperam o dono:

- **Etapa 57:**
  - o serviço de SMS, para o código do celular;
  - o domínio e o e-mail próprio, para confirmar o e-mail;
  - a chave da caixinha "Não sou um robô". A caixinha já está pronta e desligada. A ordem segura para ligar é:
    1. o dono passa ao Claude a chave pública;
    2. o dono publica o app;
    3. só então o dono digita a chave secreta no Supabase.
- **Etapa 58:**
  - o nome e o e-mail do responsável pelos dados;
  - a revisão do advogado, com a folha [`revisao-do-advogado.md`](revisao-do-advogado.md).
- **Uma loja piloto** de verdade.

## O que fica igual

- **O banco de teste** continua com os exemplos e o "Recarregar dados de teste", para o dono testar.
- **Nenhuma tela muda.** O app não muda por causa do banco novo.
