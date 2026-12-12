import { useEffect, useRef, useState, useCallback } from "react";
import { GREETING_SCRIPT } from "../data/botScripts";

export function useBot(active, lang) {
  const [botMessages, setBotMessages] = useState([]);
  const [botTyping, setBotTyping] = useState(false);
  const timeoutsRef = useRef([]);
  const userMessageCount = useRef(0);
  const followUpTimerRef = useRef(null);

  const clearAllTimers = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    if (followUpTimerRef.current) {
      clearTimeout(followUpTimerRef.current);
      followUpTimerRef.current = null;
    }
    setBotTyping(false);
  }, []);

  const addMessage = useCallback((text, sender) => {
    setBotMessages((prev) => [
      ...prev,
      { id: `${sender}-${Date.now()}-${Math.random()}`, text, sender, timestamp: Date.now(), status: "ok" },
    ]);
  }, []);

  const scheduleMessage = useCallback((text, delayMs) => {
    timeoutsRef.current.push(setTimeout(() => setBotTyping(true), Math.max(0, delayMs - 2000)));
    timeoutsRef.current.push(
      setTimeout(() => {
        setBotTyping(false);
        addMessage(text, "stranger");
      }, delayMs)
    );
  }, [addMessage]);

  useEffect(() => {
    clearAllTimers();
    setBotMessages([]);
    userMessageCount.current = 0;

    if (!active) return;

    const script = GREETING_SCRIPT[lang] || GREETING_SCRIPT["en"];

    // پیام اول (سلام) بعد از 2.5 ثانیه
    scheduleMessage(script.opening1, 2500);
    
    // پیام دوم (خوبی؟) بعد از 6.5 ثانیه (یعنی 4 ثانیه بعد از پیام اول)
    // این تایمر را جدا نگه می‌داریم تا اگر کاربر زودتر جواب داد، آن را کنسل کنیم
    followUpTimerRef.current = setTimeout(() => {
      setBotTyping(true);
      setTimeout(() => {
        setBotTyping(false);
        addMessage(script.opening2, "stranger");
      }, 1500);
    }, 6500);

    return clearAllTimers;
  }, [active, lang, clearAllTimers, scheduleMessage, addMessage]);

  const handleUserMessage = useCallback((text) => {
    // همیشه پیام کاربر را ثبت کن (حتی اگر ربات جواب نده)
    addMessage(text, "self");
    userMessageCount.current += 1;

    // اگر کاربر زودتر از موعد جواب داد، پیام "خوبی؟" ربات را کنسل کن
    if (followUpTimerRef.current) {
      clearTimeout(followUpTimerRef.current);
      followUpTimerRef.current = null;
      setBotTyping(false);
    }

    // ربات حداکثر به ۳ پیام اول جواب می‌دهد
    if (userMessageCount.current > 3) return;

    const script = GREETING_SCRIPT[lang] || GREETING_SCRIPT["en"];
    let replyText = "";
    
    if (userMessageCount.current === 1) {
      replyText = script.reply1[Math.floor(Math.random() * script.reply1.length)];
    } else if (userMessageCount.current === 2) {
      replyText = script.reply2[Math.floor(Math.random() * script.reply2.length)];
    } else if (userMessageCount.current === 3) {
      replyText = script.reply3[Math.floor(Math.random() * script.reply3.length)];
    }

    if (replyText) {
      // تاخیر طبیعی بین 6 تا 10 ثانیه
      const randomDelay = 6000 + Math.floor(Math.random() * 4000);
      scheduleMessage(replyText, randomDelay);
    }
  }, [lang, addMessage, scheduleMessage]);

  return { botMessages, botTyping, handleUserMessage };
}
