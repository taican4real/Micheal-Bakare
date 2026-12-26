import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0) {
    return null;
  }

  const formatText = (text: string) => {
    if (text.length > 22) return 'Archive Entry';
    return text
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <nav
      aria-label="Breadcrumb"
      className="w-full bg-canvas/85 backdrop-blur-md border-b border-border-subtle/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-2.5 sm:py-3 flex items-center gap-2 overflow-x-auto whitespace-nowrap hide-scrollbar">
        <Link
          to="/"
          className="text-[11px] uppercase tracking-widest font-medium text-ink-muted hover:text-ink transition-colors"
        >
          Home
        </Link>
        {pathnames.map((value, index) => {
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;

          return (
            <motion.div
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: index * 0.06 }}
              key={to}
              className="flex items-center gap-2"
            >
              <ChevronRight size={12} className="text-zinc-400" />
              {isLast ? (
                <span
                  className="text-[11px] uppercase tracking-widest font-semibold text-ink"
                  aria-current="page"
                >
                  {formatText(value)}
                </span>
              ) : (
                <Link
                  to={to}
                  className="text-[11px] uppercase tracking-widest font-medium text-ink-muted hover:text-ink transition-colors"
                >
                  {formatText(value)}
                </Link>
              )}
            </motion.div>
          );
        })}
      </div>
    </nav>
  );
}
