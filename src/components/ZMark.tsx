/** The small Z used as a sign for orders. */
export function ZMark({
  className,
  topClassName = "stroke-primary",
  bottomClassName = "stroke-primary",
}: {
  className?: string;
  topClassName?: string;
  bottomClassName?: string;
}) {
  return (
    <svg viewBox="0 0 48 40" aria-hidden className={className}>
      <g fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 34H41" className={bottomClassName} />
        <path d="M7 6H41L7 34" className={topClassName} />
      </g>
    </svg>
  );
}
