export function StatementSection() {
  return (
    <section className="w-full bg-white py-20 md:py-28 px-5 sm:px-8 border-b border-neutral-100">
      <div className="max-w-[1160px] mx-auto text-center">
        {/* Clean unboxed metadata strip — zero pill enclosures */}
        <p className="text-xs sm:text-sm font-medium text-[#5A626D] flex flex-wrap items-center justify-center gap-x-3 gap-y-1 tabular-nums">
          <span>We are Wayfare</span>
          <span aria-hidden="true" className="text-neutral-300">
            ·
          </span>
          <span>5,200+ Travellers Hosted Since 2019</span>
          <span aria-hidden="true" className="text-neutral-300">
            ·
          </span>
          <span>6 Flagship Sanctuaries</span>
        </p>

        {/* Centered editorial headline */}
        <h2 className="mt-8 md:mt-10 font-display font-medium text-[#111315] tracking-[-0.035em] leading-[1.06] text-[clamp(2.25rem,5.2vw,4.25rem)] text-balance max-w-3xl mx-auto">
          Wayfare means
          <span className="block sm:pl-16 md:pl-24">Going Places</span>
        </h2>

        {/* Minimalist dotted compass-route motif referencing editorial travel maps */}
        <div
          aria-hidden="true"
          className="mt-8 md:mt-10 flex items-center justify-center"
        >
          <svg
            width="220"
            height="44"
            viewBox="0 0 220 44"
            fill="none"
            className="text-[#1D4ED8]"
          >
            <circle cx="24" cy="22" r="4.5" fill="currentColor" opacity="0.35" />
            <line
              x1="34"
              y1="22"
              x2="162"
              y2="22"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.7"
            />
            <g transform="translate(184, 22)">
              <circle r="11" stroke="currentColor" strokeWidth="1.75" />
              <circle r="3" fill="currentColor" />
              <line x1="0" y1="-17" x2="0" y2="-11" stroke="currentColor" strokeWidth="1.75" />
              <line x1="0" y1="11" x2="0" y2="17" stroke="currentColor" strokeWidth="1.75" />
              <line x1="-17" y1="0" x2="-11" y2="0" stroke="currentColor" strokeWidth="1.75" />
              <line x1="11" y1="0" x2="17" y2="0" stroke="currentColor" strokeWidth="1.75" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
