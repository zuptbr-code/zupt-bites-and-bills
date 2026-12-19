# Zupt — Checklist das etapas

Segue a [fonte da verdade](fonte-da-verdade.md). Um item só é marcado `[x]` depois de conferido funcionando.
Este arquivo nunca é apagado nem reescrito: só ganha marcas, datas e anotações.

## Situação

| Etapa | Nome                     | Situação                        |
| ----- | ------------------------ | ------------------------------- |
| 0     | Fonte da verdade         | feita e publicada em 18/12/2026 |
| 1     | Pedido de verdade        | feita e publicada em 18/12/2026 |
| 2     | Painel da loja: pedidos  | feita e publicada em 19/12/2026 |
| 3     | Conta e perfil           | feita e publicada em 19/12/2026 |
| 4     | Rache a conta            | feita e publicada em 19/12/2026 |
| 5     | Itens e dados da loja    | feita e publicada em 19/12/2026 |
| 6     | Conversa, notas e vendas | feita e publicada em 19/12/2026 |
| 7     | Revisão final            | feita e publicada em 19/12/2026 |
| 8     | App instalável (PWA)     | feita e publicada em 19/12/2026 |

---

## Ponto de partida (análise de 18/12/2026)

- 19 telas do cliente prontas no visual; 14 testes automáticos passando; build passando.
- Botões que hoje só mostram "Em breve" (8):
  - Convidar amigos (Início);
  - Convidar (Sacola);
  - Buscar na loja (Loja);
  - Mensagem e Ligar (Acompanhar pedido);
  - Editar perfil e Quero vender no Zupt (Perfil);
  - Enviar link (Esqueci a senha).
- O que não está coerente hoje:
  - todo pedido vira o nº 1042 e só avança pelo quadro "Só para teste";
  - o cartão "Em andamento" aparece sempre, com horário fixo;
  - o pedido entregue não vai para "Anteriores";
  - "Seu último pedido" é fixo;
  - o favorito some ao sair da loja;
  - Entrar, Criar conta e Google só abrem o Início, e "Sair da conta" não sai;
  - o lado da loja não existe;
  - endereços e avaliações somem ao recarregar a página.

---

## Etapa 0 — Fonte da verdade

- [x] Análise de todas as telas, regras, cores e testes (18/12/2026)
- [x] `docs/fonte-da-verdade.md` criado (18/12/2026)
- [x] `docs/checklist.md` criado (18/12/2026)
- [x] Regra no `AGENTS.md` e instruções no `CLAUDE.md` apontando para a fonte da verdade (18/12/2026)
- [x] Publicado na `main` do GitHub (18/12/2026)

## Etapa 1 — Pedido de verdade

- [x] 1.1 Regras do pedido em `src/lib/orders.ts`, com testes: etapas, mudanças permitidas, número, código de entrega, "Chega às", textos dos avisos
- [x] 1.2 Pedidos de exemplo no `sample-data.ts`: 1042 em "Saiu para entrega"; 1031, 1024 e 1017 entregues
- [x] 1.3 Todo o estado guardado na aba (`sessionStorage`) e "Recomeçar com os dados de exemplo" no Perfil (com confirmação)
- [x] 1.4 Fazer pedido cria o pedido (número novo, "Aguardando a loja", tudo congelado) e abre o acompanhamento
- [x] 1.5 Acompanhar abre qualquer pedido e mostra a etapa real:
  - "Aguardando a loja", com Cancelar pedido;
  - "Cancelado";
  - "Recusado", com o motivo;
  - o código de entrega do próprio pedido.
- [x] 1.6 "Só para teste" move o pedido real para a próxima etapa permitida (temporário: sai na Etapa 2)
- [x] 1.7 Pedidos: "Em andamento" só com pedido ativo, com etapa e horário reais; "Anteriores" com Entregue, Recusado e Cancelado
- [x] 1.8 Avisos criados a cada mudança de etapa; sininho com não lidos; abrir um aviso marca como lido
- [x] 1.9 "Seu último pedido" mostra o último pedido entregue (sem nenhum entregue, o cartão não aparece)
- [x] 1.10 Resumo, Avaliar e Relatar problema funcionam para qualquer pedido; nota e relato ficam guardados no pedido
- [x] Testes e build passando; telas conferidas no tamanho de celular

