import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reply, Heart } from "lucide-react";

export default function MessageBubble({ id, text, sender, timestamp, status = "ok", isGrouped = false, replyTo, reactions = [], onReply, onReact }) {
  const isSelf = sender === "self";
  const time = new Date(timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  
  const [swipeX, setSwipeX] = useState(0);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  
  const lastTap = useRef(0);
  const hasReactedRef = useRef(false); // 👈 جلوگیری از ری‌اکشن تکراری

  // تشخیص دابل تپ (دو بار ضربه زدن)
  const handleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      // دابل تپ شد!
      if (!hasReactedRef.current) {
        hasReactedRef.current = true; // قفل کردن برای این پیام
        setShowHeartAnim(true);
        setTimeout(() => setShowHeartAnim(false), 800);
        onReact(id, "❤️");
        
        if ("vibrate" in navigator) navigator.vibrate(20);
      }
    }
    lastTap.current = now;
  };

  // هندل کردن کشیدن به چپ برای ریپلای
  const handleDragEnd = (event, info) => {
    setSwipeX(0); // برگرداندن به حالت اول
    if (info.offset.x < -60) { // 👈 شرط تغییر کرد به منفی (کشیدن به چپ)
      onReply({ id, text, sender });
      if ("vibrate" in navigator) navigator.vibrate(20); 
    }
  };

  // گروه‌بندی ری‌اکشن‌ها
  const reactionCounts = reactions.reduce((acc, emoji) => {
    acc[emoji] = (acc[emoji] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={`flex w-full ${isSelf ? "justify-end" : "justify-start"} ${isGrouped ? "mt-1.5" : "mt-5"} relative`}>
      
      {/* فلش ریپلای که با کشیدن به چپ ظاهر می‌شود (سمت راست پیام) */}
      <div className={`absolute top-1/2 -translate-y-1/2 right-2 transition-opacity duration-200 ${swipeX < -30 ? "opacity-100" : "opacity-0"}`}>
        <Reply className="w-5 h-5 text-gray-400" />
      </div>

      {/* انیمیشن قلب هنگام دابل تپ */}
      <AnimatePresence>
        {showHeartAnim && (
          <motion.div
            initial={{ scale: 0, opacity: 0, y: 0 }}
            animate={{ scale: [0, 1.5, 1], opacity: 1, y: -20 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute z-50 pointer-events-none top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <Heart className="w-10 h-10 text-red-500 fill-red-500 drop-shadow-lg" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        drag="x"
        dragConstraints={{ left: -100, right: 0 }} // فقط اجازه کشیدن به چپ را می‌دهیم
        dragElastic={0.2}
        onDrag={(e, info) => setSwipeX(info.offset.x)}
        onDragEnd={handleDragEnd}
        onTap={handleTap}
        className={`flex flex-col max-w-[80%] md:max-w-[70%] ${isSelf ? "items-end" : "items-start"} select-none touch-pan-y`}
      >
        
        {/* بخش ریپلای */}
        {replyTo && (
          <div className={`flex flex-col text-xs mb-1 p-2 rounded-xl border-l-4 ${isSelf ? 'bg-ember-100 dark:bg-ember-900/30 border-ember-500 items-end' : 'bg-gray-100 dark:bg-dark-border border-gray-400 items-start'}`}>
            <span className="font-bold opacity-70 mb-0.5">{replyTo.sender === "self" ? "You" : "Stranger"}</span>
            <span className="opacity-80 line-clamp-2">{replyTo.text}</span>
          </div>
        )}

        {/* حباب اصلی پیام */}
        <div
          className={`px-5 py-3 text-[15px] md:text-[16px] leading-relaxed whitespace-pre-wrap break-words rounded-[1.5rem] shadow-sm transition-all duration-300 cursor-pointer ${
            isSelf
              ? (status === "failed" ? "bg-red-500 text-white" : "bg-ember-500 text-charcoal-900 shadow-ember-500/20")
              : "bg-white dark:bg-dark-card text-charcoal-900 dark:text-dark-text border border-gray-100 dark:border-dark-border"
          }`}
        >
          {text}
        </div>

        {/* نمایش ری‌اکشن‌ها */}
        {Object.keys(reactionCounts).length > 0 && (
          <div className={`flex gap-1 mt-1 ${isSelf ? 'mr-2' : 'ml-2'}`}>
            {Object.entries(reactionCounts).map(([emoji, count]) => (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} key={emoji} className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm rounded-full px-1.5 py-0.5 text-xs flex items-center gap-0.5">
                <span>{emoji}</span>
                {count > 1 && <span className="text-[9px] font-bold text-gray-500">{count}</span>}
              </motion.div>
            ))}
          </div>
        )}

        {/* زمان */}
        <span className="text-[10px] font-medium text-gray-400 dark:text-dark-text/40 mt-1.5 mx-2">
          {time}
        </span>
      </motion.div>
    </div>
  );
}
