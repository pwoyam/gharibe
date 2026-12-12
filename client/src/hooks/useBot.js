import { useEffect, useRef, useState } from "react";
import { BOT_SCRIPTS } from "../data/botScripts";

export function useBot(active, lang) {
  const [botMessages, setBotMessages] = useState([]);
  const [botTyping, setBotTyping] = useState(false);
  const [script, setScript] = useState(null);
  const timeoutsRef = useRef([]);
  const userRepliedRef = useRef(false);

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
    timeoutsRef.current.push(setTimeout(() => setBotTyping(true), Math.max(0, delayMs - 1200)));
    timeoutsRef.current.push(
      setTimeout(() => {
        setBotTyping(false);
        addMessage(text, "stranger");
      }, delayMs)
    );
  };

  const playSequence = (messages, startOffset = 0) => {
    let acc = startOffset;
    messages.forEach((m) => {
      acc += m.delay || 2000;
      scheduleMessage(m.text, acc);
    });
    return acc;
  };

  useEffect(() => {
    clearTimers();
    setBotMessages([]);
    setScript(null);
    userRepliedRef.current = false;

    if (!active) return;

    // انتخاب یک مکالمه تصادفی
    const newScript = BOT_SCRIPTS[Math.floor(Math.random() * BOT_SCRIPTS.length)];
    setScript(newScript);

    const opening = newScript.opening[lang] || newScript.opening["en"];
    // شروع مکالمه با تاخیر بسیار کوتاه (انگار طرف مقابل همین الان تایپ کرده)
    playSequence(opening, 1000);

    return clearTimers;
  }, [active, lang]);

  const handleUserMessage = (text) => {
    if (!script) return;
    userRepliedRef.current = true;
    addMessage(text, "self");

    const lower = text.toLowerCase();
    let matchedKey = null;
    const keywords = script.keywords || {};
    
    for (const key of Object.keys(keywords)) {
      if (lower.includes(key)) {
        matchedKey = key;
        break;
      }
    }

    const responseSet = matchedKey ? keywords[matchedKey] : script.fallback;
    const responses = responseSet[lang] || responseSet["en"];

    if (responses && responses.length > 0) {
      timeoutsRef.current.push(setTimeout(() => playSequence(responses, 0), 800));
    }
  };

  return { botMessages, botTyping, handleUserMessage };
}
