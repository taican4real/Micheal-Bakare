import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  ParallaxFrame,
  RuleDraw,
  EDITORIAL_EASE,
} from '../components/ScrollReveal';
import SectionMarquee from '../components/SectionMarquee';
import {
  ArrowRight,
  ArrowUpRight,
  Library,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ShoppingBag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import ResponsiveImage from '../components/ResponsiveImage';
import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PortfolioWork as Work } from '../types';
import { REAL_WORKS_ARCHIVE, SCHOLAR_LINKS, SCHOLAR_PROFILE } from '../data/scholarProfile';
import { EDITORIAL_MEDIA } from '../data/editorialMedia';

interface HighlightItem {
  id?: string;
  quote: string;
  author: string;
  role: string;
}

const DEFAULT_RESEARCH_HIGHLIGHTS: HighlightItem[] = [
  {
    quote:
      'Preserving Yorùbá musical culture through early childhood music education, folk rhymes, lullabies, and structured school choral pathways across Lagos State.',
    author: 'Music Education & Pedagogy',
    role: 'JONMED (2019, 2022) · AJRMA (2026)',
  },
  {
    quote:
      'Examining how contemporary idioms—from the Amapiano log drum to modern production aesthetics—intersect with sacred choral composition and Nigerian art music.',
    author: 'Composition & Popular Music',
    role: 'JOMUSCOM (2026) · Malthouse Press (2024) · JONMED (2023)',
  },
  {
    quote:
      'Investigating church sound, congregational musicking, semiotic unity, and biblical music therapy in Nigerian Christian communities.',
    author: 'Musicology & Church Music',
    role: 'Yoruba Studies Review (2026) · Southern Semiotic Review (2026)',
  },
  {
    quote:
      'Directing the Lagos-based Havilland Chorale and leading gospel music stewardship and training through RAMBMUSCAFRICA.',
    author: 'Choral Direction & Leadership',
    role: 'ISME · ANIM · SOMEN · PASMAE',
  },
];

const DEFAULT_FEATURED_WORKS: Work[] = [
  REAL_WORKS_ARCHIVE[0], // Heritage of Grace (2026)
  REAL_WORKS_ARCHIVE[1], // Musicking Deeper Christian Life (2026)
  REAL_WORKS_ARCHIVE[3], // From School Choir to Professional Stage (2026)
];

const MARQUEE_DISCIPLINES = [
  'Music Education',
  'African Art Music',
  'Choral Composition',
  'Church Music Ethnography',
  'Popular Music Analysis',
  'Gender Studies in Music',
  'Early Childhood Pedagogy',
  'Afro-Classic Piano',
];

