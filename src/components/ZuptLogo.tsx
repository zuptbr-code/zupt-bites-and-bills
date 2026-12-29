// Etapa 93 do plano do domínio (decisão DZ3): o logo escrito "zupz", aprovado pelo dono ao ver o
// desenho ("Sim, pode seguir com os dois z com o risco rosa", 29/12/2026). O mesmo traço, as mesmas
// cores e o mesmo tamanho de antes: só a última letra mudou, do "t" para um "z" igual ao primeiro.
export function ZuptLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="-12 -26 314 130" role="img" aria-label="Zupz" className={className}>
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
          <path d="M248 10H290M248 62H290" />
        </g>
        <path d="M52 10L10 62" stroke="#FF6FA8" />
        <path d="M290 10L248 62" stroke="#FF6FA8" />
      </g>
    </svg>
  );
}
