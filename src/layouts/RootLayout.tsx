import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, Search, ArrowUpRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Breadcrumbs from '../components/Breadcrumbs';
import NavigationProgress from '../components/NavigationProgress';
import WhatsAppWidget from '../components/WhatsAppWidget';
import BackToTop from '../components/BackToTop';
import { AudioPlayerProvider } from '../context/AudioPlayerContext';
import { useCart } from '../context/CartContext';
import CartDrawer from '../components/CartDrawer';
import GlobalAudioPlayer from '../components/GlobalAudioPlayer';
import NewsletterForm from '../components/NewsletterForm';
import PageTransition from '../components/PageTransition';
import CommandPalette from '../components/CommandPalette';
import { ReadingProgressBar, EDITORIAL_EASE } from '../components/ScrollReveal';
import { SCHOLAR_LINKS, SCHOLAR_PROFILE } from '../data/scholarProfile';

export default function RootLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount, openDrawer } = useCart();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigation = [
    { name: 'About', href: '/about' },
    { name: 'Works', href: '/works' },
    { name: 'Services', href: '/services' },
    { name: 'Shop', href: '/shop' },
    { name: 'Media', href: '/media' },
  ];

  const closeMenu = () => setIsMobileMenuOpen(false);

  // Global Keyboard Shortcuts (⌘K / Ctrl+K quick jump + Alt shortcuts)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      const activeElement = document.activeElement;
      if (activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeElement.tagName)) {
        return;
      }

      if (e.altKey) {
        switch (e.key.toLowerCase()) {
          case 'h': e.preventDefault(); navigate('/'); break;
          case 'a': e.preventDefault(); navigate('/about'); break;
          case 'w': e.preventDefault(); navigate('/works'); break;
          case 's': e.preventDefault(); navigate('/services'); break;
          case 'p': e.preventDefault(); navigate('/shop'); break;
          case 'm': e.preventDefault(); navigate('/media'); break;
          case 'c': e.preventDefault(); navigate('/contact'); break;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return (
    <AudioPlayerProvider>
      <div className="min-h-screen bg-canvas text-ink font-sans flex flex-col">
        <NavigationProgress />

        {/* Fixed 3-Zone Editorial Header */}
        <header
          className={`fixed top-0 w-full z-50 transition-all duration-500 ease-out ${
            isScrolled
              ? 'bg-canvas/90 backdrop-blur-xl border-b border-border-subtle shadow-[0_1px_0_rgba(21,21,23,0.03)]'
              : 'bg-canvas/60 backdrop-blur-sm border-b border-transparent'
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-12 h-20 flex items-center justify-between gap-4">
            {/* Zone 1: Brand Wordmark */}
            <Link
              to="/"
              className="font-serif text-xl sm:text-[22px] tracking-tight font-medium text-ink whitespace-nowrap shrink-0 flex items-baseline gap-0.5"
              onClick={closeMenu}
            >
              <span>Micheal Bakare</span>
              <span className="text-accent">.</span>
            </Link>

            {/* Zone 2: Primary Nav */}
            <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
              {navigation.map((item) => {
                const isActive = location.pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className="relative py-2 text-[13px] tracking-wide whitespace-nowrap shrink-0 group"
                  >
                    <span
                      className={`transition-colors duration-200 ${
                        isActive ? 'text-ink font-semibold' : 'text-ink-muted group-hover:text-ink font-medium'
                      }`}
                    >
                      {item.name}
                    </span>
                    {isActive ? (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0.5 left-0 right-0 h-[1.5px] bg-ink"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    ) : (
                      <span className="absolute bottom-0.5 left-0 right-0 h-[1px] bg-ink/30 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: Actions */}
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaletteOpen(true)}
                aria-label="Open quick search (Command K)"
                className="inline-flex items-center gap-2 px-3 py-2 text-xs text-ink-muted hover:text-ink hover:bg-surface rounded-full border border-transparent hover:border-border-subtle transition-all whitespace-nowrap shrink-0"
              >
                <Search size={15} />
                <span className="hidden xl:inline">Search</span>
                <kbd className="hidden xl:inline font-mono text-[10px] text-ink-muted/80 px-1.5 py-0.5 border border-border-subtle rounded bg-canvas">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open shopping bag (${itemCount} items)`}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-ink hover:text-ink-muted transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingBag size={17} />
                <span className="tabular-nums text-xs font-medium">{itemCount}</span>
              </button>

              <Link
                to="/contact"
                className="text-[13px] font-medium tracking-wide bg-ink text-canvas px-5 py-2.5 rounded-full hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                Request Quote
              </Link>
            </div>

            {/* Mobile Controls */}
            <div className="md:hidden flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaletteOpen(true)}
                aria-label="Open quick search"
                className="p-2 text-ink"
              >
                <Search size={19} />
              </button>
              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open shopping bag (${itemCount} items)`}
                className="p-2 text-ink inline-flex items-center gap-1"
              >
                <ShoppingBag size={19} />
                <span className="text-xs font-medium tabular-nums">{itemCount}</span>
              </button>
              <button
                type="button"
                className="p-2 text-ink"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Scroll-linked Reading Progress Hairline */}
          <ReadingProgressBar className="w-full" />
        </header>

        {/* Fullscreen Mobile Navigation */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-40 bg-canvas/98 backdrop-blur-xl pt-24 px-8 md:hidden flex flex-col justify-between pb-12"
            >
              <nav className="flex flex-col divide-y divide-border-subtle mt-8" aria-label="Mobile navigation">
                {navigation.map((item, i) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ delay: i * 0.045, duration: 0.35, ease: EDITORIAL_EASE }}
                  >
                    <Link
                      to={item.href}
                      onClick={closeMenu}
                      className="flex items-center justify-between py-5 text-3xl font-serif text-ink tracking-tight"
                    >
                      <span>{item.name}</span>
                      <span className="font-mono text-xs text-ink-muted">0{i + 1}</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.25, duration: 0.35 }}
                className="space-y-4"
              >
                <Link
                  to="/contact"
                  onClick={closeMenu}
                  className="block text-center text-sm font-medium bg-ink text-canvas px-8 py-4 rounded-full"
                >
                  Request Quote
                </Link>
                <p className="text-center text-xs font-mono text-ink-muted">
                  ORCID {SCHOLAR_PROFILE.orcidId}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="pt-20 flex-grow flex flex-col">
          <Breadcrumbs />
          <AnimatePresence mode="wait">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>

        {/* Architectural Footer */}
        <footer className="bg-surface border-t border-border-subtle pt-24 pb-14 mt-auto">
          <div className="max-w-7xl mx-auto px-6 sm:px-12 pb-20 border-b border-border-subtle grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-mono uppercase tracking-widest text-accent mb-4">
                Archive Dispatch
              </p>
              <h4 className="font-serif text-3xl md:text-5xl text-ink tracking-tight mb-4">
                Join the Scholarly Archive
              </h4>
              <p className="text-ink-muted font-light text-base md:text-lg max-w-xl leading-relaxed">
                Receive alerts on newly published journal articles, engraved choral editions, and
                upcoming masterclasses.
              </p>
            </div>
            <div className="lg:col-span-5">
              <NewsletterForm />
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-6 sm:px-12 pt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" className="font-serif text-2xl tracking-tight font-medium inline-flex items-baseline gap-0.5">
                <span>Micheal Bakare</span>
                <span className="text-accent">.</span>
              </Link>
              <p className="text-sm text-ink-muted leading-relaxed font-light max-w-xs">
                Music Educator, Musicologist, Composer &amp; Choral Director — Department of Music
                and Sound Production, University of Lagos (UNILAG).
              </p>
              <button
                type="button"
                onClick={() => setIsPaletteOpen(true)}
                className="inline-flex items-center gap-2 text-xs text-ink-muted hover:text-ink border border-border-subtle hover:border-ink px-3.5 py-2 rounded-full transition-colors"
              >
                <Search size={13} />
                <span>Quick Jump</span>
                <kbd className="font-mono text-[10px] opacity-75">⌘K</kbd>
              </button>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-mono uppercase tracking-widest font-medium mb-5 text-ink">
                Directory
              </h4>
              <ul className="space-y-3 text-sm text-ink-muted">
                <li><Link to="/about" className="hover:text-ink transition-colors">About &amp; Biography</Link></li>
                <li><Link to="/works" className="hover:text-ink transition-colors">Publications &amp; Works</Link></li>
                <li><Link to="/services" className="hover:text-ink transition-colors">Consulting &amp; Lectures</Link></li>
                <li><Link to="/shop" className="hover:text-ink transition-colors">Shop &amp; Editions</Link></li>
                <li><Link to="/media" className="hover:text-ink transition-colors">Media &amp; Press Kit</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-mono uppercase tracking-widest font-medium mb-5 text-ink">
                Verified Indexes
              </h4>
              <ul className="space-y-3 text-sm text-ink-muted">
                <li>
                  <a
                    href={SCHOLAR_LINKS.googleScholar}
                    className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Scholar <ArrowUpRight size={13} />
                  </a>
                </li>
                <li>
                  <a
                    href={SCHOLAR_LINKS.researchGate}
                    className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ResearchGate <ArrowUpRight size={13} />
                  </a>
                </li>
                <li>
                  <a
                    href={SCHOLAR_LINKS.orcid}
                    className="inline-flex items-center gap-1.5 hover:text-ink transition-colors font-mono text-xs"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {SCHOLAR_PROFILE.orcidId} <ArrowUpRight size={13} />
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h4 className="text-[11px] font-mono uppercase tracking-widest font-medium mb-5 text-ink">
                Legal
              </h4>
              <ul className="space-y-3 text-sm text-ink-muted">
                <li><Link to="/legal/terms" className="hover:text-ink transition-colors">Terms of Service</Link></li>
                <li><Link to="/legal/privacy" className="hover:text-ink transition-colors">Privacy Policy</Link></li>
                <li><Link to="/legal/refunds" className="hover:text-ink transition-colors">Refund Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-6 sm:px-12 mt-16 pt-8 border-t border-border-subtle flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-ink-muted text-xs font-light tabular-nums">
              © {new Date().getFullYear()} Dr. Micheal Adeleke Bakare. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-xs text-ink-muted">
              <span className="font-mono">Lagos, Nigeria</span>
              <Link to="/admin" className="hover:text-ink transition-colors">
                Admin Portal
              </Link>
            </div>
          </div>
        </footer>

        <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
        <BackToTop />
        <WhatsAppWidget />
        <GlobalAudioPlayer />
        <CartDrawer />
      </div>
    </AudioPlayerProvider>
  );
}
