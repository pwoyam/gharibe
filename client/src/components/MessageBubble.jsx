import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reply, Smile } from "lucide-react";

const EMOJIS = ["❤️", "😂", "👍", "😮", "😢"];

export default function MessageBubble({ id, text, sender, timestamp, status = "ok", isGrouped = false, replyTo, reactions = [], onReply, onReact }) {
  const isSelf = sender === "self";
  const time = new Date(timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const [showMenu, setShowMenu] = useState(false);
  const longPressTimer = useRef(null);

  // منطق نگه داشتن (Long Press) برای موبایل
  const handleTouchStart = () => {
    longPressTimer.current = setTimeout(() => setShowMenu(true), 500);
  };
  const handleTouchEnd = () => {
    clearTimeout(longPressTimer.current);
  };

  // منطق کلیک راست برای دسکتاپ
  const handleContextMenu = (e) => {
    e.preventDefault();
    setShowMenu(true);
  };

  // گروه‌بندی ری‌اکشن‌ها (نمایش تعداد)
  const reactionCounts = reactions.reduce((acc, emoji) => {
    acc[emoji] = (acc[emoji] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={`animate-msg flex w-full ${isSelf ? "justify-end" : "justify-start"} ${isGrouped ? "mt-1.5" : "mt-5"} relative`}>
      
      {/* منوی شناور (Long-Press / Right-Click) */}
      <AnimatePresence>
        {showMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} onTouchStart={() => setShowMenu(false)} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 10 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.8 }}
              className={`absolute z-50 bottom-full mb-2 flex items-center gap-1 bg-white dark:bg-dark-card shadow-xl border border-gray-100 dark:border-dark-border rounded-full p-1.5 ${isSelf ? 'right-0' : 'left-0'}`}
            >
              {EMOJIS.map(emoji => (
                <button key={emoji} onClick={() => { onReact(id, emoji); setShowMenu(false); }} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-border rounded-full text-lg transition-colors">
                  {emoji}
                </button>
              ))}
              <div className="w-[1px] h-6 bg-gray-200 dark:bg-dark-border mx-1" />
              <button onClick={() => { onReply({ id, text, sender }); setShowMenu(false); }} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-border rounded-full transition-colors">
                <Reply className="w-4 h-4" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className={`flex flex-col max-w-[80%] md:max-w-[70%] ${isSelf ? "items-end" : "items-start"}`}>
        
        {/* بخش ریپلای */}
        {replyTo && (
          <div className={`flex flex-col text-xs mb-1 p-2 rounded-xl border-l-4 ${isSelf ? 'bg-ember-100 dark:bg-ember-900/30 border-ember-500 items-end' : 'bg-gray-100 dark:bg-dark-border border-gray-400 items-start'}`}>
            <span className="font-bold opacity-70 mb-0.5">{replyTo.sender === "self" ? "You" : "Stranger"}</span>
            <span className="opacity-80 line-clamp-2">{replyTo.text}</span>
          </div>
        )}

        {/* حباب اصلی پیام */}
        <div
          onContextMenu={handleContextMenu}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchMove={handleTouchEnd}
          className={`px-5 py-3 text-[15px] md:text-[16px] leading-relaxed whitespace-pre-wrap break-words rounded-[1.5rem] shadow-sm transition-all duration-300 cursor-pointer select-none ${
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
      </div>
    </div>
  );
}
