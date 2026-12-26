import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Compass,
  ShoppingBag,
  X,
} from 'lucide-react';
import { REAL_SERVICES, REAL_WORKS_ARCHIVE } from '../data/scholarProfile';
import { DEFAULT_SHOP_ITEMS } from '../data/shopCatalog';
import { formatPrice } from '../lib/currency';
import { EDITORIAL_EASE } from './ScrollReveal';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  group: 'Pages' | 'Works & Publications' | 'Services' | 'Shop Editions';
  path: string;
  meta?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATIC_PAGES: SearchEntry[] = [
  { id: 'page-home', title: 'Home', subtitle: 'Overview & selected archive', group: 'Pages', path: '/' },
  { id: 'page-about', title: 'About & Biography', subtitle: 'UNILAG, Havilland Chorale, RAMBMUSCAFRICA', group: 'Pages', path: '/about' },
  { id: 'page-works', title: 'Publications & Works Archive', subtitle: 'Browse journal articles, books & choral scores', group: 'Pages', path: '/works' },
  { id: 'page-services', title: 'Consulting & Lectures', subtitle: 'Music education, composition & research', group: 'Pages', path: '/services' },
  { id: 'page-shop', title: 'Shop & Editions', subtitle: 'Scores, workbooks & Paystack checkout', group: 'Pages', path: '/shop' },
  { id: 'page-media', title: 'Media & Press Kit', subtitle: 'Official portrait, bio & appearances', group: 'Pages', path: '/media' },
  { id: 'page-contact', title: 'Contact & Inquiries', subtitle: 'Request a proposal or invitation', group: 'Pages', path: '/contact' },
];

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const allEntries = useMemo<SearchEntry[]>(() => {
    const works: SearchEntry[] = REAL_WORKS_ARCHIVE.map((w) => ({
      id: `work-${w.id}`,
      title: w.title,
      subtitle: w.venue || w.collaborators || w.category,
      group: 'Works & Publications',
      path: `/works/${w.id}`,
      meta: w.year,
    }));

    const services: SearchEntry[] = REAL_SERVICES.map((s) => ({
      id: `svc-${s.id}`,
      title: s.title,
      subtitle: s.category,
      group: 'Services',
      path: '/services',
    }));

    const shop: SearchEntry[] = DEFAULT_SHOP_ITEMS.map((p) => ({
      id: `shop-${p.id}`,
      title: p.title,
      subtitle: p.category,
      group: 'Shop Editions',
      path: `/shop/${p.id}`,
      meta: formatPrice(p.price, p.currency),
    }));

    return [...STATIC_PAGES, ...works, ...services, ...shop];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...STATIC_PAGES,
        ...allEntries.filter((e) => e.group === 'Works & Publications').slice(0, 4),
        ...allEntries.filter((e) => e.group === 'Shop Editions').slice(0, 2),
      ];
    }
    return allEntries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q) ||
          e.group.toLowerCase().includes(q) ||
          (e.meta && e.meta.toLowerCase().includes(q))
      )
      .slice(0, 12);
  }, [allEntries, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        navigate(filtered[activeIndex].path);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, activeIndex, navigate, onClose]);

  const groupIcon = (group: SearchEntry['group']) => {
    switch (group) {
      case 'Pages':
        return <Compass size={15} />;
      case 'Works & Publications':
        return <BookOpen size={15} />;
      case 'Services':
        return <Briefcase size={15} />;
      case 'Shop Editions':
        return <ShoppingBag size={15} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-ink/45 backdrop-blur-sm flex items-start justify-center pt-[6vh] sm:pt-[12vh] px-3 sm:px-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-surface border border-border-subtle rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border-subtle">
              <Search size={18} className="text-ink-muted shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to pages, publications, choral scores, or editions..."
                className="flex-1 bg-transparent text-sm sm:text-base text-ink placeholder:text-ink-muted outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 text-ink-muted hover:text-ink transition-colors rounded-lg hover:bg-canvas"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[62dvh] sm:max-h-[58vh] overflow-y-auto custom-scrollbar divide-y divide-border-subtle/70">
              {filtered.length === 0 ? (
                <div className="py-12 text-center text-sm text-ink-muted">
                  No matching entries for <span className="text-ink font-medium">“{query}”</span>
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        navigate(item.path);
                        onClose();
                      }}
                      className={`w-full text-left px-5 py-3.5 flex items-center gap-3.5 transition-colors ${
                        isActive ? 'bg-canvas' : 'bg-surface hover:bg-canvas/60'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                          isActive
                            ? 'bg-ink text-canvas border-ink'
                            : 'bg-canvas text-ink-muted border-border-subtle'
                        }`}
                      >
                        {groupIcon(item.group)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{item.title}</p>
                        <p className="text-xs text-ink-muted truncate mt-0.5">
                          <span>{item.group}</span>
                          {item.subtitle ? ` · ${item.subtitle}` : ''}
                        </p>
                      </div>
                      {item.meta && (
                        <span className="text-xs font-mono text-ink-muted tabular-nums shrink-0 hidden sm:inline">
                          {item.meta}
                        </span>
                      )}
                      <ArrowUpRight
                        size={15}
                        className={`shrink-0 transition-opacity ${
                          isActive ? 'opacity-100 text-ink' : 'opacity-0'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-border-subtle bg-canvas/70 flex items-center justify-between text-[11px] text-ink-muted">
              <div className="hidden sm:flex items-center gap-4">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>Esc Close</span>
              </div>
              <span className="sm:hidden">Tap any result to open</span>
              <span className="font-mono">Archive Index</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
