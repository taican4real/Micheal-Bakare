interface SectionMarqueeProps {
  items: string[];
  className?: string;
}

export default function SectionMarquee({ items, className = '' }: SectionMarqueeProps) {
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      className={`marquee-wrapper w-full overflow-hidden border-y border-border-subtle bg-surface/60 py-5 select-none ${className}`}
      aria-hidden="true"
    >
      <div className="animate-editorial-marquee items-center">
        {repeated.map((label, idx) => (
          <span key={idx} className="inline-flex items-center shrink-0">
            <span className="font-serif italic text-lg sm:text-xl text-ink/80 tracking-tight px-7 sm:px-10">
              {label}
            </span>
            <span className="w-1 h-1 rounded-full bg-accent/60 shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