export default function Home() {
  const [featuredWorks, setFeaturedWorks] = useState<Work[]>([]);
  const [isLoadingWorks, setIsLoadingWorks] = useState(true);

  const [highlights, setHighlights] = useState<HighlightItem[]>(DEFAULT_RESEARCH_HIGHLIGHTS);
  const [hasLiveTestimonials, setHasLiveTestimonials] = useState(false);
  const [currentHighlight, setCurrentHighlight] = useState(0);

  // Subscribe in real-time to both Testimonials and Portfolio uploads
  useEffect(() => {
    const unsubTestimonials = onSnapshot(
      collection(db, 'testimonials'),
      (snapshot) => {
        const liveItems = snapshot.docs
          .map((doc) => {
            const d = doc.data();
            return {
              id: doc.id,
              quote: d.quote || d.text || '',
              author: d.author || d.name || 'Collaborator',
              role: d.company || d.role || d.position || '',
              status: d.status || '',
            };
          })
          .filter(
            (t) =>
              t.quote &&
              t.status !== 'Inactive' &&
              t.status !== 'Draft' &&
              t.status !== 'inactive' &&
              t.status !== 'draft'
          );

        if (liveItems.length > 0) {
          setHighlights(liveItems);
          setHasLiveTestimonials(true);
        } else {
          setHighlights(DEFAULT_RESEARCH_HIGHLIGHTS);
          setHasLiveTestimonials(false);
        }
      },
      (error) => {
        console.error('Error fetching live testimonials:', error);
      }
    );

    const unsubPortfolio = onSnapshot(
      collection(db, 'portfolio'),
      (snapshot) => {
        const data = snapshot.docs
          .map((doc) => {
            const d = doc.data();
            const statusStr = String(d.status || '').toLowerCase();
            return {
              id: doc.id,
              title: d.title || 'Untitled Work',
              description: d.description || '',
              year: d.year || '',
              category: d.category || d.type || 'Publications',
              role: d.role || '',
              collaborators: d.collaborators || '',
              coverImageUrl: d.coverImageUrl || d.featuredImageUrl || d.imageUrl || '',
              gallery: d.gallery || [],
              videoUrl: d.videoUrl || '',
              audioMetadata: d.audioMetadata || '',
              audioStreamUrl: d.audioStreamUrl || '',
              externalLinks: d.externalLinks || [],
              relatedWorks: d.relatedWorks || [],
              seoTitle: d.seoTitle || '',
              seoDescription: d.seoDescription || '',
              status: (statusStr === 'draft' ? 'draft' : 'published') as 'published' | 'draft',
            } as Work;
          })
          .filter((w) => w.status !== 'draft');

        data.sort((a, b) => Number(b.year || 0) - Number(a.year || 0));

        if (data.length > 0) {
          setFeaturedWorks(data.slice(0, 3));
        } else {
          setFeaturedWorks(DEFAULT_FEATURED_WORKS);
        }
        setIsLoadingWorks(false);
      },
      (error) => {
        console.error('Error fetching live portfolio works:', error);
        setFeaturedWorks(DEFAULT_FEATURED_WORKS);
        setIsLoadingWorks(false);
      }
    );

    return () => {
      unsubTestimonials();
      unsubPortfolio();
    };
  }, []);

  const totalHighlights = highlights.length || 1;
  const activeIdx = currentHighlight % totalHighlights;
  const activeItem = highlights[activeIdx] || DEFAULT_RESEARCH_HIGHLIGHTS[0];

  const nextHighlight = () => setCurrentHighlight((prev) => (prev + 1) % totalHighlights);
  const prevHighlight = () =>
    setCurrentHighlight((prev) => (prev - 1 + totalHighlights) % totalHighlights);

  return (
    <div className="w-full">
      <SEO
        title="Dr. Micheal Adeleke Bakare | Music Educator, Musicologist & Composer"
        description="Official website of Dr. Micheal Adeleke Bakare (Ph.D., University of Lagos). Explore peer-reviewed publications, choral compositions, research archive, and music education consulting."
        url="/"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Dr. Micheal Adeleke Bakare Home',
          description:
            'Official academic portfolio, publications archive, choral compositions, and consulting platform for Dr. Micheal Adeleke Bakare.',
        }}
      />

      {/* Architectural Split Hero */}
      <section className="relative w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-12 sm:pt-12 sm:pb-16 md:pt-16 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
            {/* Left: Editorial Masthead */}
            <div className="lg:col-span-7 flex flex-col justify-between py-2">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
                  className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8"
                >
                  <span className="w-8 sm:w-10 h-px bg-accent shrink-0" />
                  <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-ink-muted">
                    {SCHOLAR_PROFILE.displayName}, {SCHOLAR_PROFILE.degree} · UNILAG
                  </p>
                </motion.div>

                <motion.h1
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.08 } },
                  }}
                  className="font-serif text-[2.35rem] sm:text-[3.75rem] lg:text-[5rem] leading-[1.05] tracking-[-0.02em] text-ink mb-6 sm:mb-9"
                >
                  {['Music Educator,', 'Musicologist &', 'Composer.'].map((line, idx) => (
                    <span key={idx} className="block overflow-hidden pb-2 -mb-2">
                      <motion.span
                        className={`block origin-bottom-left ${idx === 2 ? 'italic font-normal text-ink/90' : ''}`}
                        variants={{
                          hidden: { y: '110%', opacity: 0 },
                          visible: {
                            y: 0,
                            opacity: 1,
                            transition: { duration: 0.95, ease: EDITORIAL_EASE },
                          },
                        }}
                      >
                        {line}
                      </motion.span>
                    </span>
                  ))}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.45, ease: EDITORIAL_EASE }}
                  className="text-base sm:text-lg text-ink-muted max-w-xl leading-relaxed font-light mb-10"
                >
                  Scholar, Afro-classic pianist, and choral director affiliated with the Department
                  of Music and Sound Production, University of Lagos (UNILAG), and Meadow Hall
                  College of Education. Founder of RAMBMUSCAFRICA and director of Havilland Chorale.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.65, ease: EDITORIAL_EASE }}
                className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-6 border-t border-border-subtle"
              >
                <Link
                  to="/works"
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-ink text-canvas px-8 py-4 rounded-full font-medium text-sm hover:bg-zinc-800 transition-colors group"
                >
                  Explore Archive
                  <ArrowRight
                    size={16}
                    className="ml-2 group-hover:translate-x-1 transition-transform"
                  />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-ink py-2 font-medium text-sm border-b border-ink/30 hover:border-ink transition-colors"
                >
                  Browse Editions
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-ink-muted hover:text-ink py-2 font-medium text-sm transition-colors"
                >
                  Inquire
                  <ArrowUpRight size={15} />
                </Link>
              </motion.div>
            </div>

            {/* Right: Museum Portrait Frame */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.0, delay: 0.2, ease: EDITORIAL_EASE }}
              className="lg:col-span-5 flex flex-col"
            >
              <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] aspect-[4/5] lg:aspect-auto rounded-2xl overflow-hidden bg-zinc-200 border border-border-subtle shadow-sm group">
                <ResponsiveImage
                  src={SCHOLAR_PROFILE.portraitUrl}
                  alt="Dr. Micheal Adeleke Bakare Headshot Portrait"
                  className="object-cover object-top w-full h-full transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                  referrerPolicy="no-referrer"
                  forceEager={true}
                />
              </div>
              <div className="flex items-center justify-between pt-3 text-[11px] font-mono text-ink-muted">
                <span>Fig. 01 — Official Portrait</span>
                <span>Lagos, Nigeria</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Full-width Architectural Key Facts Ribbon */}
        <div className="border-t border-border-subtle bg-surface/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-2 lg:grid-cols-4 divide-x divide-border-subtle">
            {[
              { label: 'Published & Choral Works', value: `${REAL_WORKS_ARCHIVE.length}+` },
              { label: 'Scholarly Span', value: '2019–2026' },
              { label: 'Global Associations', value: '04' },
              { label: 'ORCID Identifier', value: '0009-0002-5686-4353', mono: true },
            ].map((stat, idx) => (
              <div
                key={idx}
                className={`py-5 sm:py-8 ${idx % 2 === 0 ? 'pr-3 sm:pr-6 lg:pr-8' : 'pl-3 sm:pl-6 lg:pl-8'} ${
                  idx > 0 ? 'lg:pl-8' : ''
                } ${idx >= 2 ? 'border-t lg:border-t-0 border-border-subtle' : ''}`}
              >
                <p
                  className={`${
                    stat.mono
                      ? 'font-mono text-[11px] sm:text-sm md:text-base tracking-tight pt-1 sm:pt-1.5 break-all leading-snug'
                      : 'font-serif text-xl sm:text-3xl tracking-tight'
                  } text-ink tabular-nums`}
                >
                  {stat.value}
                </p>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest text-ink-muted mt-1 leading-snug">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Discipline Marquee */}
      <SectionMarquee items={MARQUEE_DISCIPLINES} />

      {/* Selected Publications & Works — Asymmetric Editorial Bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <ScrollReveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-3">
              01 · Research &amp; Repertoire
            </p>
            <h2 className="font-serif text-4xl md:text-5xl text-ink tracking-tight">
              Selected Works
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <Link
              to="/works"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-ink hover:text-ink-muted border-b border-ink/30 hover:border-ink pb-1 transition-colors group"
            >
              View Complete Archive ({REAL_WORKS_ARCHIVE.length})
              <ArrowRight
                size={15}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </ScrollReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {isLoadingWorks ? (
            <div className="col-span-12 py-28 flex justify-center text-ink-muted font-light">
              Accessing archive...
            </div>
          ) : featuredWorks.length > 0 ? (
            <>
              {/* Lead Featured Work with Scroll-Linked Parallax */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                className="lg:col-span-7"
              >
                <Link
                  to={`/works/${featuredWorks[0].id}`}
                  className="group block relative overflow-hidden rounded-2xl aspect-[4/4] sm:aspect-[5/4] lg:aspect-auto lg:h-full lg:min-h-[580px] bg-zinc-900 border border-border-subtle"
                >
                  <ParallaxFrame className="w-full h-full" offset={22}>
                    {featuredWorks[0].coverImageUrl ? (
                      <ResponsiveImage
                        src={featuredWorks[0].coverImageUrl}
                        alt={featuredWorks[0].title}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-zinc-900" />
                    )}
                  </ParallaxFrame>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

                  <div className="absolute inset-0 p-5 sm:p-11 flex flex-col justify-between z-10">
                    <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono text-white/85 uppercase tracking-widest">
                      <span>{featuredWorks[0].category}</span>
                      {featuredWorks[0].year && (
                        <span className="tabular-nums">{featuredWorks[0].year}</span>
                      )}
                    </div>

                    <div>
                      <p className="text-white/75 text-[11px] sm:text-xs uppercase tracking-widest mb-2 sm:mb-3">
                        {featuredWorks[0].role || 'Author'}
                      </p>
                      <h3 className="text-canvas font-serif text-xl sm:text-4xl mb-4 sm:mb-5 leading-[1.15] max-w-xl group-hover:text-white transition-colors">
                        {featuredWorks[0].title}
                      </h3>
                      <span className="text-white text-xs uppercase tracking-widest font-medium inline-flex items-center gap-2 border-b border-white/40 group-hover:border-white pb-1 transition-colors">
                        Read Entry &amp; Citation
                        <ArrowRight
                          size={14}
                          className="group-hover:translate-x-1 transition-transform"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>

              {/* Secondary Stacked Works — Clean Unboxed Editorial Cards */}
              <div className="lg:col-span-5 flex flex-col gap-8">
                {featuredWorks.slice(1, 3).map((work, idx) => (
                  <motion.article
                    key={work.id || idx}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.85, delay: 0.1 * (idx + 1), ease: EDITORIAL_EASE }}
                    className="flex-1 flex flex-col"
                  >
                    <Link to={`/works/${work.id}`} className="group block flex-1 flex flex-col">
                      <div className="relative overflow-hidden rounded-2xl aspect-[16/10] bg-zinc-100 border border-border-subtle mb-4">
                        {work.coverImageUrl ? (
                          <ResponsiveImage
                            src={work.coverImageUrl}
                            alt={work.title}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-zinc-200" />
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-ink-muted mb-2">
                        <span>{work.category}</span>
                        {work.year && <span className="tabular-nums">{work.year}</span>}
                      </div>
                      <h3 className="font-serif text-xl sm:text-2xl text-ink leading-snug group-hover:text-ink-muted transition-colors line-clamp-2 mb-2">
                        {work.title}
                      </h3>
                      <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-ink pt-1">
                        View Archive Entry
                        <ArrowUpRight
                          size={14}
                          className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                        />
                      </span>
                    </Link>
                  </motion.article>
                ))}
              </div>
            </>
          ) : (
            <div className="col-span-12 py-24 text-center text-ink-muted font-light border border-dashed border-border-subtle rounded-2xl">
              Archive is currently being updated.
            </div>
          )}
        </div>
      </section>

      {/* Architectural Interlude: Concert Hall Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pb-16 sm:pb-24">
        <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/7] min-h-[260px] bg-zinc-900 border border-border-subtle">
          <ParallaxFrame className="w-full h-full" offset={26}>
            <ResponsiveImage
              src={EDITORIAL_MEDIA.choralHall}
              alt="Wood-paneled concert hall interior with choral risers and grand piano"
              className="w-full h-full object-cover"
            />
          </ParallaxFrame>
          <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-black/85 via-black/55 to-black/15 sm:to-transparent pointer-events-none" />
          <div className="absolute inset-0 p-6 sm:p-14 flex flex-col justify-end sm:justify-center max-w-2xl z-10">
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-300 mb-2.5 sm:mb-3">
              Choral Direction &amp; Pedagogy
            </p>
            <h2 className="font-serif text-xl sm:text-4xl text-canvas leading-tight mb-4 sm:mb-5">
              Bridging classical choral architecture with living Nigerian musical traditions.
            </h2>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-canvas border-b border-white/40 hover:border-white pb-1 w-fit transition-colors"
            >
              Read Full Biography <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Verified Academic Profiles — Clean Hairline Ledger */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pb-16 sm:pb-28">
        <RuleDraw className="mb-12" />
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-2">
              02 · Verified Records
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink tracking-tight">
              Academic Profiles &amp; Databases
            </h2>
          </div>
          <p className="text-sm text-ink-muted font-light max-w-md">
            Direct institutional links to peer-reviewed citations, DOIs, and full-text deposits.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-y border-border-subtle divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
          {[
            { title: 'Google Scholar', meta: 'ID: nTSKdToAAAAJ', url: SCHOLAR_LINKS.googleScholar },
            { title: 'ResearchGate', meta: 'Micheal-Bakare-3', url: SCHOLAR_LINKS.researchGate },
            { title: 'ORCID Registry', meta: SCHOLAR_PROFILE.orcidId, url: SCHOLAR_LINKS.orcid },
            { title: 'JOMUSCOM', meta: 'Vol. 2, No. 5 (2026)', url: SCHOLAR_LINKS.jomuscom },
          ].map((profile, idx) => (
            <a
              key={idx}
              href={profile.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`py-7 ${idx === 0 ? 'sm:pr-6' : 'sm:px-6'} flex items-center justify-between gap-3 group hover:bg-surface/70 transition-colors ${
                idx >= 2 ? 'lg:border-t-0 sm:border-t border-border-subtle' : ''
              }`}
            >
              <div className="min-w-0">
                <h3 className="font-serif text-lg text-ink group-hover:text-accent transition-colors truncate">
                  {profile.title}
                </h3>
                <p className="font-mono text-[11px] text-ink-muted truncate mt-1 tabular-nums">
                  {profile.meta}
                </p>
              </div>
              <ArrowUpRight
                size={17}
                className="text-ink-muted group-hover:text-ink group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
              />
            </a>
          ))}
        </div>
      </section>

      {/* Dark Featured Areas: Consulting, Shop & Media */}
      <section className="bg-ink text-canvas py-16 sm:py-28 md:py-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <ScrollReveal className="mb-16 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 mb-3">
              03 · Practice &amp; Editions
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-canvas leading-tight">
              Scholarship, performance &amp; curated editions.
            </h2>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 border-t border-zinc-800 divide-y md:divide-y-0 md:divide-x divide-zinc-800">
            {[
              {
                num: '01',
                to: '/services',
                icon: ArrowUpRight,
                title: 'Consulting & Lectures',
                desc: 'Early childhood music education consulting, choral composition and direction, guest lectures, and collaborative musicological research.',
                cta: 'Explore Services',
              },
              {
                num: '02',
                to: '/shop',
                icon: ShoppingBag,
                title: 'Shop & Editions',
                desc: 'Purchase engraved choral scores, Yorùbá liturgical folios, pedagogy workbooks, and audio editions securely via Paystack.',
                cta: 'Visit Shop',
              },
              {
                num: '03',
                to: '/media',
                icon: Library,
                title: 'Media & Press Kit',
                desc: 'Explore featured scholarly articles, official portraits, and press highlights connected to Dr. Bakare’s research and leadership.',
                cta: 'View Media',
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.num}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.75, delay: idx * 0.1, ease: EDITORIAL_EASE }}
                  className="flex flex-col"
                >
                  <Link
                    to={card.to}
                    className={`group flex flex-col justify-between h-full py-10 ${
                      idx === 0 ? 'md:pr-10' : idx === 2 ? 'md:pl-10' : 'md:px-10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-12">
                        <span className="font-mono text-xs text-zinc-500">{card.num}</span>
                        <div className="w-11 h-11 rounded-full border border-zinc-700 text-canvas flex items-center justify-center group-hover:bg-canvas group-hover:text-ink group-hover:border-canvas transition-all duration-300">
                          <Icon size={18} />
                        </div>
                      </div>
                      <h3 className="font-serif text-3xl text-canvas mb-4 group-hover:text-white transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-zinc-400 font-light leading-relaxed text-sm sm:text-base mb-10">
                        {card.desc}
                      </p>
                    </div>
                    <span className="text-xs uppercase tracking-widest font-medium text-canvas inline-flex items-center gap-2 border-b border-zinc-700 group-hover:border-canvas pb-1 w-fit transition-colors">
                      {card.cta}
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Research Pillars / Live Collaborator Notes */}
      <section className="bg-canvas py-16 sm:py-28 md:py-36 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 lg:px-12 text-center">
          <ScrollReveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-8 sm:mb-12">
              {hasLiveTestimonials ? 'Words from Collaborators' : 'Core Research & Practice Pillars'}
            </p>
          </ScrollReveal>

          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIdx}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) nextHighlight();
                  if (info.offset.x > 60) prevHighlight();
                }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                className="flex flex-col items-center py-4 sm:py-6 cursor-grab active:cursor-grabbing select-none"
              >
                <BookOpen size={20} className="text-accent mb-6 sm:mb-8" />
                <blockquote className="font-serif italic text-xl sm:text-3xl md:text-4xl text-ink font-normal leading-[1.38] sm:leading-[1.35] mb-8 sm:mb-10 max-w-3xl">
                  “{activeItem.quote}”
                </blockquote>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink">
                    {activeItem.author}
                  </p>
                  {activeItem.role && (
                    <p className="font-mono text-[11px] text-ink-muted tracking-wider">
                      {activeItem.role}
                    </p>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-center gap-6 mt-12">
              <button
                type="button"
                onClick={prevHighlight}
                className="w-11 h-11 rounded-full border border-border-subtle flex items-center justify-center text-ink-muted hover:text-ink hover:border-ink transition-colors"
                aria-label="Previous highlight"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex items-center gap-2 font-mono text-xs text-ink-muted tabular-nums">
                <span className="text-ink font-medium">0{activeIdx + 1}</span>
                <span>/</span>
                <span>0{totalHighlights}</span>
              </div>

              <button
                type="button"
                onClick={nextHighlight}
                className="w-11 h-11 rounded-full border border-border-subtle flex items-center justify-center text-ink-muted hover:text-ink hover:border-ink transition-colors"
                aria-label="Next highlight"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
