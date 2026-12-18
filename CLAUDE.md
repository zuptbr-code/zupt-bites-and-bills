# Zupt — instruções para o Claude Code

Leia estes arquivos **antes de qualquer mudança**, nesta ordem:

1. [`docs/fonte-da-verdade.md`](docs/fonte-da-verdade.md) — o plano. **Nada fora dele é feito.**
2. [`docs/checklist.md`](docs/checklist.md) — em que etapa estamos e o que falta.
3. [`AGENTS.md`](AGENTS.md) — regras técnicas do projeto e do Lovable.

## Regras que nunca mudam

- Sem banco de dados, login real, pagamento real ou API externa: só dados de exemplo guardados no aparelho.
- Só o que está na fonte da verdade. Ideia nova vai para a seção 12 dela e **não é feita** sem aprovação do dono, registrada na seção 13.
- Cores, fonte e logo não mudam: tokens de `src/styles.css`; `ZuptLogo` intocável.
- Uma etapa por vez, na ordem da seção 9. Cada etapa:
  - é feita numa branch `etapa-N`;
  - só vai para a `main` com testes (`bun run test`) e build (`bun run build`) passando;
  - termina com o checklist marcado e o aviso ao dono;
  - a próxima só começa depois do "pode seguir" do dono.
- Nunca reescrever o histórico publicado: o repositório sincroniza com o Lovable.
- O dono não é programador: explicar tudo em português simples, sem termos técnicos.
