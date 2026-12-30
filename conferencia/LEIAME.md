# Conferência no navegador

O roteiro que confere o Zupz no navegador depois de cada etapa do [`docs/plano-final.md`](../docs/plano-final.md) (Parte 7, itens K7 a K12 e K15). Ele não muda o app: só usa o app como o cliente, a loja, o entregador e o dono usariam.

- **Só no banco de teste.** O roteiro só roda no computador (`127.0.0.1` ou `localhost`), que usa o banco de teste ("zupt-teste"). Num endereço publicado, ele para na hora.
- **Contas de exemplo** de `src/lib/sample-data.ts` e `supabase/dados-de-teste.sql`: cliente, loja, entregador e dono, com a senha de exemplo.
- **No fim**, ele toca em "Recarregar dados de teste", e tudo volta ao começo.

## Como rodar

1. Abra o app no computador: `bunx vite dev --host 127.0.0.1 --port 8091 --strictPort`.
2. Rode: `node conferencia/conferir.cjs /uma/pasta/fora/do/repositorio`.
   - Precisa do Playwright com o Chromium (o ambiente do Claude já tem).
   - O resultado (`resultado.json`) e as fotos ficam na pasta indicada, nunca no repositório.

## O que ele confere

| Item | O que faz                                                                                                                                                                   |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K7   | Entra nas 4 contas e faz o pedido completo: o cliente pede (390 px), a loja aceita, prepara e chama (820 px), o entregador pega, chega e entrega com o código, e o dono vê. |
| K8   | Recusado ("Loja cheia agora" e "Nada foi cobrado"), cancelado pelo cliente, loja fechada e sem internet.                                                                    |
| K9   | As 23 telas em 320, 390, 820 e 1366 px: nada sai da tela, todo botão tem nome, toda foto tem texto, todo campo tem rótulo e o idioma é português.                           |
| K10  | Fotos das telas principais, para comparar com as da linha de base.                                                                                                          |
| K11  | Os valores do Painel da Zupz e do Financeiro da loja, para comparar.                                                                                                        |
| K12  | A leitura sem conta nos dois bancos: pedidos, perfis, cobranças, contatos e códigos têm que ser recusados. Só conta linhas, sem baixar dados.                               |
| K15  | "Recarregar dados de teste", no fim.                                                                                                                                        |

Para abrir a loja de exemplo a qualquer hora, o roteiro desliga e liga de novo o "Receber pedidos" no Painel da loja.

Os outros itens da conferência (K1 a K6, K13, K14 e K16) são os testes, o build, o eslint, o prettier, a lista dos arquivos mudados e o banco. Eles são conferidos fora deste roteiro, como diz a Parte 7.
