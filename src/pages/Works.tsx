import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  Search,
  ArrowUpRight,
  BookOpen,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { PortfolioWork } from '../types';
import SEO from '../components/SEO';
import ResponsiveImage from '../components/ResponsiveImage';
import { REAL_WORKS_ARCHIVE } from '../data/scholarProfile';
import { RuleDraw, EDITORIAL_EASE } from '../components/ScrollReveal';

export default function Works() {
  const [items, setItems] = useState<PortfolioWork[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');
  const { playTrack, currentTrack, isPlaying } = useAudioPlayer();

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'portfolio'),
      (snapshot) => {
        const liveWorks = snapshot.docs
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
            } as PortfolioWork;
          })
          .filter((w) => w.status !== 'draft');

        liveWorks.sort((a, b) => (b.year || '0').localeCompare(a.year || '0'));
        setItems(liveWorks.length > 0 ? liveWorks : REAL_WORKS_ARCHIVE);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching live works:', error);
        setItems(REAL_WORKS_ARCHIVE);
        setIsLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: items.length };
    items.forEach((item) => {
      const cat = item.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [items]);

  const availableCategories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category || 'Other'))).filter(Boolean);
    return ['All', ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = activeFilter === 'All' || item.category === activeFilter;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        item.title.toLowerCase().includes(searchLower) ||
        (item.description && item.description.toLowerCase().includes(searchLower)) ||
        (item.collaborators && item.collaborators.toLowerCase().includes(searchLower)) ||
        (item.role && item.role.toLowerCase().includes(searchLower));
      return matchesCategory && matchesSearch;
    });
  }, [items, activeFilter, searchQuery]);

  const handlePlayAudio = (e: React.MouseEvent, item: PortfolioWork) => {
    if (!item.audioStreamUrl) return;
    e.preventDefault();
    e.stopPropagation();
    playTrack({
      title: item.title,
      artist: item.role || 'Dr. Micheal Adeleke Bakare',
      url: item.audioStreamUrl,
      coverUrl: item.coverImageUrl,
    });
  };

  return (
    <div className="w-full pb-28">
      <SEO
        title="Publications & Works Archive | Dr. Micheal Adeleke Bakare"
        description="Browse peer-reviewed journal articles, book chapters, and choral compositions by Dr. Micheal Adeleke Bakare (University of Lagos)."
        url="/works"
      />

      {/* Archive Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-10 sm:pt-14 sm:pb-12 md:pt-20 md:pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-4"
            >
              Complete Catalog · {items.length} Entries
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
              className="font-serif text-[2.2rem] sm:text-5xl md:text-7xl leading-[1.06] tracking-tight text-ink mb-5 sm:mb-6"
            >
              Publications &amp; Works.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: EDITORIAL_EASE }}
              className="text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed font-light"
            >
              Verified peer-reviewed articles, book chapters, and choral compositions by Dr. Micheal
              Adeleke Bakare across music education, musicology, popular music, church music, and
              contemporary Nigerian art music.
            </motion.p>
          </div>
        </div>
        <RuleDraw className="mt-12" />
      </section>

      {/* Filter Tabs, Search & Grid/Index Toggle */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-10 sm:mb-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 border-b border-border-subtle pb-3 lg:pb-0">
          {/* Underline Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter works by category"
            className="flex items-center gap-5 sm:gap-6 overflow-x-auto scrollbar-none border-b border-border-subtle lg:border-b-0 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {availableCategories.map((category) => {
              const count = categoryCounts[category] || 0;
              const isActive = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`relative py-3 text-xs uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'text-ink font-semibold'
                      : 'text-ink-muted hover:text-ink font-medium'
                  }`}
                >
                  <span>{category}</span>
                  <span className="font-mono text-[10px] opacity-65 tabular-nums">{count}</span>
                  {isActive && (
                    <motion.div
                      layoutId="works-tab-underline"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-ink"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 lg:py-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, co-authors..."
                aria-label="Search archive"
                className="w-full bg-surface border border-border-subtle rounded-full pl-10 pr-4 py-2 text-xs sm:text-sm text-ink placeholder:text-ink-muted outline-none focus:border-ink transition-colors"
              />
            </div>

            <div
              className="inline-flex items-center border border-border-subtle rounded-full p-1 bg-surface"
              role="group"
              aria-label="View layout"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`p-1.5 rounded-full transition-colors ${
                  viewMode === 'grid' ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                aria-label="Index table view"
                aria-pressed={viewMode === 'index'}
                className={`p-1.5 rounded-full transition-colors ${
                  viewMode === 'index' ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="animate-pulse">
                <div className="bg-zinc-200 aspect-[4/3] rounded-2xl mb-5" />
                <div className="h-3 bg-zinc-200 rounded w-1/3 mb-3" />
                <div className="h-6 bg-zinc-200 rounded w-5/6" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-28 border border-dashed border-border-subtle rounded-2xl">
            <h3 className="font-serif text-2xl mb-3 text-ink">No matching entries</h3>
            <p className="text-sm text-ink-muted font-light mb-6">
              Try clearing your search term or selecting another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('All');
                setSearchQuery('');
              }}
              className="text-xs uppercase tracking-widest font-semibold pb-1 border-b border-ink text-ink hover:text-ink-muted transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewMode === 'index' ? (
          /* Scholarly Ledger Index View */
          <motion.div
            key="index-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="border-t border-border-subtle divide-y divide-border-subtle"
          >
            {filteredItems.map((item) => (
              <Link
                key={item.id}
                to={`/works/${item.id}`}
                className="group grid grid-cols-[44px_1fr_auto] sm:grid-cols-12 gap-3 sm:gap-4 py-5 sm:py-6 items-baseline hover:bg-surface/70 px-0 sm:px-3 sm:-mx-3 rounded-lg transition-colors"
              >
                <span className="sm:col-span-1 font-mono text-xs text-ink-muted tabular-nums">
                  {item.year || '—'}
                </span>
                <div className="sm:col-span-6 min-w-0 pr-2 sm:pr-4">
                  <h2 className="font-serif text-base sm:text-xl text-ink group-hover:text-accent transition-colors leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs text-ink-muted mt-1 line-clamp-1 sm:hidden">
                    {item.category}
                  </p>
                </div>
                <span className="hidden sm:block sm:col-span-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  {item.category}
                </span>
                <span className="hidden md:block md:col-span-2 text-xs text-ink-muted truncate">
                  {item.role || 'Author'}
                </span>
                <span className="flex sm:col-span-1 justify-end text-ink-muted group-hover:text-ink">
                  <ArrowUpRight
                    size={16}
                    className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                </span>
              </Link>
            ))}
          </motion.div>
        ) : (
          /* Editorial Grid View */
          <motion.div
            key="grid-view"
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, index) => {
                const isThisPlaying =
                  Boolean(item.audioStreamUrl) &&
                  currentTrack?.url === item.audioStreamUrl &&
                  isPlaying;

                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.55,
                      delay: Math.min((index % 6) * 0.05, 0.25),
                      ease: EDITORIAL_EASE,
                    }}
                    className="group flex flex-col"
                  >
                    <Link to={`/works/${item.id}`} className="block mb-4">
                      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 border border-border-subtle">
                        {item.coverImageUrl ? (
                          <ResponsiveImage
                            loading="lazy"
                            src={item.coverImageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-ink-muted font-serif text-sm bg-zinc-100 p-4 text-center">
                            <BookOpen size={22} className="opacity-40 mb-2" />
                            <span>{item.title}</span>
                          </div>
                        )}

                        {item.audioStreamUrl && (
                          <button
                            type="button"
                            onClick={(e) => handlePlayAudio(e, item)}
                            className={`absolute bottom-3 right-3 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 z-20 ${
                              isThisPlaying
                                ? 'bg-ink text-canvas'
                                : 'bg-canvas text-ink'
                            }`}
                            aria-label={
                              isThisPlaying
                                ? `Pause ${item.title}`
                                : `Play excerpt of ${item.title}`
                            }
                          >
                            {isThisPlaying ? (
                              <Pause size={17} fill="currentColor" />
                            ) : (
                              <Play size={17} fill="currentColor" className="ml-0.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </Link>

                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-ink-muted mb-2">
                      <span>{item.category}</span>
                      {item.year && <span className="tabular-nums">{item.year}</span>}
                    </div>

                    <Link to={`/works/${item.id}`} className="block mb-2.5">
                      <h2 className="font-serif text-xl text-ink leading-snug group-hover:text-accent transition-colors line-clamp-3">
                        {item.title}
                      </h2>
                    </Link>

                    {item.description && (
                      <p className="text-sm text-ink-muted font-light leading-relaxed line-clamp-2 mb-5">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-auto pt-4 border-t border-border-subtle flex items-center justify-between gap-3">
                      <span className="text-xs text-ink-muted font-light truncate">
                        {item.role || 'Author'}
                      </span>
                      <Link
                        to={`/works/${item.id}`}
                        className="inline-flex items-center gap-1 text-xs uppercase tracking-wider font-medium text-ink hover:text-accent transition-colors shrink-0"
                      >
                        Read <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  );
}