**Como testar no celular:**

1. Escolha uma loja, ponha itens na sacola e toque em Fazer pedido: aparece o pedido 1043 em "Aguardando a loja".
2. Use o "Só para teste" para avançar até "Entregue" e veja os avisos chegando no sininho.
3. Avalie o pedido.
4. Faça outro pedido e cancele.
5. Recarregue a página: tudo continua lá.
6. Toque em "Recomeçar com os dados de exemplo": tudo volta ao começo.

## Etapa 2 — Painel da loja: pedidos

- [x] 2.1 Perfil → "Quero vender no Zupt" abre Suas lojas (as três lojas de exemplo, com quantos pedidos novos cada uma tem) e "Voltar às compras"
- [x] 2.2 Pedidos da loja com as abas Novos, Em preparo, Na rua e Concluídos (com contagem) e "Trocar de loja"
- [x] 2.3 Pedido (lado da loja): itens com observações, endereço, forma de pagamento, troco e valor a cobrar
- [x] 2.4 Ações: Aceitar; Recusar (com motivo); Começar a preparar; Saiu para entrega (escolhe o entregador); Entregador chegou; Confirmar entrega com o código (código errado mostra "O código não confere.")
- [x] 2.5 Cada ação aparece na hora no app do cliente (acompanhamento, Pedidos, avisos)
- [x] 2.6 Sai o quadro "Só para teste"; entra "Abrir este pedido no painel da loja" no acompanhamento
- [x] Testes e build passando; telas conferidas no tamanho de celular

**Como testar no celular:**

1. Faça um pedido.
2. Toque em "Abrir este pedido no painel da loja" e aceite.
3. Volte às compras e veja "Aceito".
4. Siga até "Confirmar entrega", digitando o código que aparece para o cliente.
5. Teste também Recusar e veja o motivo no app do cliente.

## Etapa 3 — Conta e perfil

- [x] 3.1 Entrar (conferência de e-mail e senha), Entrar com Google, Criar conta (conferência de todos os campos) e Sair da conta
- [x] 3.2 Esqueci a senha mostra a mensagem de link enviado (simulado) e "Voltar para entrar"
- [x] 3.3 Fora da conta: Fazer pedido leva a Entrar e volta para a sacola; Pedidos, Perfil e Painel mostram "Entre na sua conta"
- [x] 3.4 Editar perfil (nome, celular, e-mail) com Salvar
- [x] 3.5 Coração da loja fica guardado; Lojas favoritas no Perfil (abrir loja, tirar dos favoritos, lista vazia com "Ver lojas")
- [x] 3.6 Buscar na loja filtra os itens da loja
- [x] Testes (conferência dos campos) e build passando; telas conferidas no tamanho de celular

**Como testar no celular:**

1. Saia da conta, monte uma sacola e toque em Fazer pedido: o app pede para entrar e depois volta para a sacola.
2. Crie uma conta com seu nome: ele aparece no Perfil.
3. Edite o perfil.
4. Favorite duas lojas e veja-as em Lojas favoritas.
5. Na loja, toque na lupa e procure um item.

## Etapa 4 — Rache a conta

- [x] 4.1 Regras da conta rachada em `src/lib/cart.ts`, com testes:
  - divisão por unidade;
  - entrega dividida por igual entre quem tem item;
  - centavos que sobram com você;
  - você paga o resto na entrega.
- [x] 4.2 Tela Rachar a conta: adicionar e tirar amigos (até 5), Compartilhar convite, quem pediu o quê, quanto cada um paga, Ver Pix (Copiar código, Marcar como pago), Não rachar mais e Pronto
- [x] 4.3 Sacola: cartão "Conta rachada" com o valor de cada um e "Editar"; total mostra quanto você paga na entrega
- [x] 4.4 Forma de pagamento: troco calculado sobre o que se paga na entrega
- [x] 4.5 Pedido guarda a conta rachada; Resumo e Pedido (lado da loja) mostram a divisão e o valor a cobrar
- [x] 4.6 Início: "Convidar amigos" abre Rachar a conta; Ajuda ganha "Como funciona a conta rachada?"
- [x] Testes e build passando; telas conferidas no tamanho de celular

