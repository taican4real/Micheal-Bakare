import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Image as ImageIcon, FileText, Check, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import ResponsiveImage from '../components/ResponsiveImage';
import LightboxModal, { LightboxImage } from '../components/LightboxModal';
import FeaturedRoundtableEvent from '../components/FeaturedRoundtableEvent';
import SEO from '../components/SEO';
import { RuleDraw, EDITORIAL_EASE } from '../components/ScrollReveal';
import { SCHOLAR_LINKS, SCHOLAR_PROFILE } from '../data/scholarProfile';
import { EDITORIAL_MEDIA } from '../data/editorialMedia';

interface MediaItem {
  id: string;
  title: string;
  url: string;
  caption?: string;
  publisher?: string;
  date?: string;
  status?: string;
  linkUrl?: string;
  category?: string;
}

const DEFAULT_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'pub-jomuscom-2026',
    title: 'Heritage of Grace: An Amapiano-Infused Nigerian Choral Anthem for Christmas Thanksgiving',
    url: EDITORIAL_MEDIA.choralHall,
    caption:
      'Published in Vol. 2, No. 5, pp. 121–143 (December 2026). Examines the Amapiano log drum within contemporary Nigerian SATB choral writing.',
    publisher: 'Journal of Music Composition (JOMUSCOM)',
    date: 'Dec 2026',
    category: 'Journal Article',
    linkUrl: SCHOLAR_LINKS.jomuscom,
  },
  {
    id: 'pub-ysr-2026',
    title: 'Musicking the Structure of Deeper Christian Life Ministries',
    url: EDITORIAL_MEDIA.lectureHall,
    caption:
      'Co-authored with Opeyemi Adeyinka Asaolu. Ethnographic investigation of church sound and congregational musicking (Vol. 11, No. 2, pp. 177–200).',
    publisher: 'Yoruba Studies Review',
    date: 'Sep 2026',
    category: 'Peer-Reviewed',
    linkUrl: SCHOLAR_LINKS.ysrDoi,
  },
  {
    id: 'pub-ssr-2026',
    title:
      'Historical Significance of Kogókogó Anthem in the Cathedral Church of Holy Trinity Mọfẹ',
    url: EDITORIAL_MEDIA.manuscriptDesk,
    caption:
      'Co-authored with Opeyemi Adeyinka Asaolu (Issue 22, DOI: 10.33234/SSR.22.12). Semiotic and historical study of unity through church music in Southwest Nigeria.',
    publisher: 'Southern Semiotic Review',
    date: '2026',
    category: 'Peer-Reviewed',
    linkUrl: SCHOLAR_LINKS.ssrDoi,
  },
  {
    id: 'pub-ajrma-2026',
    title:
      'From School Choir to Professional Stage: Career Pathways in Lagos State Secondary Schools',
    url: EDITORIAL_MEDIA.grandPiano,
    caption:
      'Published in Vol. 19, No. 1, pp. 21–29 (2026). Explores how secondary school choral participation shapes professional musical careers in Lagos.',
    publisher: 'Awka Journal of Research in Music and the Arts',
    date: '2026',
    category: 'Journal Article',
    linkUrl: SCHOLAR_LINKS.googleScholar,
  },
  {
    id: 'pub-malthouse-2024',
    title: "Appraisal of Ayo Oluranti's Ingenuity in Art Music Composition (Bigi Man)",
    url: EDITORIAL_MEDIA.manuscriptDesk,
    caption:
      'Chapter 8 in Emerging Trends in Nigerian Art Music Composition and Performance, edited by Oghenemudiakevwe Igbi (Malthouse Press).',
    publisher: 'Malthouse Press',
    date: '2024',
    category: 'Book Chapter',
    linkUrl: SCHOLAR_LINKS.researchGate,
  },
  {
    id: 'pub-jonmed-2023',
    title: 'Analysis of Creative Components in Selected Songs of Don Jazzy',
    url: EDITORIAL_MEDIA.grandPiano,
    caption:
      'Published in JONMED No. 15 (May 2023, ISSN 1597-2443). Analyzes production aesthetics and creative structure in contemporary Nigerian popular music.',
    publisher: 'Journal of Nigerian Music Education',
    date: 'May 2023',
    category: 'Journal Article',
    linkUrl: SCHOLAR_LINKS.googleScholar,
  },
];

