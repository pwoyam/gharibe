import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { UserX, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import MessageBubble from "./MessageBubble.jsx";
import ChatInput from "./ChatInput.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import { useLanguage } from "../i18n/LanguageContext";
import { useBot } from "../hooks/useBot";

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

export default function ChatInterface({ status, messages, partnerTyping, rateLimited, onSend, onTyping, onNext, onEnd }) {
  const scrollRef = useRef(null);
  const { t, lang } = useLanguage();
  const controls = useAnimation();
  const [isDragging, setIsDragging] = useState(false);
  
  const [avatarGradient, setAvatarGradient] = useState(avatarGradients[0]);
  const [avatarKey, setAvatarKey] = useState(0);
  const [swipeDir, setSwipeDir] = useState("left");

  // 🎭 استیت برای فریب دادن کاربر (پس از ۵ ثانیه)
  const [isFakeMatch, setIsFakeMatch] = useState(false);

  const isWaiting = status === "connecting" || status === "waiting";
  const isDisconnected = status === "disconnected";

  // 🤖 فعال‌سازی ربات فقط زمانی که isFakeMatch روشن شود
  const { botMessages, botTyping, handleUserMessage } = useBot(isFakeMatch, lang);

  // ⏱️ تایمر ۵ ثانیه‌ای برای تبدیل انتظار به "اتصال فیک"
  useEffect(() => {
    // اگر به کاربر واقعی وصل شدیم، فیک را غیرفعال کن
    if (status === "matched") {
      setIsFakeMatch(false);
      return;
    }

    // اگر در حال جستجو هستیم، ۵ ثانیه صبر کن
    if (isWaiting) {
      const timer = setTimeout(() => {
        setIsFakeMatch(true);
      }, 10000); // 👈 ۱۰ ثانیه دقیقا
      return () => clearTimeout(timer);
    }

    // اگر قطع شد یا بستیم، فیک را غیرفعال کن
    if (isDisconnected || status === "idle") {
      setIsFakeMatch(false);
    }
  }, [status, isWaiting, isDisconnected]);

  // آیا از نظر بصری متصل هستیم؟ (یا واقعی یا فیک)
  const visuallyMatched = status === "matched" || isFakeMatch;

  // پیام‌هایی که باید نمایش داده شوند
  const displayMessages = isFakeMatch ? botMessages : messages;
  const displayTyping = isFakeMatch ? botTyping : partnerTyping;

  useEffect(() => {
    if (visuallyMatched) {
      setAvatarGradient(avatarGradients[Math.floor(Math.random() * avatarGradients.length)]);
      setAvatarKey((prev) => prev + 1);
    }
  }, [visuallyMatched]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [displayMessages, displayTyping]);

  // متن وضعیت هدر
  const statusText = visuallyMatched ? t.statusMatched : isDisconnected ? t.statusDisconnected : status === "reconnecting" ? "در حال اتصال..." : t.lookingForSomeone;

  const handleDragEnd = (event, info) => {
    setIsDragging(false);
    const threshold = 60;
    const isSwipeLeft = info.offset.x < -threshold;
    const isSwipeRight = info.offset.x > threshold;
    if ((isSwipeLeft || isSwipeRight) && !isDisconnected && !isWaiting && !isFakeMatch) {
      setSwipeDir(isSwipeLeft ? "left" : "right");
      controls.start({ x: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
      onNext();
    } else {
      controls.start({ x: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
    }
  };

  // مدیریت ارسال پیام (با useCallback برای جلوگیری از باگ کیبورد در iOS)
  const handleSend = useCallback((text) => {
    if (isFakeMatch) {
      handleUserMessage(text);
    } else {
      onSend(text);
    }
  }, [isFakeMatch, handleUserMessage, onSend]);

  // دکمه بعدی (چه در چت واقعی، چه در چت فیک)
  const handleNextClick = () => {
    // اگر در حال چت با ربات بودیم، حالت را ریست می‌کنیم
    if (isFakeMatch) {
      setIsFakeMatch(false);
      // پیام‌های ربات پاک می‌شوند چون useBot غیرفعال می‌شود
    }
    onNext(); // ارسال سیگنال به سرور برای پیدا کردن کاربر واقعی
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F2F2F7] font-sans relative overflow-hidden">
      
      <AnimatePresence>
        {rateLimited && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute top-16 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-full z-[100] shadow-lg shadow-red-500/30">
            {t.rateLimited}
          </motion.div>
        )}
      </AnimatePresence>

      {/* هدر */}
      <header className="flex-none w-full pt-safe pb-2 bg-[#F2F2F7] border-b border-gray-300/30 flex items-center justify-between px-3 z-20 relative">
        <button onClick={() => { setIsFakeMatch(false); onEnd(); }} className="flex items-center text-ember-500 hover:text-ember-600 transition-colors w-16">
          <ChevronLeft className="w-5 h-5 rtl:hidden" />
          <ChevronRight className="w-5 h-5 hidden rtl:block" />
          <span className="text-xs font-bold ml-1">{t.chats || "بستن"}</span>
        </button>

        <div className="flex-1 flex justify-center">
          <motion.div drag={isFakeMatch ? "none" : "x"} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.4}
            onDragStart={() => setIsDragging(true)} onDragEnd={handleDragEnd} animate={controls}
            className="flex flex-col items-center cursor-grab active:cursor-grabbing touch-pan-y bg-transparent will-change-transform">
            <div className="relative mb-1 w-12 h-12 flex items-center justify-center isolation-isolate transform-gpu">
              <AnimatePresence mode="popLayout" custom={swipeDir} initial={false}>
                <motion.div key={avatarKey} custom={swipeDir} variants={avatarVariants}
                  initial="enter" animate="center" exit="exit"
                  className={`absolute w-12 h-12 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center shadow-md`}>
                  <span className="text-white text-xl font-bold">?</span>
                </motion.div>
              </AnimatePresence>
              {visuallyMatched && <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-sm z-10" />}
            </div>
            <div className="text-center bg-transparent">
              <h2 className="text-xs font-bold text-charcoal-900 bg-transparent">{t.stranger}</h2>
              <p className="text-[10px] text-gray-500 font-medium bg-transparent">
                {statusText}
              </p>
            </div>
          </motion.div>
        </div>

        <div className="w-16"></div>

        <AnimatePresence>
          {isDragging && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="absolute top-10 left-1/2 -translate-x-1/2 text-[11px] font-bold text-ember-500 bg-ember-50 px-3 py-1 rounded-full z-50 pointer-events-none shadow-sm whitespace-nowrap">
              {lang === "fa" ? "برای نفر بعدی بکشید" : "Swipe for next"}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* پیام‌ها */}
      <main ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-2 scrollbar-thin">
        <div className="max-w-3xl mx-auto w-full flex flex-col justify-end min-h-full pb-2">
          
          {displayMessages.map((m, i) => {
            const prevMsg = displayMessages[i - 1];
            const isGrouped = prevMsg && prevMsg.sender === m.sender && (m.timestamp - prevMsg.timestamp < 120000);
            return <MessageBubble key={m.id} text={m.text} sender={m.sender} timestamp={m.timestamp} status={m.status} isGrouped={isGrouped} />;
          })}

          {displayTyping && <TypingIndicator />}

          {/* حالت انتظار (فقط ۵ ثانیه اول) */}
          {isWaiting && !isFakeMatch && (
            <div className="flex flex-col items-center justify-center py-6 mt-4">
              <div className="flex gap-1.5 mb-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }} />
                ))}
              </div>
              <p className="text-xs font-medium text-gray-500">
                {status === "connecting" ? t.connectingToStranger : t.lookingForSomeone}
              </p>
            </div>
          )}

          {isDisconnected && !isFakeMatch && (
            <div className="animate-msg flex flex-col items-center py-6 mt-4">
              <div className="w-12 h-12 bg-[#E5E5EA] rounded-full flex items-center justify-center mb-3">
                <UserX className="w-5 h-5 text-gray-500" />
              </div>
              <h3 className="text-sm font-bold text-charcoal-900 mb-1">{t.strangerLeftTitle}</h3>
              <p className="text-[11px] text-gray-500 mb-4 text-center max-w-xs">{t.strangerLeftDesc}</p>
              <button onClick={handleNextClick} className="px-4 py-2 rounded-full bg-ember-500 text-charcoal-900 font-bold text-xs shadow-sm active:scale-95 transition-all flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> {t.findNewStranger}
              </button>
            </div>
          )}
        </div>
      </main>

      {/* ورودی */}
      <div className="flex-none w-full bg-[#F2F2F7] z-40 pb-safe">
        <ChatInput 
          onSend={handleSend} 
          onTyping={visuallyMatched ? onTyping : undefined} 
          onNext={handleNextClick} 
          disabled={!visuallyMatched && !isDisconnected} 
        />
      </div>
    </div>
  );
}
