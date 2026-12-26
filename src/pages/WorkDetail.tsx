import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { PortfolioWork } from '../types';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Play,
  Pause,
  Music,
  BookOpen,
  Share2,
  Check,
  Maximize2,
  Copy,
} from 'lucide-react';
import { motion } from 'motion/react';
import SEO from '../components/SEO';
import ResponsiveImage from '../components/ResponsiveImage';
import LightboxModal, { LightboxImage } from '../components/LightboxModal';
import { RuleDraw, EDITORIAL_EASE } from '../components/ScrollReveal';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { type DetailedWork, REAL_WORKS_ARCHIVE, REAL_WORKS_MAP } from '../data/scholarProfile';

export default function WorkDetail() {
  const { id } = useParams();
  const [work, setWork] = useState<PortfolioWork | null>(null);
  const [extraData, setExtraData] = useState<{
    venue?: string;
    doi?: string;
    sections?: string[];
    instrumentation?: string;
    citation?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);

  const { playTrack, currentTrack, isPlaying } = useAudioPlayer();

  useEffect(() => {
    const fetchWork = async () => {
      try {
        if (!id) return;
        setIsLoading(true);
        setError(null);

        const docRef = doc(db, 'portfolio', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const fallbackData: Partial<DetailedWork> = REAL_WORKS_MAP[id] || {};

          setWork({
            id: docSnap.id,
            title: data.title || fallbackData.title || 'Untitled Work',
            category: data.category || data.type || fallbackData.category || 'Publications',
            role: data.role || fallbackData.role || 'Author',
            year: data.year || fallbackData.year || '',
            collaborators: data.collaborators || fallbackData.collaborators || '',
            coverImageUrl:
              data.coverImageUrl ||
              data.featuredImageUrl ||
              data.imageUrl ||
              fallbackData.coverImageUrl ||
              '',
            description: data.description || fallbackData.description || '',
            gallery: data.gallery || fallbackData.gallery || [],
            videoUrl: data.videoUrl || fallbackData.videoUrl || '',
            audioMetadata: data.audioMetadata || fallbackData.audioMetadata || '',
            audioStreamUrl: data.audioStreamUrl || fallbackData.audioStreamUrl || '',
            externalLinks: data.externalLinks || fallbackData.externalLinks || [],
            relatedWorks: data.relatedWorks || fallbackData.relatedWorks || [],
            seoTitle: data.seoTitle || data.title || 'Work Archive',
            seoDescription: data.seoDescription || data.description || '',
            status: data.status || 'published',
          } as PortfolioWork);

          setExtraData({
            venue: data.venue || fallbackData.venue,
            doi: data.doi || fallbackData.doi,
            sections: data.sections || data.movements || fallbackData.sections,
            instrumentation: data.instrumentation || data.orchestration || fallbackData.instrumentation,
            citation: data.citation || fallbackData.citation,
          });
        } else if (REAL_WORKS_MAP[id]) {
          const item = REAL_WORKS_MAP[id];
          setWork(item);
          setExtraData({
            venue: item.venue,
            doi: item.doi,
            sections: item.sections,
            instrumentation: item.instrumentation,
            citation: item.citation,
          });
        } else {
          setError('This entry could not be found in the archive.');
        }
      } catch (err) {
        console.error('Error loading work details:', err);
        if (id && REAL_WORKS_MAP[id]) {
          const item = REAL_WORKS_MAP[id];
          setWork(item);
          setExtraData({
            venue: item.venue,
            doi: item.doi,
            sections: item.sections,
            instrumentation: item.instrumentation,
            citation: item.citation,
          });
        } else {
          setError('Unable to load work details.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchWork();
  }, [id]);

  const handleAudioPreview = () => {
    if (!work || !work.audioStreamUrl) return;
    playTrack({
      title: work.title,
      artist: work.role || 'Dr. Micheal Adeleke Bakare',
      url: work.audioStreamUrl,
      coverUrl: work.coverImageUrl,
    });
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleCopyCitation = () => {
    if (extraData.citation && navigator.clipboard) {
      navigator.clipboard.writeText(extraData.citation);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2500);
    }
  };

  const isCurrentAudioPlaying =
    Boolean(work?.audioStreamUrl) && currentTrack?.url === work?.audioStreamUrl && isPlaying;

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-canvas">
        <div className="w-10 h-10 border-2 border-zinc-300 border-t-ink rounded-full animate-spin mb-4" />
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          Accessing Archive...
        </p>
      </div>
    );
  }

  if (error || !work) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center bg-canvas">
        <h1 className="font-serif text-4xl mb-4 text-ink">Work Not Found</h1>
        <p className="text-ink-muted mb-8 max-w-md font-light">
          {error || 'This work could not be retrieved from the archive.'}
        </p>
        <Link
          to="/works"
          className="bg-ink text-canvas px-8 py-4 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
        >
          Return to Archive
        </Link>
      </div>
    );
  }

  const currentIdx = REAL_WORKS_ARCHIVE.findIndex((w) => w.id === work.id);
  const prevWork =
    currentIdx > 0
      ? REAL_WORKS_ARCHIVE[currentIdx - 1]
      : REAL_WORKS_ARCHIVE[REAL_WORKS_ARCHIVE.length - 1];
  const nextWork =
    currentIdx >= 0 && currentIdx < REAL_WORKS_ARCHIVE.length - 1
      ? REAL_WORKS_ARCHIVE[currentIdx + 1]
      : REAL_WORKS_ARCHIVE[0];

  return (
    <div className="w-full pb-28 bg-canvas">
      <SEO
        title={`${work.title} | Dr. Micheal Adeleke Bakare`}
        description={
          work.description
            ? work.description.slice(0, 160)
            : `Archive entry for ${work.title} by Dr. Micheal Adeleke Bakare.`
        }
        url={`/works/${work.id}`}
        type="article"
      />

      {/* Top Entry Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10 pb-5 sm:pb-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/works"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-ink-muted hover:text-ink transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
            All Works
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-medium text-ink-muted hover:text-ink transition-colors"
          >
            {copiedShare ? (
              <>
                <Check size={14} className="text-emerald-700" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 size={14} />
                <span>Share Entry</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Museum Accession Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-4 pb-10 sm:pb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className="max-w-4xl"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-widest text-accent uppercase mb-5">
            <span>{work.category}</span>
            {work.year && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{work.year}</span>
              </>
            )}
            {work.role && (
              <>
                <span aria-hidden="true">·</span>
                <span>{work.role}</span>
              </>
            )}
          </div>
          <h1 className="font-serif text-[1.9rem] sm:text-4xl md:text-5xl lg:text-6xl leading-[1.1] tracking-tight text-ink mb-5 sm:mb-6">
            {work.title}
          </h1>
          {extraData.venue && (
            <p className="text-base sm:text-lg text-ink-muted font-light italic font-serif">
              {extraData.venue}
            </p>
          )}
        </motion.div>
      </section>

      {/* Primary Media with Lightbox Zoom */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-12 sm:mb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.1, ease: EDITORIAL_EASE }}
          className="aspect-video w-full bg-zinc-950 rounded-2xl overflow-hidden relative border border-border-subtle shadow-sm"
        >
          {work.videoUrl && work.videoUrl.includes('http') ? (
            <div className="w-full h-full relative">
              {work.videoUrl.includes('youtube.com') || work.videoUrl.includes('vimeo.com') ? (
                <iframe
                  src={work.videoUrl}
                  title={work.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  controls
                  poster={work.coverImageUrl}
                  src={work.videoUrl}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ) : work.coverImageUrl ? (
            <div className="w-full h-full relative group">
              <ResponsiveImage
                src={work.coverImageUrl}
                alt={work.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                forceEager={true}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />

              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: work.coverImageUrl!,
                    alt: work.title,
                    caption: work.title,
                    meta: `${work.category}${work.year ? ` · ${work.year}` : ''}`,
                  })
                }
                aria-label="Inspect image fullscreen"
                className="absolute top-5 right-5 w-10 h-10 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center opacity-80 group-hover:opacity-100 hover:bg-black/70 transition-all"
              >
                <Maximize2 size={16} />
              </button>

              {work.audioStreamUrl && (
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-10 sm:left-10 flex items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={handleAudioPreview}
                    className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-full bg-canvas text-ink flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-transform"
                    aria-label={isCurrentAudioPlaying ? 'Pause Audio' : 'Play Audio'}
                  >
                    {isCurrentAudioPlaying ? (
                      <Pause size={18} className="sm:w-[22px] sm:h-[22px]" fill="currentColor" />
                    ) : (
                      <Play size={18} fill="currentColor" className="ml-0.5 sm:w-[22px] sm:h-[22px]" />
                    )}
                  </button>
                  <div className="text-canvas min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-widest opacity-80">
                      {isCurrentAudioPlaying ? 'Now Playing' : 'Listen to Excerpt'}
                    </p>
                    <p className="font-serif text-sm sm:text-lg truncate">{work.audioMetadata}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-canvas p-12 text-center">
              <BookOpen size={36} className="opacity-40 mb-4" />
              <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 mb-2">
                {work.category} Archive
              </span>
              <h2 className="font-serif text-2xl md:text-3xl text-canvas max-w-xl font-normal">
                {work.title}
              </h2>
            </div>
          )}
        </motion.div>
      </section>

      {/* Details Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-16 sm:mb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-20 items-start">
          {/* Hairline Accession Metadata Rail */}
          <aside className="lg:col-span-4 order-2 lg:order-1">
            <div className="lg:sticky lg:top-28 border-t border-border-subtle">
              <dl className="divide-y divide-border-subtle">
                <div className="py-5">
                  <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-1.5">
                    Role
                  </dt>
                  <dd className="text-base font-medium text-ink">{work.role || 'Author'}</dd>
                </div>

                {work.year && (
                  <div className="py-5">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-1.5">
                      Year
                    </dt>
                    <dd className="font-serif text-2xl text-ink tabular-nums">{work.year}</dd>
                  </div>
                )}

                {work.collaborators && (
                  <div className="py-5">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-1.5">
                      Co-Authors / Venue
                    </dt>
                    <dd className="text-sm text-ink-muted font-light leading-relaxed">
                      {work.collaborators}
                    </dd>
                  </div>
                )}

                {extraData.doi && (
                  <div className="py-5">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-1.5">
                      DOI
                    </dt>
                    <dd className="font-mono text-xs text-ink break-all tabular-nums">
                      {extraData.doi}
                    </dd>
                  </div>
                )}

                {extraData.instrumentation && (
                  <div className="py-5">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-1.5">
                      Scoring / Forces
                    </dt>
                    <dd className="text-sm text-ink-muted font-light leading-relaxed">
                      {extraData.instrumentation}
                    </dd>
                  </div>
                )}
              </dl>

              {work.externalLinks && work.externalLinks.length > 0 && (
                <div className="pt-6 border-t border-border-subtle">
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-3">
                    Verified Links
                  </h3>
                  <ul className="divide-y divide-border-subtle/70">
                    {work.externalLinks.map((link, idx) => (
                      <li key={idx}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between py-3 text-sm text-ink hover:text-accent transition-colors group"
                        >
                          <span>{link.title}</span>
                          <ExternalLink
                            size={14}
                            className="text-ink-muted group-hover:text-accent shrink-0"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-7">
                <Link
                  to="/contact"
                  state={{ selectedService: `Inquiry regarding: ${work.title}` }}
                  className="w-full inline-flex items-center justify-center gap-2 text-xs uppercase tracking-widest font-medium py-4 px-5 bg-ink text-canvas hover:bg-zinc-800 transition-colors rounded-full"
                >
                  <Music size={14} />
                  Request Score or Paper
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Reading Column */}
          <div className="lg:col-span-8 order-1 lg:order-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted mb-6 pb-4 border-b border-border-subtle">
              Abstract &amp; Overview
            </p>

            <div className="text-base sm:text-lg lg:text-[1.15rem] font-light leading-[1.82] text-ink-muted space-y-6 mb-12">
              {work.description
                ? work.description.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className={idx === 0 ? 'editorial-dropcap text-ink/90' : ''}>
                      {paragraph}
                    </p>
                  ))
                : null}
            </div>

            {extraData.citation && (
              <div className="my-10 sm:my-12 p-5 sm:p-8 bg-surface border border-border-subtle rounded-2xl">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
                    Suggested Citation
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCitation}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-medium text-ink hover:text-accent transition-colors shrink-0"
                  >
                    {copiedCitation ? (
                      <>
                        <Check size={14} className="text-emerald-700" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} /> Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-ink font-mono leading-relaxed break-words">
                  {extraData.citation}
                </p>
              </div>
            )}

            {extraData.sections && extraData.sections.length > 0 && (
              <div className="mt-12 pt-10 border-t border-border-subtle">
                <h3 className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mb-6">
                  Structural Outline &amp; Key Themes
                </h3>
                <div className="divide-y divide-border-subtle border-y border-border-subtle">
                  {extraData.sections.map((sec, idx) => (
                    <div key={idx} className="py-4 flex items-center justify-between gap-4">
                      <span className="font-serif text-lg text-ink">{sec}</span>
                      <span className="font-mono text-xs text-ink-muted shrink-0">0{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {work.gallery && work.gallery.length > 0 && (
              <div className="mt-16 pt-12 border-t border-border-subtle">
                <h3 className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mb-6">
                  Additional Visuals
                </h3>
                <div className="grid sm:grid-cols-2 gap-6">
                  {work.gallery.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setLightboxImage({
                          src: imgUrl,
                          alt: `${work.title} visual ${idx + 1}`,
                          caption: work.title,
                          meta: `Plate 0${idx + 1}`,
                        })
                      }
                      className="group aspect-[4/3] bg-zinc-100 rounded-2xl overflow-hidden border border-border-subtle relative text-left"
                    >
                      <ResponsiveImage
                        src={imgUrl}
                        alt={`${work.title} visual ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Previous / Next Archive Navigation */}
      {prevWork && nextWork && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10">
          <RuleDraw className="mb-10" />
          <div className="grid sm:grid-cols-2 gap-8 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
            <Link
              to={`/works/${prevWork.id}`}
              className="group py-4 sm:pr-8 flex flex-col items-start"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-3">
                <ArrowLeft size={13} className="group-hover:-translate-x-1 transition-transform" />
                Previous Entry
              </span>
              <span className="font-serif text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors line-clamp-2">
                {prevWork.title}
              </span>
            </Link>

            <Link
              to={`/works/${nextWork.id}`}
              className="group py-4 sm:pl-8 pt-8 sm:pt-4 flex flex-col sm:items-end sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-3">
                Next Entry
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="font-serif text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors line-clamp-2">
                {nextWork.title}
              </span>
            </Link>
          </div>
        </section>
      )}

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