**Como testar no celular:**

1. Monte uma sacola com dois hambúrgueres e toque em Convidar.
2. Adicione "João" e passe um hambúrguer para ele.
3. Confira os valores e marque o Pix dele como pago.
4. Faça o pedido e veja no painel da loja o valor a cobrar na entrega.

## Etapa 5 — Itens e dados da loja

- [x] 5.1 Barra inferior do painel: Pedidos, Itens e Dados
- [x] 5.2 Itens da loja: lista por seção, interruptor Disponível, Novo item e lista vazia
- [x] 5.3 Item da loja: nome, descrição, preço, seção, foto de exemplo ou "Sem foto", Disponível, Salvar e Apagar (com confirmação)
- [x] 5.4 Dados da loja: Aberta/Fechada, dados de entrega, entregadores (adicionar e remover), Salvar, Trocar de loja e Voltar às compras
- [x] 5.5 Cadastrar loja em 3 passos; a loja nova começa fechada e sem itens
- [x] 5.6 No app do cliente:
  - loja fechada mostra "Fechada" e não deixa pedir;
  - item pausado mostra "Indisponível";
  - itens novos aparecem;
  - loja sem foto usa o desenho do Z;
  - loja nova só aparece com pelo menos um item.
- [x] Testes e build passando; telas conferidas no tamanho de celular

**Como testar no celular:**

1. Pause um item no painel e veja "Indisponível" na loja.
2. Feche a loja e tente pedir.
3. Cadastre uma loja, adicione um item, abra a loja e encontre-a no Início.

## Etapa 6 — Conversa, notas e vendas

- [x] 6.1 Conversa com a loja (cliente) e com o cliente (loja): mensagens prontas, texto livre e somente leitura depois do fim; aviso de mensagem nova para o cliente
- [x] 6.2 Ligar: janela com o celular do entregador (cliente) e do cliente (loja), com o botão "Ligar"
- [x] 6.3 Avaliação e problema relatado aparecem no Pedido (lado da loja); nota da loja atualizada (com teste)
- [x] 6.4 Vendas: resumo (entregues, itens, parte da loja, parte da Zupt 8%, taxas do entregador) e lista; aba Vendas na barra do painel
- [x] Testes e build passando; telas conferidas no tamanho de celular

**Como testar no celular:**

1. Durante um pedido, mande uma mensagem e responda pelo painel.
2. Toque em Ligar.
3. Avalie um pedido entregue e veja a nota no painel.
4. Abra Vendas e confira os valores.

## Etapa 7 — Revisão final

- [x] 7.1 Todos os fluxos da seção 6 da fonte da verdade percorridos do começo ao fim
- [x] 7.2 Todos os botões da seção 7 conferidos, um por um
- [x] 7.3 Nenhum "Em breve" no app (busca no código sem resultado)
- [x] 7.4 Palavras da seção 4 iguais em todas as telas; cores só pelos tokens
- [x] 7.5 Telas conferidas num celular pequeno (largura de 360 px)
- [x] 7.6 Testes e build passando

## Etapa 8 — App instalável (PWA)

Pedido do dono em 19/12/2026 (fonte da verdade, versão 2).

- [x] 8.1 O celular oferece instalar o Zupt, com o nome e o ícone do Zupt
- [x] 8.2 Aberto pelo ícone, ocupa a tela inteira (sem a barra de cima e a de baixo do celular, no Android)
- [x] 8.3 Tela de abertura com o fundo verde e o ícone
- [x] 8.4 Perfil → "Baixar o app": abre a instalação ou mostra como instalar; some quando já está instalado
- [x] 8.5 O app instalado sempre abre a versão mais nova
- [x] Testes e build passando; telas conferidas no tamanho de celular

**Como testar no celular:**

