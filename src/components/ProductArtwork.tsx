import { useState } from 'react';
import { BookOpen, Disc3, FileText, GraduationCap, Music, ScrollText } from 'lucide-react';
import ResponsiveImage from './ResponsiveImage';

interface ProductArtworkProps {
  src?: string;
  alt: string;
  title: string;
  category: string;
  sku?: string;
  className?: string;
  imageClassName?: string;
}

function CategoryGlyph({ category }: { category: string }) {
  const lower = (category || '').toLowerCase();
  if (lower.includes('audio') || lower.includes('record')) return <Disc3 size={28} strokeWidth={1.25} />;
  if (lower.includes('book') || lower.includes('monograph')) return <BookOpen size={28} strokeWidth={1.25} />;
  if (lower.includes('education') || lower.includes('guide')) return <GraduationCap size={28} strokeWidth={1.25} />;
  if (lower.includes('manuscript')) return <ScrollText size={28} strokeWidth={1.25} />;
  if (lower.includes('score') || lower.includes('sheet')) return <Music size={28} strokeWidth={1.25} />;
  return <FileText size={28} strokeWidth={1.25} />;
}

export default function ProductArtwork({
  src,
  alt,
  title,
  category,
  sku,
  className = '',
  imageClassName = '',
}: ProductArtworkProps) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-zinc-100 ${className}`}>
        <ResponsiveImage
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out ${imageClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-zinc-900 text-canvas flex flex-col justify-between p-6 ${className}`}
    >
      <div className="flex items-center justify-between text-zinc-400">
        <span className="text-[11px] tracking-widest uppercase font-medium truncate pr-4">
          {category || 'Edition'}
        </span>
        <CategoryGlyph category={category} />
      </div>

      <div className="border-t border-zinc-700/80 pt-4">
        <p className="font-serif text-lg md:text-xl leading-snug text-canvas line-clamp-2">
          {title}
        </p>
        <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400 font-mono tabular-nums">
          <span>M. A. Bakare Editions</span>
          {sku ? <span>{sku}</span> : null}
        </div>
      </div>
    </div>
  );
}
