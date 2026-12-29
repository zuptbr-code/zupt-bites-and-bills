<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Project rules

- All photo paths live in `src/lib/photos.ts`; screens import from it, never from `src/assets` directly. Why: stores will replace the example photos later.
- Colors and the font are tokens in `src/styles.css` (brand, tints, primary, secondary); screens use token classes only. Why: later screens must share one theme.
- The logo is `src/components/ZuptLogo.tsx`, kept byte-faithful to the owner's SVG. Why: the owner forbids redrawing it. The one exception: the "zupz" drawing of Etapa 93 in `docs/plano-dominio.md`, approved by the owner on 29/12/2026 after seeing it.
- Example stores, menus and the example order live only in `src/lib/sample-data.ts`, marked as example. Why: real data replaces them in one place.
- Cart and money rules are pure functions in `src/lib/cart.ts`, in integer cents, tested in `src/test/cart.test.ts`; screens never compute money themselves. Why: the owner checks the totals to the cent.
- App-wide cart state and the shared notices come from `src/components/AppProvider.tsx` (`useApp`). Why: every screen shares one cart.
- `docs/fonte-da-verdade.md` is the source of truth and `docs/checklist.md` tracks it: build only what the plan lists, one stage at a time, and tick the checklist. Why: the owner forbids anything outside the plan.
