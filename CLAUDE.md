# Zupt — instruções para o Claude Code

Leia estes arquivos **antes de qualquer mudança**, nesta ordem:

1. [`docs/fonte-da-verdade.md`](docs/fonte-da-verdade.md) — o plano. **Nada fora dele é feito.**
2. [`docs/checklist.md`](docs/checklist.md) — em que etapa estamos e o que falta.
3. [`AGENTS.md`](AGENTS.md) — regras técnicas do projeto e do Lovable (a do banco mudou: ver abaixo).

## Regras que nunca mudam

- **Banco de dados (desde a Etapa 48):** só o Supabase do Zupt, projeto **"zupt-teste"** da organização **"zupt"** (`src/lib/supabase.ts`). É banco de **teste**: só o dono usa, com dados de teste, até a segurança (Etapas 55 a 59). Plano em [`docs/plano-banco.md`](docs/plano-banco.md).
  - **O Lovable não liga nem muda o banco** e o Lovable Cloud não é usado (decisão do dono, 21/12/2026). Isto vale por cima da linha "Database" do `AGENTS.md`: quem muda o banco é o Claude, numa etapa aprovada, registrando cada mudança em `supabase/migrations`.
  - Antes de cada mudança no banco, conferir que o projeto é o "zupt-teste" da organização "zupt". **Nunca** usar os projetos do Vanzeiro.
  - Nenhuma chave secreta nem senha no app ou no GitHub; a chave pública pode ficar no app.
  - Até a Etapa 54, o banco só ganha tabelas; nada é apagado ou renomeado.
- Sem login real, pagamento real ou outra API externa até a etapa de cada um no plano; o que ainda não foi para o banco continua no aparelho, com os dados de exemplo.
- Só o que está na fonte da verdade. Ideia nova vai para a seção 12 dela e **não é feita** sem aprovação do dono, registrada na seção 13.
- Cores, fonte e logo não mudam: tokens de `src/styles.css`; `ZuptLogo` intocável.
- Uma etapa por vez, na ordem da seção 9. Cada etapa:
  - é feita numa branch `etapa-N`;
  - só vai para a `main` com testes (`bun run test`) e build (`bun run build`) passando;
  - termina com o checklist marcado e o aviso ao dono;
  - a próxima só começa depois do "pode seguir" do dono.
- Nunca reescrever o histórico publicado: o repositório sincroniza com o Lovable.
- O dono não é programador: explicar tudo em português simples, sem termos técnicos.
