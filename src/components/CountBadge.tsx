/**
 * The pink dot with a number, on a button or a tab (fonte da verdade, seção 3.1).
 * Nothing shows when the number is zero. The parent needs `relative`.
 */
export function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs leading-none font-bold text-primary-foreground ring-2 ring-card"
    >
      {count}
    </span>
  );
}
