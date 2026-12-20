// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// ASSEMBLY: a robot head in black ink on a strip of warning-yellow tape.
export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  const ink = { fill: "var(--text)" };
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M2 2H62L60 12L62 22L60 32L62 42L60 52L62 62H2L4 52L2 42L4 32L2 22L4 12Z" style={{ fill: "var(--brand)" }} />
      <path fillRule="evenodd" d="M18 17H46A5 5 0 0 1 51 22V42A5 5 0 0 1 46 47H18A5 5 0 0 1 13 42V22A5 5 0 0 1 18 17ZM18.5 21.5A1 1 0 0 0 17.5 22.5V41.5A1 1 0 0 0 18.5 42.5H45.5A1 1 0 0 0 46.5 41.5V22.5A1 1 0 0 0 45.5 21.5Z" style={ink} />
      <path d="M22 27H42V34H22ZM8 26H13V38H8ZM51 26H56V38H51ZM27 47H37V54H27ZM30 9H34V17H30Z" style={ink} />
    </svg>
  );
}
