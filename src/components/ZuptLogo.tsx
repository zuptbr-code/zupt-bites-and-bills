export function ZuptLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="-12 -26 314 130" role="img" aria-label="Zupt" className={className}>
      <g
        transform="skewX(-9)"
        fill="none"
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g stroke="#FFFFFF">
          <path d="M10 10H52M10 62H52" />
          <path d="M90 10V41A21 21 0 0 0 132 41V10" />
          <path d="M170 10V92" />
          <circle cx="196" cy="36" r="26" />
          <path d="M268 -14V42A20 20 0 0 0 288 62H292" />
          <path d="M252 10H290" />
        </g>
        <path d="M52 10L10 62" stroke="#FF6FA8" />
      </g>
    </svg>
  );
}
