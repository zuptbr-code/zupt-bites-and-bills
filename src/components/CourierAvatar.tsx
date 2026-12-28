import { initialOf } from "@/lib/courier-profile";

/**
 * Etapa 80 (plano do perfil do entregador): a foto do entregador num círculo; sem foto, a
 * primeira letra do nome no círculo amarelo, como antes. O tamanho vem de className.
 */
export function CourierAvatar({
  name,
  photoUrl,
  className = "size-12 text-lg",
  alt,
}: {
  name: string;
  photoUrl: string | null | undefined;
  className?: string;
  /** Sem texto, a foto é só enfeite (o nome está ao lado). */
  alt?: string | undefined;
}) {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={alt ?? ""}
        className={`shrink-0 rounded-full bg-muted object-cover ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-sun font-bold ${className}`}
    >
      {initialOf(name)}
    </span>
  );
}
