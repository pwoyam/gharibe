import { motion } from "framer-motion";

export default function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className="flex items-end gap-2 justify-start w-full"
    >
      <div className="w-7 h-7 rounded-full bg-charcoal-700 flex items-center justify-center shrink-0 mb-1 shadow-sm">
        <span className="text-ember-500 text-[11px] font-bold">?</span>
      </div>
      <div className="px-4 py-3 bg-white rounded-[1.35rem] rounded-es-md border border-cream-200 shadow-sm">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-ember-500"
              animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
