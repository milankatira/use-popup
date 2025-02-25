import { motion } from 'framer-motion';
import { Users } from 'lucide-react';

export function ScarcityBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      className="fixed bottom-4 left-4 bg-white rounded-full shadow-lg px-4 py-2 flex items-center gap-2 z-50"
    >
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-full p-2">
        <Users className="w-4 h-4 text-white" />
      </div>
      <div className="text-sm">
        <motion.span 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-semibold gradient-text"
        >
          127 people
        </motion.span>
        <span className="text-gray-600"> are viewing this page</span>
      </div>
    </motion.div>
  );
}