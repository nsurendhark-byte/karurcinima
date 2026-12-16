export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cinema-gold via-amber-400 to-cinema-red p-[1.5px] shadow-lg shadow-cinema-gold/10">
        <span className="flex h-full w-full items-center justify-center rounded-[7px] bg-cinema-black">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-cinema-gold"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 4v16" strokeLinecap="round" />
            <path d="M16 4l-7 8 7 8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="18.5" cy="12" r="2" fill="#E5243B" stroke="none" />
          </svg>
        </span>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-extrabold tracking-[0.14em] text-white">
            KARUR <span className="text-cinema-gold">CINEMAS</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-cinema-muted">
            Karur · Tamil Nadu
          </span>
        </span>
      )}
    </span>
  );
}
