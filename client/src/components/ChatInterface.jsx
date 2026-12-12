import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { UserX, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import MessageBubble from "./MessageBubble.jsx";
import ChatInput from "./ChatInput.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import { useLanguage } from "../i18n/LanguageContext";

const avatarGradients = [
  "from-blue-400 to-blue-600", "from-purple-400 to-purple-600",
  "from-ember-400 to-ember-600", "from-emerald-400 to-emerald-600",
  "from-pink-400 to-pink-600", "from-indigo-400 to-indigo-600",
];

const avatarVariants = {
  enter: (dir) => ({ x: dir === "left" ? 250 : -250, opacity: 0, scale: 0.8 }),
  center: { x: 0, opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 25 } },
  exit: (dir) => ({ x: dir === "left" ? -250 : 250, opacity: 0, scale: 0.8, transition: { duration: 0.2 } }),
};

export default function ChatInterface({ status, messages, partnerLeft, partnerTyping, rateLimited, onSend, onTyping, onNext, onEnd }) {
  const scrollRef = useRef(null);
  const { t, lang } = useLanguage();
  const controls = useAnimation();
  const [isDragging, setIsDragging] = useState(false);
  const [avatarGradient, setAvatarGradient] = useState(avatarGradients[0]);
  const [avatarKey, setAvatarKey] = useState(0);
  const [swipeDir, setSwipeDir] = useState("left");

  // 🔴 قفل کردن اسکرول پس‌زمینه فقط زمانی که در صفحه چت هستیم
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  useEffect(() => {
    if (status === "matched") {
      setAvatarGradient(avatarGradients[Math.floor(Math.random() * avatarGradients.length)]);
      setAvatarKey((prev) => prev + 1);
    }
  }, [status]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status, partnerTyping]);

  const inputDisabled = status !== "matched";
  const isDisconnected = status === "disconnected";
  const isWaiting = status === "connecting" || status === "waiting";

  const statusText =
    status === "matched" ? t.statusMatched :
    status === "disconnected" ? t.statusDisconnected :
    isWaiting ? t.statusConnecting : t.statusIdle;

  const handleDragEnd = (event, info) => {
    setIsDragging(false);
    const threshold = 60;
    const isSwipeLeft = info.offset.x < -threshold;
    const isSwipeRight = info.offset.x > threshold;
    if ((isSwipeLeft || isSwipeRight) && !isDisconnected && !isWaiting) {
      setSwipeDir(isSwipeLeft ? "left" : "right");
      controls.start({ x: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
      onNext();
    } else {
      controls.start({ x: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-[#F2F2F7] z-50 font-sans">

      {/* ✨ Glassmorphism & Noise Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-gradient-to-br from-[#F2F2F7] via-[#FAF5EB]/40 to-[#F2F2F7]">
        <svg className="absolute inset-0 w-full h-full opacity-[0.04] mix-blend-overlay">
          <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" /></filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      
      {/* هدر ثابت */}
      <header className="flex-none w-full pt-safe pb-2 bg-[#F2F2F7]/90 backdrop-blur-xl border-b border-gray-300/30 flex flex-col items-center justify-center relative z-20">
        <button 
          onClick={onEnd} 
          className="absolute left-2 top-4 flex items-center text-ember-500 hover:text-ember-600 transition-colors z-50 px-2 py-1"
        >
          <ChevronLeft className="w-6 h-6 rtl:hidden" />
          <ChevronRight className="w-6 h-6 hidden rtl:block" />
          <span className="text-sm font-semibold ml-1">{t.chats || "Chats"}</span>
        </button>

        <AnimatePresence>
          {isDragging && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="absolute top-2 text-[11px] font-bold text-ember-500 bg-ember-50 px-3 py-1 rounded-full z-50 pointer-events-none shadow-sm">
              {lang === "fa" ? "برای نفر بعدی بکشید" : "Swipe for next"}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.4}
          onDragStart={() => setIsDragging(true)} onDragEnd={handleDragEnd} animate={controls}
          className="flex flex-col items-center cursor-grab active:cursor-grabbing w-full max-w-xs touch-pan-y mt-6">
          <div className="relative mb-2 w-16 h-16 flex items-center justify-center">
            <AnimatePresence mode="popLayout" custom={swipeDir} initial={false}>
              <motion.div key={avatarKey} custom={swipeDir} variants={avatarVariants}
                initial="enter" animate="center" exit="exit"
                className={`absolute w-16 h-16 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-md`}>
                <span className="text-white text-3xl font-bold">?</span>
              </motion.div>
            </AnimatePresence>
            {status === "matched" && (
              <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-sm z-10" />
            )}
          </div>
          <div className="text-center mt-2">
            <h2 className="text-sm font-bold text-charcoal-900">{t.stranger}</h2>
            <p className="text-[11px] text-gray-500 font-medium mt-0.5">{statusText}</p>
          </div>
        </motion.div>
      </header>

      {/* پیام‌ها */}
      <main ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-4 scrollbar-thin bg-[#F2F2F7]">
        <div className="max-w-3xl mx-auto w-full flex flex-col justify-end min-h-full space-y-4 pb-2">
          {status === "matched" && messages.length > 0 && (
            <div className="flex justify-center pb-2">
              <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">{t.youAreConnected}</div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m, i) => {
              const prevMsg = messages[i - 1];
              const isGrouped = prevMsg && prevMsg.sender === m.sender && (m.timestamp - prevMsg.timestamp < 120000);
              return <MessageBubble key={m.id} text={m.text} sender={m.sender} timestamp={m.timestamp} status={m.status} isGrouped={isGrouped} />;
            })}
          </AnimatePresence>

          <AnimatePresence>
            {partnerTyping && status === "matched" && <TypingIndicator />}
          </AnimatePresence>

          {isWaiting && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-10">
              <div className="flex gap-1.5 mb-4">
                {[0, 1, 2].map((i) => (
                  <motion.div key={i} className="w-2.5 h-2.5 rounded-full bg-gray-400"
                    animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
                ))}
              </div>
              <p className="text-sm font-medium text-gray-500">
                {status === "connecting" ? t.connectingToStranger : t.lookingForSomeone}
              </p>
            </motion.div>
          )}

          {isDisconnected && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-8">
              <div className="w-14 h-14 bg-[#E5E5EA] rounded-full flex items-center justify-center mb-4">
                <UserX className="w-6 h-6 text-gray-500" />
              </div>
              <h3 className="text-[15px] font-bold text-charcoal-900 mb-1">{t.strangerLeftTitle}</h3>
              <p className="text-[13px] text-gray-500 mb-5 text-center max-w-xs">{t.strangerLeftDesc}</p>
              <button onClick={onNext} className="px-5 py-2.5 rounded-full bg-ember-500 text-charcoal-900 font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> {t.findNewStranger}
              </button>
            </motion.div>
          )}
        </div>
      </main>

      {/* ورودی متن */}
      <div className="flex-none relative z-40 bg-[#F2F2F7]/90 backdrop-blur-xl pb-safe">
        <ChatInput onSend={onSend} onTyping={onTyping} onNext={onNext} disabled={inputDisabled} />
      </div>
    </div>
  );
}
