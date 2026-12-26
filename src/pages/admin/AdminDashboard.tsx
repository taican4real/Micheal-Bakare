import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { getCountFromServer, collection } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Music, Briefcase, Plus, ArrowUpRight, Activity, ShoppingBag, ReceiptText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    works: 0,
    services: 0,
    products: 0,
    orders: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [worksSnap, servicesSnap, productsSnap, ordersSnap] = await Promise.all([
          getCountFromServer(collection(db, 'portfolio')).catch(() => ({ data: () => ({ count: 0 }) })),
          getCountFromServer(collection(db, 'services')).catch(() => ({ data: () => ({ count: 0 }) })),
          getCountFromServer(collection(db, 'products')).catch(() => ({ data: () => ({ count: 0 }) })),
          getCountFromServer(collection(db, 'orders')).catch(() => ({ data: () => ({ count: 0 }) })),
        ]);

        setStats({
          works: worksSnap.data().count,
          services: servicesSnap.data().count,
          products: productsSnap.data().count,
          orders: ordersSnap.data().count,
        });
      } catch (error) {
        console.error("Error fetching stats", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const easeCurve = [0.22, 1, 0.36, 1];

  const quickActions = [
    { label: 'New Product', icon: ShoppingBag, link: '/admin/products/new' },
    { label: 'View Orders', icon: ReceiptText, link: '/admin/orders' },
    { label: 'New Work', icon: Music, link: '/admin/works/new' },
    { label: 'New Service', icon: Briefcase, link: '/admin/services/new' },
  ];

  return (
    <div className="pb-16 sm:pb-32 w-full max-w-6xl mx-auto">
      <div className="mb-8 sm:mb-10 border-b border-border-subtle pb-5 sm:pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-2">
          Studio Console
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-ink tracking-tight mb-2">Command Center</h1>
        <p className="text-ink-muted text-sm sm:text-base font-light">Welcome back, Dr. Micheal Bakare. Here is your archive and storefront overview.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 auto-rows-[minmax(145px,auto)] sm:auto-rows-[minmax(175px,auto)]">
        
        {/* Welcome / Primary Bento */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: easeCurve }}
          className="col-span-2 md:col-span-2 lg:col-span-2 md:row-span-2 bg-ink text-canvas p-6 sm:p-8 md:p-10 rounded-2xl flex flex-col justify-between relative overflow-hidden"
        >
          <div className="relative z-10">
            <h2 className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-400 mb-4 sm:mb-6 flex items-center gap-2">
              <Activity size={14} /> Store &amp; Archive Overview
            </h2>
            <div className="font-serif text-2xl sm:text-3xl md:text-5xl leading-[1.12] mb-4">
              Archive &amp; storefront in sync.
            </div>
          </div>
          <div className="relative z-10 flex items-center justify-between border-t border-zinc-800 pt-6 mt-8">
            <p className="text-zinc-400 font-light text-sm max-w-md tabular-nums">
              {stats.works} published works · {stats.services} active services · {stats.products} shop products · {stats.orders} customer orders.
            </p>
          </div>
        </motion.div>

        {/* Stat: Portfolio */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: easeCurve }}
          className="col-span-1 bg-surface border border-border-subtle p-5 sm:p-7 rounded-2xl flex flex-col justify-between group hover:border-ink transition-colors"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-canvas border border-border-subtle rounded-xl flex items-center justify-center text-ink">
              <Music size={17} />
            </div>
            <Link to="/admin/works" className="text-ink-muted hover:text-ink transition-colors">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-serif text-ink mb-1 tabular-nums">
              {isLoading ? '—' : stats.works}
            </div>
            <div className="font-mono text-[10px] tracking-widest uppercase text-ink-muted">Portfolio Works</div>
          </div>
        </motion.div>

        {/* Stat: Services */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: easeCurve }}
          className="col-span-1 bg-surface border border-border-subtle p-5 sm:p-7 rounded-2xl flex flex-col justify-between group hover:border-ink transition-colors"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-canvas border border-border-subtle rounded-xl flex items-center justify-center text-ink">
              <Briefcase size={17} />
            </div>
            <Link to="/admin/services" className="text-ink-muted hover:text-ink transition-colors">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-serif text-ink mb-1 tabular-nums">
              {isLoading ? '—' : stats.services}
            </div>
            <div className="font-mono text-[10px] tracking-widest uppercase text-ink-muted">Active Services</div>
          </div>
        </motion.div>

        {/* Stat: Shop Products */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.14, ease: easeCurve }}
          className="col-span-1 bg-surface border border-border-subtle p-5 sm:p-7 rounded-2xl flex flex-col justify-between group hover:border-ink transition-colors"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-canvas border border-border-subtle rounded-xl flex items-center justify-center text-ink">
              <ShoppingBag size={17} />
            </div>
            <Link to="/admin/products" className="text-ink-muted hover:text-ink transition-colors">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-serif text-ink mb-1 tabular-nums">
              {isLoading ? '—' : stats.products}
            </div>
            <div className="font-mono text-[10px] tracking-widest uppercase text-ink-muted">Shop Products</div>
          </div>
        </motion.div>

        {/* Stat: Orders */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18, ease: easeCurve }}
          className="col-span-1 bg-surface border border-border-subtle p-5 sm:p-7 rounded-2xl flex flex-col justify-between group hover:border-ink transition-colors"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-canvas border border-border-subtle rounded-xl flex items-center justify-center text-ink">
              <ReceiptText size={17} />
            </div>
            <Link to="/admin/orders" className="text-ink-muted hover:text-ink transition-colors">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-serif text-ink mb-1 tabular-nums">
              {isLoading ? '—' : stats.orders}
            </div>
            <div className="font-mono text-[10px] tracking-widest uppercase text-ink-muted">Store Orders</div>
          </div>
        </motion.div>

        {/* Quick Actions Bento */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: easeCurve }}
          className="col-span-2 md:col-span-3 lg:col-span-4 bg-surface border border-border-subtle p-5 sm:p-7 rounded-2xl"
        >
          <h2 className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-4 sm:mb-5">Quick Actions</h2>
          <div className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-1 custom-scrollbar">
            {quickActions.map((action, idx) => (
              <Link 
                key={idx} 
                to={action.link}
                className="flex-shrink-0 flex items-center gap-3 bg-canvas border border-border-subtle px-5 py-3.5 rounded-full hover:border-ink hover:bg-surface transition-all group"
              >
                <Plus size={15} className="text-accent group-hover:scale-110 transition-transform" />
                <span className="font-medium text-sm text-ink whitespace-nowrap">{action.label}</span>
              </Link>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
