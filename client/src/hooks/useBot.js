import { useEffect, useRef, useState } from "react";
import { GREETING_SCRIPT } from "../data/botScripts";

export function useBot(active, lang) {
  const [botMessages, setBotMessages] = useState([]);
  const [botTyping, setBotTyping] = useState(false);
  const timeoutsRef = useRef([]);
  const hasRepliedRef = useRef(false);

  const clearTimers = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setBotTyping(false);
  };

  const addMessage = (text) => {
    setBotMessages((prev) => [
      ...prev,
      { id: `stranger-${Date.now()}-${Math.random()}`, text, sender: "stranger", timestamp: Date.now(), status: "ok" },
    ]);
  };

  const scheduleMessage = (text, delayMs) => {
    // نشان دادن تایپینگ 2 ثانیه قبل از ارسال پیام
    timeoutsRef.current.push(setTimeout(() => setBotTyping(true), Math.max(0, delayMs - 2000)));
    timeoutsRef.current.push(
      setTimeout(() => {
        setBotTyping(false);
        addMessage(text);
      }, delayMs)
    );
  };

  useEffect(() => {
    clearTimers();
    setBotMessages([]);
    hasRepliedRef.current = false;

    if (!active) return;

    const script = GREETING_SCRIPT[lang] || GREETING_SCRIPT["en"];

    // پیام اول (سلام) بعد از 3 ثانیه
    scheduleMessage(script.opening1, 3000);
    
    // پیام دوم (خوبی؟) بعد از 5 ثانیه دیگر (یعنی 8 ثانیه بعد از شروع)
    scheduleMessage(script.opening2, 8000);

    return clearTimers;
  }, [active, lang]);

  const handleUserMessage = (text) => {
    // اگر ربات قبلا یک بار جواب داده، دیگر اصلا جواب نده
    if (hasRepliedRef.current) return;
    hasRepliedRef.current = true;

    // پیام کاربر را ثبت کن
    setBotMessages((prev) => [
      ...prev,
      { id: `self-${Date.now()}`, text, sender: "self", timestamp: Date.now(), status: "ok" },
    ]);

    // ربات بعد از 6 ثانیه یک جواب کوتاه می‌دهد و تمام
    const script = GREETING_SCRIPT[lang] || GREETING_SCRIPT["en"];
    const randomReply = script.replies[Math.floor(Math.random() * script.replies.length)];

    scheduleMessage(randomReply, 6000); 
  };

  return { botMessages, botTyping, handleUserMessage };
}
