import { Link, useRouter, useRouterState, type ErrorComponentProps } from "@tanstack/react-router";

import { areaHome } from "@/lib/areas";

export function ScreenNotFound({ title, text }: { title: string; text: string }) {
  // Back to the start of the area of the address (Etapa 44).
  const home = useRouterState({ select: (state) => areaHome(state.location.pathname) });
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center justify-center bg-background px-8 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-base text-muted-foreground">{text}</p>
      <Link
        to={home}
        className="mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
      >
        Voltar para o início
      </Link>
    </div>
  );
}

export function ScreenError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center justify-center bg-background px-8 text-center">
      <h1 className="text-2xl font-bold">Não foi possível abrir esta tela</h1>
      <p className="mt-2 text-base text-muted-foreground">Tente de novo em instantes.</p>
      <button
        type="button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="mt-6 h-12 rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
      >
        Tentar de novo
      </button>
    </div>
  );
}