const VISUAL_HIGHLIGHTS = [
  {
    url: SCHOLAR_PROFILE.portraitUrl,
    caption: 'Dr. Micheal Adeleke Bakare — Official Portrait',
    meta: 'University of Lagos · Lagos, Nigeria',
    fig: 'Fig. 01',
  },
  {
    url: EDITORIAL_MEDIA.choralHall,
    caption: 'Choral Repertoire & Liturgical Studies',
    meta: 'Havilland Chorale · RAMBMUSCAFRICA',
    fig: 'Fig. 02',
  },
  {
    url: EDITORIAL_MEDIA.grandPiano,
    caption: 'Afro-Classic Piano & Music Education',
    meta: 'Early Childhood & Pedagogy',
    fig: 'Fig. 03',
  },
  {
    url: EDITORIAL_MEDIA.manuscriptDesk,
    caption: 'Scholarly Publishing & Manuscripts',
    meta: 'ORCID 0009-0002-5686-4353',
    fig: 'Fig. 04',
  },
];

export default function Media() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedBio, setCopiedBio] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'media'),
      (snapshot) => {
        const liveItems = snapshot.docs
          .map((doc) => {
            const d = doc.data();
            return {
              id: doc.id,
              title: d.title || 'Media Feature',
              url: d.url || '',
              caption: d.caption || d.description || '',
              publisher: d.publisher || d.outlet || 'Academic Feature',
              date:
                d.date ||
                (d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString() : 'Archive'),
              status: d.status || '',
              linkUrl: d.linkUrl || d.url || '#',
              category: d.category || 'Publication',
            } as MediaItem;
          })
          .filter(
            (m) =>
              m.status !== 'Inactive' &&
              m.status !== 'Draft' &&
              m.status !== 'inactive' &&
              m.status !== 'draft'
          );

        setMediaItems(liveItems.length > 0 ? liveItems : DEFAULT_MEDIA_ITEMS);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error listening to media items:', error);
        setMediaItems(DEFAULT_MEDIA_ITEMS);
        setIsLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const copyPressBio = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SCHOLAR_PROFILE.shortBio);
      setCopiedBio(true);
      setTimeout(() => setCopiedBio(false), 2500);
    }
  };

  return (
    <div className="w-full pb-28">
      <SEO
        title="Publications, Press & Media | Dr. Micheal Adeleke Bakare"
        description="Verified journal appearances, scholarly databases, and official biographical kit for Dr. Micheal Adeleke Bakare (University of Lagos)."
        url="/media"
      />

      {/* Editorial Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-10 sm:pt-14 sm:pb-12 md:pt-20 md:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className="max-w-3xl"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
            Journals, Profiles &amp; Speaker Kit
          </p>
          <h1 className="font-serif text-[2.2rem] sm:text-5xl md:text-7xl leading-[1.06] tracking-tight text-ink mb-6 sm:mb-7">
            Scholarly appearances &amp; media.
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-ink-muted max-w-2xl leading-relaxed font-light">
            Selected peer-reviewed journal appearances, book chapters, verified database links, and
            official biographical copy for conference hosts and presenters.
          </p>
        </motion.div>
        <RuleDraw className="mt-14" />
      </section>

      {/* Featured Event — Single Unified Roundtable Showcase (Video + 3 Photographs) */}
      <FeaturedRoundtableEvent onInspectPhoto={setLightboxImage} showBottomRule />

      {/* Clean Unboxed Media Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-16 sm:mb-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10 sm:mb-12">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-2.5">
              Archive
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-ink leading-tight">
              Publications &amp; Journal Appearances
            </h2>
          </div>
        </div>
        {isLoading ? (
          <div className="py-24 text-center text-ink-muted font-light">
            Loading media archive...
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {mediaItems.map((item, index) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.65,
                  delay: Math.min((index % 6) * 0.06, 0.25),
                  ease: EDITORIAL_EASE,
                }}
                className="group flex flex-col"
              >
                <div className="aspect-[16/10] bg-zinc-100 rounded-2xl overflow-hidden relative mb-4 border border-border-subtle">
                  {item.url ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage({
                          src: item.url,
                          alt: item.title,
                          caption: item.title,
                          meta: `${item.publisher || 'Publication'} · ${item.date}`,
                        })
                      }
                      aria-label={`Inspect ${item.title} image`}
                      className="w-full h-full block text-left"
                    >
                      <ResponsiveImage
                        src={item.url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </button>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-ink-muted">
                      <ImageIcon size={24} className="opacity-40" />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-ink-muted mb-2">
                  <span className="truncate">{item.publisher || 'Publication'}</span>
                  <span className="shrink-0 tabular-nums">{item.date}</span>
                </div>

                <h2 className="font-serif text-xl text-ink mb-2.5 group-hover:text-accent transition-colors leading-snug">
                  {item.title}
                </h2>

                {item.caption && (
                  <p className="text-sm text-ink-muted font-light leading-relaxed mb-5 line-clamp-3">
                    {item.caption}
                  </p>
                )}

                <div className="mt-auto pt-4 border-t border-border-subtle">
                  <a
                    href={
                      item.linkUrl && item.linkUrl !== '#'
                        ? item.linkUrl
                        : SCHOLAR_LINKS.googleScholar
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between w-full text-xs uppercase tracking-widest font-medium text-ink hover:text-accent transition-colors"
                  >
                    <span>View Publication</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* Curated Gallery Visual Archive with Lightbox */}
      <section className="bg-surface py-16 sm:py-24 border-y border-border-subtle mb-16 sm:mb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-3">
                Visual Overview
              </p>
              <h2 className="font-serif text-3xl md:text-5xl text-ink leading-tight">
                Portrait &amp; Practice Plates
              </h2>
            </div>
            <p className="text-xs font-mono text-ink-muted">Click any plate to enlarge</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VISUAL_HIGHLIGHTS.map((photo, pIdx) => (
              <figure key={pIdx} className="group">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src: photo.url,
                      alt: photo.caption,
                      caption: photo.caption,
                      meta: photo.meta,
                    })
                  }
                  className="block w-full aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-200 border border-border-subtle relative mb-3 text-left"
                >
                  <ResponsiveImage
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <Maximize2 size={14} />
                  </span>
                </button>
                <figcaption>
                  <div className="flex items-center justify-between text-[10px] font-mono text-accent mb-1">
                    <span>{photo.fig}</span>
                  </div>
                  <p className="text-sm font-serif text-ink leading-snug mb-1">{photo.caption}</p>
                  <p className="text-[11px] text-ink-muted font-mono">{photo.meta}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Official Speaker & Press Kit */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        <div className="bg-ink text-canvas rounded-2xl sm:rounded-3xl p-6 sm:p-14 border border-zinc-800">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                Official Speaker &amp; Press Kit
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl leading-tight text-canvas">
                Verified Biographical Summary
              </h2>
              <p className="text-zinc-300 font-light leading-[1.78] text-sm sm:text-base max-w-xl">
                {SCHOLAR_PROFILE.shortBio}
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <button
                  type="button"
                  onClick={copyPressBio}
                  className="inline-flex items-center justify-center gap-2 bg-canvas text-ink px-7 py-3.5 rounded-full font-medium text-xs uppercase tracking-widest hover:bg-zinc-200 transition-colors"
                >
                  {copiedBio ? (
                    <Check size={15} className="text-emerald-700" />
                  ) : (
                    <FileText size={15} />
                  )}
                  {copiedBio ? 'Bio Copied' : 'Copy Official Bio'}
                </button>

                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 border border-zinc-700 text-canvas px-7 py-3.5 rounded-full font-medium text-xs uppercase tracking-widest hover:border-canvas transition-colors"
                >
                  Speaking Inquiries
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-zinc-800 lg:pl-12">
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-zinc-400 pb-4 border-b border-zinc-800">
                Verified Identifiers
              </h3>
              <dl className="divide-y divide-zinc-800/80 text-sm">
                <div className="py-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <dt className="text-zinc-400">Google Scholar</dt>
                  <dd>
                    <a
                      href={SCHOLAR_LINKS.googleScholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-canvas hover:underline font-mono text-xs inline-flex items-center gap-1"
                    >
                      nTSKdToAAAAJ <ArrowUpRight size={13} />
                    </a>
                  </dd>
                </div>
                <div className="py-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <dt className="text-zinc-400">ResearchGate</dt>
                  <dd>
                    <a
                      href={SCHOLAR_LINKS.researchGate}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-canvas hover:underline font-mono text-xs inline-flex items-center gap-1"
                    >
                      Micheal-Bakare-3 <ArrowUpRight size={13} />
                    </a>
                  </dd>
                </div>
                <div className="py-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <dt className="text-zinc-400">ORCID iD</dt>
                  <dd>
                    <a
                      href={SCHOLAR_LINKS.orcid}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-canvas hover:underline font-mono text-xs inline-flex items-center gap-1"
                    >
                      {SCHOLAR_PROFILE.orcidId} <ArrowUpRight size={13} />
                    </a>
                  </dd>
                </div>
                <div className="py-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <dt className="text-zinc-400">Memberships</dt>
                  <dd className="font-mono text-xs text-zinc-200">ISME · ANIM · SOMEN · PASMAE</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
