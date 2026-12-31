import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ResponsiveImage from './ResponsiveImage';
import LightboxModal, { LightboxImage } from './LightboxModal';
import { RuleDraw, EDITORIAL_EASE } from './ScrollReveal';

export const FEATURED_ROUNDTABLE_EVENT = {
  eyebrow: 'Featured Event · Roundtable Discussion',
  title: 'Roundtable Discussion on the Creative & Cultural Economy',
  description:
    'A roundtable discussion about creative economy, cultural economy, educational policy, youth participation, and co-creation.',
  themes: [
    'Creative Economy',
    'Cultural Economy',
    'Educational Policy',
    'Youth Participation',
    'Co-Creation',
  ],
  videoUrl: 'https://res.cloudinary.com/diiwcoarc/video/upload/v1798734184/A_pkhvgd.mp4',
  posterUrl: 'https://res.cloudinary.com/diiwcoarc/image/upload/v1798734174/C_nt4r8p.jpg',
  photos: [
    {
      url: 'https://res.cloudinary.com/diiwcoarc/image/upload/v1798734174/C_nt4r8p.jpg',
      alt: 'Roundtable discussion on creative economy, cultural economy, educational policy, youth participation, and co-creation — Photo 1',
      label: 'Photo 01',
    },
    {
      url: 'https://res.cloudinary.com/diiwcoarc/image/upload/v1798734174/B_oyxz22.jpg',
      alt: 'Roundtable discussion on creative economy, cultural economy, educational policy, youth participation, and co-creation — Photo 2',
      label: 'Photo 02',
    },
    {
      url: 'https://res.cloudinary.com/diiwcoarc/image/upload/v1798734174/d_sgko6d.jpg',
      alt: 'Roundtable discussion on creative economy, cultural economy, educational policy, youth participation, and co-creation — Photo 3',
      label: 'Photo 03',
    },
  ],
};

interface FeaturedRoundtableEventProps {
  /** Optional callback to open an image in a parent LightboxModal. When omitted, the component renders its own modal. */
  onInspectPhoto?: (image: LightboxImage) => void;
  /** Shows a subtle link to the full Media archive (useful on the homepage). */
  showMediaLink?: boolean;
  /** Renders a hairline rule above the showcase card. */
  showTopRule?: boolean;
  /** Renders a hairline rule below the showcase card. */
  showBottomRule?: boolean;
  /** Extra outer section spacing classes. */
  className?: string;
}

export default function FeaturedRoundtableEvent({
  onInspectPhoto,
  showMediaLink = false,
  showTopRule = false,
  showBottomRule = false,
  className = 'mb-16 sm:mb-24',
}: FeaturedRoundtableEventProps) {
  const [localLightbox, setLocalLightbox] = useState<LightboxImage | null>(null);

  const handleOpenPhoto = (image: LightboxImage) => {
    if (onInspectPhoto) {
      onInspectPhoto(image);
    } else {
      setLocalLightbox(image);
    }
  };

  return (
    <>
      <section
        id="featured-roundtable"
        aria-labelledby="featured-roundtable-heading"
        className={`max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 ${className}`}
      >
        {showTopRule && <RuleDraw className="mb-14 sm:mb-20" />}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="rounded-2xl sm:rounded-3xl border border-border-subtle bg-surface p-5 sm:p-8 lg:p-10"
        >
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-7 sm:mb-9 pb-6 sm:pb-8 border-b border-border-subtle">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-3">
                {FEATURED_ROUNDTABLE_EVENT.eyebrow}
              </p>
              <h2
                id="featured-roundtable-heading"
                className="font-serif text-2xl sm:text-4xl lg:text-[2.6rem] leading-[1.12] tracking-tight text-ink"
              >
                {FEATURED_ROUNDTABLE_EVENT.title}
              </h2>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed font-light">
                {FEATURED_ROUNDTABLE_EVENT.description}
              </p>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-ink-muted/90 leading-relaxed">
                {FEATURED_ROUNDTABLE_EVENT.themes.join(' · ')}
              </p>
              {showMediaLink && (
                <Link
                  to="/media"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-medium text-ink hover:text-accent border-b border-ink/30 hover:border-accent pb-0.5 pt-1 transition-colors group"
                >
                  View Media Archive
                  <ArrowRight
                    size={13}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </Link>
              )}
            </div>
          </div>

          {/* Event Video Recording */}
          <figure className="mb-5 sm:mb-6">
            <div className="aspect-video w-full rounded-xl sm:rounded-2xl overflow-hidden bg-zinc-950 border border-border-subtle">
              <video
                src={FEATURED_ROUNDTABLE_EVENT.videoUrl}
                poster={FEATURED_ROUNDTABLE_EVENT.posterUrl}
                controls
                playsInline
                preload="metadata"
                aria-label="Roundtable discussion event video"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 mt-2.5 px-0.5">
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-accent">
                Event Video Recording
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] text-ink-muted">
                1 Video &amp; 3 Event Photographs
              </span>
            </figcaption>
          </figure>

          {/* Event Photo Gallery (Same Roundtable Event) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            {FEATURED_ROUNDTABLE_EVENT.photos.map((photo, idx) => (
              <figure key={photo.url} className="group">
                <button
                  type="button"
                  onClick={() =>
                    handleOpenPhoto({
                      src: photo.url,
                      alt: photo.alt,
                      caption: FEATURED_ROUNDTABLE_EVENT.title,
                      meta: `Roundtable Discussion · ${photo.label} of 03`,
                    })
                  }
                  aria-label={`Enlarge roundtable discussion ${photo.label.toLowerCase()}`}
                  className="block w-full aspect-[4/3] rounded-xl overflow-hidden bg-zinc-200 border border-border-subtle relative text-left"
                >
                  <ResponsiveImage
                    src={photo.url}
                    alt={photo.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <Maximize2 size={14} />
                  </span>
                </button>
                <figcaption className="flex items-center justify-between mt-2 px-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                    {photo.label}
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted/80">
                    {idx === 0 ? 'Tap to enlarge' : 'Same event'}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </motion.div>

        {showBottomRule && <RuleDraw className="mt-16 sm:mt-20" />}
      </section>

      {!onInspectPhoto && (
        <LightboxModal image={localLightbox} onClose={() => setLocalLightbox(null)} />
      )}
    </>
  );
}
