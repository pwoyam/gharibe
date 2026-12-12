import { motion } from "framer-motion";

export default function BotBubble({ text, type = "greeting" }) {
  const icons = { greeting: "👋", followup: "🧡", share: "🌱" };
  const icon = icons[type] || "👋";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="flex items-start gap-2 justify-start w-full mt-4"
    >
      {/* لوگوی غریبه به جای آواتار غریبه */}
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-ember-400 to-ember-600 flex items-center justify-center shadow-md shrink-0">
        <span className="text-white text-lg font-bold">?</span>
      </div>

      <div className="flex flex-col max-w-[80%]">
        <span className="text-[10px] font-bold text-ember-500 mb-0.5 mx-1">{`gharibe`}</span>
        <div className="px-4 py-2.5 bg-gradient-to-br from-ember-50 to-orange-50 text-charcoal-800 rounded-[1.25rem] rounded-bl-sm shadow-sm border border-ember-200/60">
          <span className="mr-1.5">{icon}</span>
          {text}
        </div>
      </div>
    </motion.div>
  );
}
