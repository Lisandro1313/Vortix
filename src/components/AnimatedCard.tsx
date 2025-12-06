import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface AnimatedCardProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function AnimatedCard({ children, delay = 0, className = '' }: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, boxShadow: '0 20px 40px rgba(0, 102, 255, 0.15)' }}
      className={`bg-gradient-to-br from-darker/80 to-darker/60 backdrop-blur-xl border border-primary/20 rounded-2xl p-6 shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  );
}