1. Abra o Zupt no Chrome do Android, vá em Perfil e toque em "Baixar o app" (ou no menu ⋮ → Instalar app).
2. Abra o Zupt pelo ícone na tela inicial: ele ocupa a tela inteira, sem o horário em cima e sem os botões do celular embaixo.

---

## Não pode quebrar (conferido em toda etapa)

Conferido por último na Etapa 7, em 19/12/2026.

- [x] Cores, fonte Gabarito e logo iguais
- [x] Barra inferior do cliente: Início, Buscar, Pedidos, Perfil
- [x] Sacola de uma loja só, com a pergunta "Trocar de loja?"
- [x] Totais certos ao centavo (testes de dinheiro passando)
- [x] Busca, filtros e categorias funcionando
- [x] Endereços: escolher, editar, novo e apagar
- [x] Forma de pagamento com troco
- [x] Largura máxima de 480 px e botões grandes

## Pendências do dono

- [x] Liberar acesso de escrita ao repositório para a conta conectada ao Claude (liberado em 18/12/2026)

## Anotações

- 18/12/2026 — Etapa 0 preparada. A publicação na `main` aguarda o acesso de escrita: a conta do GitHub conectada ao Claude (ovanzeiro-beep) ainda não pode gravar no repositório da zuptbr-code.
- 18/12/2026 — Etapa 1 feita na branch `etapa-1`:
  - 26 testes automáticos passando (eram 14; entraram os testes das regras do pedido) e build passando;
  - conferência no tamanho de celular com um roteiro automático: 23 de 23 itens funcionando (fazer pedido, todas as etapas, cancelar, recusar, avisos, avaliar, relatar problema, recarregar a página, recomeçar).
- Achados da Etapa 1:
  - a conferência pegou um erro (as estrelas da tela Avaliar ficavam desligadas), corrigido antes do commit;
  - as fotos de exemplo só abrem dentro do Lovable, não no teste local;
  - o lint (`bun run lint`) já falhava antes desta etapa, em arquivos que ela não toca; nos arquivos da etapa há zero erros.
- 18/12/2026 — Acesso de escrita liberado pelo dono; Etapas 0 e 1 publicadas na `main`.
- 19/12/2026 — Etapa 2 feita na branch `etapa-2` e publicada na `main`:
  - 30 testes automáticos passando (entraram os das abas do painel, da contagem de pedidos novos e dos motivos de recusa); build passando; lint sem erros nos arquivos da etapa;
  - conferência no tamanho de celular, fazendo o papel do cliente e da loja: 28 de 28 itens funcionando.
- Achado da Etapa 2: as abas do painel não cabiam num celular pequeno ("Concluídos" ficava cortado); foram reorganizadas em 4 colunas, que cabem a partir de 360 px.
- 19/12/2026 — Etapa 3 feita na branch `etapa-3` e publicada na `main`:
  - 42 testes automáticos passando (entraram os da conferência dos campos, da busca na loja e das rotas novas); build passando; lint sem erros nos arquivos da etapa;
  - conferência no tamanho de celular: 47 de 47 itens funcionando (entrar, Google, criar conta, sair, esqueci a senha, pedir fora da conta e voltar para a sacola, Pedidos e Painel fora da conta, editar perfil, favoritos, busca na loja, recomeçar), e nenhuma tela passa da largura num celular de 360 px.
- Achados da Etapa 3:
  - em Lojas favoritas, o coração ao lado apertava as informações da loja; foi para o canto da foto;
  - o campo de busca da loja mostrava dois botões de apagar; ficou só o "Limpar";
  - o perfil de exemplo ganhou um e-mail (marina@exemplo.com), porque Editar perfil tem o campo E-mail.
- 19/12/2026 — Etapa 4 feita na branch `etapa-4` e publicada na `main`:
  - 53 testes automáticos passando (entraram os da conta rachada e o do pedido que guarda a divisão); build passando; lint sem erros nos arquivos da etapa;
  - conferência no tamanho de celular: 39 de 39 itens funcionando (amigos, até 5, quem pediu o quê, Ver Pix, Copiar código, Marcar como pago, Compartilhar convite, Não rachar mais, cartão na Sacola, troco, Resumo e painel da loja);
  - os roteiros das Etapas 2 e 3 rodaram de novo e continuam passando (28 de 28 e 47 de 47).
