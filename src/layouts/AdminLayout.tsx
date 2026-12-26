import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import PageTransition from '../components/PageTransition';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, FolderKanban, MessageSquare, ShoppingBag, ReceiptText,
  Settings, LogOut, Briefcase, FileText, Image, Users,
  BarChart, Activity, Award, BookOpen, Share2, Tag, Box, Star, Menu, X
} from 'lucide-react';
import { auth, loginWithGoogle, logout } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function AdminLayout() {
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileSidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileSidebarOpen]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        if (currentUser.email === 'taican4real@gmail.com' && currentUser.emailVerified) {
          setIsAuthorized(true);
          setLoading(false);
        } else {
          try {
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (userDoc.exists()) {
              setIsAuthorized(true);
            } else {
              setAuthError("Unauthorized. Your account does not have admin privileges.");
              setIsAuthorized(false);
            }
          } catch (e) {
            setAuthError("Unauthorized or missing permissions.");
            setIsAuthorized(false);
          }
          setLoading(false);
        }
      } else {
        setIsAuthorized(false);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const navGroups = [
    {
      label: 'Dashboard',
      items: [
        { name: 'Overview', path: '/admin', icon: <LayoutDashboard size={18} /> },
      ]
    },
    {
      label: 'Content',
      items: [
        { name: 'Biography', path: '/admin/biography', icon: <FileText size={18} /> },
        { name: 'Career', path: '/admin/career', icon: <Briefcase size={18} /> },
        { name: 'Achievements', path: '/admin/achievements', icon: <Award size={18} /> },
        { name: 'Legacy', path: '/admin/legacy', icon: <BookOpen size={18} /> },
      ]
    },
    {
      label: 'Portfolio & Services',
      items: [
        { name: 'Works', path: '/admin/works', icon: <FolderKanban size={18} /> },
        { name: 'Projects', path: '/admin/projects', icon: <Briefcase size={18} /> },
        { name: 'Services', path: '/admin/services', icon: <Briefcase size={18} /> },
        { name: 'Quote Requests', path: '/admin/quotes', icon: <MessageSquare size={18} /> },
      ]
    },
    {
      label: 'E-Commerce',
      items: [
        { name: 'Products', path: '/admin/products', icon: <ShoppingBag size={18} /> },
        { name: 'Orders', path: '/admin/orders', icon: <ReceiptText size={18} /> },
        { name: 'Categories', path: '/admin/categories', icon: <Tag size={18} /> },
        { name: 'Digital Assets', path: '/admin/digital-assets', icon: <Box size={18} /> },
        { name: 'Customers', path: '/admin/customers', icon: <Users size={18} /> },
      ]
    },
    {
      label: 'Site',
      items: [
        { name: 'Media', path: '/admin/media', icon: <Image size={18} /> },
        { name: 'Testimonials', path: '/admin/testimonials', icon: <Star size={18} /> },
        { name: 'SEO', path: '/admin/seo', icon: <Share2 size={18} /> },
        { name: 'Social Links', path: '/admin/social-links', icon: <Share2 size={18} /> },
        { name: 'Settings', path: '/admin/settings', icon: <Settings size={18} /> },
      ]
    },
    {
      label: 'System',
      items: [
        { name: 'Analytics', path: '/admin/analytics', icon: <BarChart size={18} /> },
        { name: 'System Logs', path: '/admin/logs', icon: <Activity size={18} /> },
      ]
    }
  ];

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-zinc-50">Loading...</div>;
  }

  if (!user || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-6">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-border-subtle text-center">
          <h1 className="font-serif text-3xl text-ink mb-2">Admin Login</h1>
          {authError ? <p className="text-red-600 mb-8">{authError}</p> : <p className="text-ink-muted mb-8">Please sign in to access the dashboard.</p>}
          <button 
            onClick={loginWithGoogle}
            className="w-full bg-ink text-canvas py-4 rounded-full font-medium hover:bg-zinc-800 transition-colors"
          >
            Sign in with Google
          </button>
          <div className="mt-6">
            <Link to="/" className="text-sm text-ink-muted hover:text-ink underline underline-offset-4">Return to site</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col md:flex-row md:h-screen md:overflow-hidden">
      {/* Mobile Admin Header (< md) */}
      <header className="md:hidden sticky top-0 z-30 h-16 px-4 bg-surface/95 backdrop-blur-md border-b border-border-subtle flex items-center justify-between flex-shrink-0">
        <Link
          to="/admin"
          className="font-serif text-xl text-ink tracking-tight inline-flex items-baseline gap-0.5"
        >
          <span>MB Admin</span>
          <span className="text-accent">.</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen((prev) => !prev)}
          aria-label={isMobileSidebarOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={isMobileSidebarOpen}
          className="w-10 h-10 flex items-center justify-center rounded-full border border-border-subtle bg-canvas text-ink hover:border-ink transition-colors"
        >
          {isMobileSidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs md:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar (Slide-over drawer on mobile, static rail on >= md) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-surface border-r border-border-subtle flex flex-col h-[100dvh] md:h-full md:w-64 md:static md:z-auto flex-shrink-0 transform transition-transform duration-300 ease-out shadow-2xl md:shadow-none ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-5 sm:p-6 border-b border-border-subtle flex-shrink-0 flex items-center justify-between">
          <h1 className="font-serif text-2xl text-ink tracking-tight inline-flex items-baseline gap-0.5">
            <span>MB Admin</span>
            <span className="text-accent">.</span>
          </h1>
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Close admin menu"
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-zinc-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        <nav className="flex-1 p-4 overflow-y-auto space-y-6 custom-scrollbar">
          {navGroups.map((group) => (
            <div key={group.label}>
              <h3 className="px-4 font-mono text-[10px] font-medium text-ink-muted uppercase tracking-widest mb-2">
                {group.label}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.path || 
                                  (item.path !== '/admin' && location.pathname.startsWith(item.path));
                  
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setIsMobileSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 md:py-2 rounded-xl transition-colors font-medium text-sm ${
                        isActive 
                          ? 'bg-ink text-canvas' 
                          : 'text-ink-muted hover:bg-zinc-100 hover:text-ink'
                      }`}
                    >
                      {item.icon}
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-border-subtle space-y-2 flex-shrink-0">
          <div className="px-4 py-2 mb-2 text-xs text-ink-muted truncate">
            {user.email}
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm text-ink-muted hover:bg-zinc-100 hover:text-ink text-left"
          >
            <LogOut size={20} />
            Sign Out
          </button>
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm text-ink-muted hover:bg-zinc-100 hover:text-ink"
          >
            Exit Admin
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-10 lg:p-12 md:overflow-y-auto md:h-full">
        <div className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
