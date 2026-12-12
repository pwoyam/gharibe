import { useEffect, useRef, useState } from "react";
import { SIMPLE_GREETINGS } from "../data/botScripts";

export function useBot(active, lang) {
  const [botMessages, setBotMessages] = useState([]);
  const [botTyping, setBotTyping] = useState(false);
  const timeoutsRef = useRef([]);
  const hasRepliedRef = useRef(false); // 👈 جلوگیری از تکرار جواب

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
    // وانمود به تایپ کردن 1.2 ثانیه قبل از ارسال
    timeoutsRef.current.push(setTimeout(() => setBotTyping(true), Math.max(0, delayMs - 1200)));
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

    // انتخاب یک سلام تصادفی
    const script = SIMPLE_GREETINGS[Math.floor(Math.random() * SIMPLE_GREETINGS.length)];
    const messages = script.opening[lang] || script.opening["en"];

    // پیام اول (سلام) بعد از 1.5 ثانیه
    scheduleMessage(messages[0], 1500);
    
    // پیام دوم (خوبی؟) بعد از 4.5 ثانیه
    scheduleMessage(messages[1], 4500);

    return clearTimers;
  }, [active, lang]);

  const handleUserMessage = (text) => {
    // اگر قبلا جواب داده، دیگر جواب نده تا طبیعی‌تر باشد
    if (hasRepliedRef.current) return;
    hasRepliedRef.current = true;

    setBotMessages((prev) => [
      ...prev,
      { id: `self-${Date.now()}`, text, sender: "self", timestamp: Date.now(), status: "ok" },
    ]);

    // یک جواب ساده و کوتاه بعد از 2.5 ثانیه
    const script = SIMPLE_GREETINGS[0]; // از اولین تمپلیت استفاده کن
    const replies = script.replies[lang] || script.replies["en"];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];

    scheduleMessage(randomReply, 2500);
  };

  return { botMessages, botTyping, handleUserMessage };
}