- Decisões da Etapa 4 (dentro do que o plano pede):
  - na tela Rachar a conta, a sua linha em cada item não tem − / +: você fica com o que sobra, e é assim que a soma sempre bate com a sacola;
  - não entra amigo com nome vazio ou repetido (nem "Você"), para cada nome aparecer uma vez só;
  - se a parte de um amigo muda depois de ele pagar o Pix, o Pix deixa de valer e a parte dele volta para o que você paga na entrega;
  - os amigos ficam na conta até o pedido ser feito (assim dá para convidar pelo Início antes de montar a sacola); depois do pedido, a conta rachada recomeça.
- Achado da Etapa 4: no Pedido (lado da loja), "Cobrar na entrega" aparecia duas vezes; o cartão da conta rachada passou a mostrar "Já pago no Pix".
- 19/12/2026 — Etapa 5 feita na branch `etapa-5` e publicada na `main`:
  - 63 testes automáticos passando (entraram os das lojas e itens: loja nova, itens, pausar, apagar, dados, entregadores e conferência dos campos); build passando; lint sem erros nos arquivos da etapa;
  - conferência no tamanho de celular: 51 de 51 itens funcionando (barra do painel, itens, novo item, apagar, pausar, abrir e fechar a loja, dados, entregadores, cadastrar loja em 3 passos e o efeito de cada um no app do cliente);
  - os roteiros das Etapas 2, 3 e 4 rodaram de novo e continuam passando (28, 47 e 39).
- Decisões da Etapa 5 (dentro do que o plano pede):
  - lojas, itens e entregadores passaram a ficar guardados na aba, como o resto (`src/lib/catalog.ts`); os exemplos continuam em `sample-data.ts`;
  - item apagado sai de todas as listas, mas continua guardado por dentro para os pedidos antigos mostrarem o nome;
  - seção sem itens não aparece na loja do cliente;
  - o endereço "nova" fica reservado para a tela Cadastrar loja;
  - loja nova sem avaliação mostra "Nova no Zupt, ainda sem avaliações";
  - sem entregador cadastrado, a janela "Quem vai entregar?" manda cadastrar um em Dados da loja.
- Achado da Etapa 5: o celular do entregador novo aparecia sem a formatação antes de tocar em Salvar; agora já entra formatado.
- 19/12/2026 — Etapa 6 feita na branch `etapa-6` e publicada na `main`:
  - 76 testes automáticos passando (entraram os da conversa, da nota da loja, de Vendas, do celular de quem pediu e das rotas novas); build passando; lint sem erros nos arquivos da etapa;
  - conferência no tamanho de celular: 39 de 39 itens funcionando (conversa dos dois lados, mensagens prontas, texto livre, só leitura depois do fim, aviso "Nova mensagem de [loja]", Ligar dos dois lados, avaliação e problema no painel, nota da loja, Vendas com a aba nova), e nenhuma tela passa da largura num celular de 360 px;
  - os roteiros das Etapas 2, 3, 4 e 5 rodaram de novo e continuam passando (28, 47, 39 e 51; no da Etapa 5, a barra do painel agora tem também Vendas);
  - saíram os dois últimos "Em breve" (Mensagem e Ligar) e a janela "Em breve" deixou de existir no código.
- Decisões da Etapa 6 (dentro do que o plano pede):
  - a conversa começa vazia (o plano não traz mensagens de exemplo) e fica guardada na aba, como o resto;
  - enquanto o pedido não tem entregador, a linha do acompanhamento mostra a loja, só com o botão de mensagem; o Ligar aparece quando há entregador (é o celular dele que a janela mostra);
  - o pedido guarda o nome e o celular de quem pediu, para o "Ligar para o cliente"; os pedidos de exemplo são da Marina;
  - a nota da loja é a média das avaliações de exemplo com as notas enviadas no app, com uma casa depois da vírgula; o número de avaliações sobe a cada nota;
  - Vendas calcula os 8% da Zupt sobre o total dos itens e arredonda para o centavo mais próximo; a lista mostra cada pedido entregue com o valor dos itens e a taxa de entrega.
