import { motion } from "framer-motion";

export default function MessageBubble({ text, sender, timestamp }) {
  const isSelf = sender === "self";
  const time = new Date(timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`flex w-full ${isSelf ? "justify-end" : "justify-start"}`}
    >
      <div className={`flex flex-col max-w-[75%] ${isSelf ? "items-end" : "items-start"}`}>
        <div
          className={`px-4 py-2.5 text-[16px] leading-snug whitespace-pre-wrap break-words ${
            isSelf
              ? "bg-ember-500 text-charcoal-900 rounded-[1.25rem] rounded-br-sm shadow-sm"
              : "bg-[#E5E5EA] text-charcoal-900 rounded-[1.25rem] rounded-bl-sm shadow-sm"
          }`}
        >
          {text}
        </div>
        <span className="text-[10px] font-medium text-gray-400 mt-1 mx-1">{time}</span>
      </div>
    </motion.div>
  );
}
