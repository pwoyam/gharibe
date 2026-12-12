import { motion } from "framer-motion";

export default function MessageBubble({ text, sender, timestamp, status = "ok", isGrouped = false }) {
  const isSelf = sender === "self";
  const time = new Date(timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <motion.div
      // حذف opacity از انیمیشن ورودی برای جلوگیری از باگ محو شدن در iOS
      initial={{ y: 15, scale: 0.95 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`flex w-full ${isSelf ? "justify-end" : "justify-start"} ${isGrouped ? "mt-1" : "mt-4"}`}
    >
      <div className={`flex flex-col max-w-[75%] ${isSelf ? "items-end" : "items-start"}`}>
        <div
          className={`px-4 py-2 text-[16px] leading-snug whitespace-pre-wrap break-words ${
            isSelf
              ? (status === "failed" ? "bg-red-500 text-white" : "bg-ember-500 text-charcoal-900")
              : "bg-[#E5E5EA] text-charcoal-900"
          } ${
            isGrouped 
              ? (isSelf ? "rounded-[1.25rem] rounded-br-sm" : "rounded-[1.25rem] rounded-bl-sm") 
              : (isSelf ? "rounded-[1.25rem] rounded-br-sm rounded-tr-md" : "rounded-[1.25rem] rounded-bl-sm rounded-tl-md")
          } shadow-sm`}
        >
          {text}
        </div>
        {!isGrouped && (
          <span className="text-[10px] font-medium text-gray-400 mt-1 mx-1">{time}</span>
        )}
      </div>
    </motion.div>
  );
}
