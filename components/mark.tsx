import Link from "next/link";

/** The way-out pictogram: a doorway with an arrow leaving it. */
export function Pictogram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 3H3v18h9" />
      <path d="M10 12h13" />
      <path d="M19 7l5 5-5 5" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 text-[1.375rem] font-extrabold tracking-tight no-underline"
    >
      <Pictogram className="h-6 w-7" />
      <span className="translate-y-[0.06em]">Exitmark</span>
    </Link>
  );
}
