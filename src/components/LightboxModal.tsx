import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { EDITORIAL_EASE } from './ScrollReveal';

export interface LightboxImage {
  src: string;
  alt: string;
  caption?: string;
  meta?: string;
}

interface LightboxModalProps {
  image: LightboxImage | null;
  onClose: () => void;
}

export default function LightboxModal({ image, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!image) return;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [image, onClose]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={image.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] bg-ink/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-10"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-canvas flex items-center justify-center transition-colors z-10"
          >
            <X size={20} />
          </button>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full flex flex-col items-center"
          >
            <div className="max-h-[70dvh] sm:max-h-[76vh] w-full flex items-center justify-center overflow-hidden rounded-xl">
              <img
                src={image.src}
                alt={image.alt}
                referrerPolicy="no-referrer"
                className="max-h-[70dvh] sm:max-h-[76vh] w-auto object-contain rounded-xl shadow-2xl"
              />
            </div>

            {(image.caption || image.meta) && (
              <div className="mt-6 text-center max-w-2xl">
                {image.caption && (
                  <p className="font-serif text-lg sm:text-xl text-canvas">{image.caption}</p>
                )}
                {image.meta && (
                  <p className="font-mono text-xs uppercase tracking-widest text-zinc-400 mt-1.5">
                    {image.meta}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
