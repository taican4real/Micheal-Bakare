import { MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function WhatsAppWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 1, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end group"
    >
      <Link
        to="/contact"
        className="flex items-center sm:gap-3 bg-ink text-canvas p-3.5 sm:p-4 rounded-full shadow-lg hover:bg-zinc-800 transition-all duration-300 hover:scale-105 active:scale-95"
        aria-label="Send an Inquiry"
      >
        <span className="hidden sm:inline max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-500 ease-in-out text-sm font-medium">
          Inquire Now
        </span>
        <MessageCircle size={20} className="sm:w-6 sm:h-6" />
      </Link>
    </motion.div>
  );
}
