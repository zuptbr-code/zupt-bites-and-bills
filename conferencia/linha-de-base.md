# Linha de base da conferência

Rodada em 30/12/2026 (noite de 29/12 em Brasília), na `main` `da7421e`, no banco de teste, antes da Etapa 98. Cada etapa se compara com ela (Parte 7 do [`docs/plano-final.md`](../docs/plano-final.md)).

| Item | Resultado                                                                                                                                                       |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K1   | `bun run test`: 187 arquivos, 1.262 testes passando                                                                                                             |
| K2   | `bun run build`: sai sem erro                                                                                                                                   |
| K3   | `bunx tsc --noEmit`: 0 erros; `bunx eslint .`: 0 erros e 7 avisos                                                                                               |
| K7   | pedido completo nos 4 aparelhos: certo (pedido 1043, até "Pedido entregue" e o dono vendo em Entregues)                                                         |
| K8   | recusado (1044), cancelado pelo cliente (1045), loja fechada e sem internet: certos                                                                             |
| K9   | as 23 telas em 320, 390, 820 e 1366 px: certas                                                                                                                  |
| K10  | fotos do Início, da loja, do pedido, do Painel da loja, do app do entregador e do Painel da Zupz guardadas fora do repositório                                  |
| K11  | Financeiro da loja de exemplo, este mês, depois do pedido 1043: vendido em itens R$ 807,20, comissão da Zupz R$ 64,57, fica com a loja R$ 742,63                |
| K12  | sem conta, nos dois bancos: pedidos, perfis, cobranças, contatos e códigos recusados. Os pontos da U1 são conferidos fora do repositório, porque ele é público. |
| K15  | "Recarregar dados de teste": "Tudo voltou ao começo."                                                                                                           |

Os valores de K11 mudam com o dia e o mês (os pedidos de exemplo são de "hoje"), então só se comparam rodadas do mesmo dia.
