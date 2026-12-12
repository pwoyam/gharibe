import { useEffect, useRef, useState } from "react";
import { GREETING_SCRIPT } from "../data/botScripts";

export function useBot(active, lang) {
  const [botMessages, setBotMessages] = useState([]);
  const [botTyping, setBotTyping] = useState(false);
  const timeoutsRef = useRef([]);
  const userMessageCount = useRef(0);

  const clearTimers = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setBotTyping(false);
  };

  const addMessage = (text, sender) => {
    setBotMessages((prev) => [
      ...prev,
      { id: `${sender}-${Date.now()}-${Math.random()}`, text, sender, timestamp: Date.now(), status: "ok" },
    ]);
  };

  const scheduleMessage = (text, delayMs) => {
    // نشان دادن تایپینگ 2.5 ثانیه قبل از ارسال پیام
    timeoutsRef.current.push(setTimeout(() => setBotTyping(true), Math.max(0, delayMs - 2500)));
    timeoutsRef.current.push(
      setTimeout(() => {
        setBotTyping(false);
        addMessage(text, "stranger");
      }, delayMs)
    );
  };

  useEffect(() => {
    clearTimers();
    setBotMessages([]);
    userMessageCount.current = 0;

    if (!active) return;

    const script = GREETING_SCRIPT[lang] || GREETING_SCRIPT["en"];

    // پیام اول (سلام) بعد از 3 ثانیه
    scheduleMessage(script.opening1, 3000);
    
    // پیام دوم (خوبی؟) بعد از 8 ثانیه (یعنی 5 ثانیه بعد از پیام اول)
    scheduleMessage(script.opening2, 8000);

    return clearTimers;
  }, [active, lang]);

  const handleUserMessage = (text) => {
    // 🔴 رفع باگ: همیشه پیام کاربر را در صفحه ثبت کن، حتی اگر ربات جواب نده
    addMessage(text, "self");
    userMessageCount.current += 1;

    const script = GREETING_SCRIPT[lang] || GREETING_SCRIPT["en"];
    let replyText = "";

    // ربات فقط به ۳ پیام اول جواب می‌دهد
    if (userMessageCount.current === 1) {
      replyText = script.reply1[Math.floor(Math.random() * script.reply1.length)];
    } else if (userMessageCount.current === 2) {
      replyText = script.reply2[Math.floor(Math.random() * script.reply2.length)];
    } else if (userMessageCount.current === 3) {
      replyText = script.reply3[Math.floor(Math.random() * script.reply3.length)];
    }

    if (replyText) {
      // تاخیر تصادفی بین 7 تا 12 ثانیه تا کاملاً طبیعی باشد
      const randomDelay = 7000 + Math.floor(Math.random() * 5000);
      scheduleMessage(replyText, randomDelay);
    }
  };

  return { botMessages, botTyping, handleUserMessage };
}