- Para a Etapa 7: nos pedidos de exemplo já entregues, o Pedido (lado da loja) mostra "Entregue às —.", porque eles não têm horário guardado (vem de antes desta etapa).
- 19/12/2026 — Etapa 7 (revisão final) feita na branch `etapa-7` e publicada na `main`:
  - roteiro novo da revisão, todo num celular pequeno (360 px): 123 de 123 conferências, passando por todos os botões das telas 1 a 21 da seção 7, pelos fluxos F1 (comprar), F2 (a loja atende), F4 (avaliar e relatar), F5 (conta) e F8 (recomeçar), e por uma varredura das 34 telas (as 32 do plano, mais as de endereço novo e de busca com todas as lojas): todas abrem, nenhuma passa da largura e nenhuma mostra "Em breve";
  - os fluxos F3 (conta rachada), F6 (cuidar da loja) e F7 (conversar e ligar), e os botões das telas 22 a 32, foram conferidos de novo pelos roteiros das Etapas 2 a 6, que continuam passando (28, 47, 39, 51 e 39); o roteiro da Etapa 1 não roda mais, porque usava o quadro "Só para teste", que o plano mandou tirar na Etapa 2;
  - 77 testes automáticos passando (entrou um que abre as 32 telas do plano); build passando; lint sem erros nos arquivos da etapa;
  - busca no código por "Em breve": nenhum resultado;
  - cores: as telas usam só os tokens; as duas exceções são as cores oficiais do "G" do Google, no botão Entrar com Google, e a página de erro do servidor que veio com o Lovable (`src/lib/error-page.ts`), que não foi mexida;
  - logo, ZMark, barra do cliente, cores e fonte Gabarito iguais aos do começo (sem mudança desde o primeiro commit).
- Achados e correções da Etapa 7:
  - em Pedidos (Anteriores), recusado e cancelado apareciam só como texto ("8 de dezembro, recusado"); agora aparecem com a etiqueta "Recusado" ou "Cancelado", como a tela 13 pede;
  - nos pedidos de exemplo já entregues, o acompanhamento mostrava "Chegou às . Bom apetite!" e o painel mostrava "Entregue às —." e "Feito às 8 de dezembro", porque esses pedidos não guardam horário; agora aparece o dia: "Chegou em 12 de dezembro", "Entregue em 12 de dezembro" e "Feito em 8 de dezembro".
- 19/12/2026 — Etapa 8 (app instalável) feita na branch `etapa-8` e publicada na `main`, a pedido do dono (fonte da verdade, versão 2):
  - entraram o manifesto do app (`public/manifest.webmanifest`: nome Zupt, tela inteira, em pé, fundo verde), os ícones feitos do mesmo desenho do `favicon.svg` (192, 512, um para o Android recortar e um para o iPhone), o service worker (`public/sw.js`) e a linha "Baixar o app" no Perfil;
  - conferido no Chrome: o manifesto é lido sem erros e o Chrome aceita instalar (nenhum erro de instalação); "Baixar o app" abre a janela de instalar do Chrome ou, sem ela, mostra como instalar pelo menu; aberto pelo ícone, a linha some; 13 de 13 conferências;
  - 80 testes automáticos passando (entraram os do app instalável); build passando; lint sem erros nos arquivos da etapa; os roteiros das Etapas 3, 6 e 7 continuam passando (47, 39 e 123);
- Decisões da Etapa 8:
  - o service worker não guarda nada no celular: cada abertura busca a versão mais nova publicada (assim o que muda no Lovable aparece na hora);
  - a tela inteira esconde as barras no Android; no iPhone a Apple não deixa esconder a barra de cima, e o app abre sem a barra do navegador;
  - a marca "Edit with Lovable" é colocada pelo Lovable, não pelo código; ela só sai pela opção do próprio Lovable.
