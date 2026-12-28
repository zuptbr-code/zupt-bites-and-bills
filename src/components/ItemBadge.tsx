// Ideia 4 do cardápio (pedido do dono, 28/12/2026): the selo of an item ("Mais pedido",
// "Especial"), chosen by the store. The pink of the other pink notices of the app.
export function ItemBadge({ badge, className = "" }: { badge: string; className?: string }) {
  return (
    <span
      data-selo=""
      className={`inline-flex h-6 max-w-full items-center rounded-full bg-tint-pink px-2.5 text-[13px] font-bold text-secondary-foreground ${className}`}
    >
      <span className="truncate">{badge}</span>
    </span>
  );
}
