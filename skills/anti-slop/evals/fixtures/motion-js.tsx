import { motion } from 'framer-motion';

export function Panel({ children }: { children: React.ReactNode }) {
  return <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{children}</motion.section>;
}
