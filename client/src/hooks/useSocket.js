import { useEffect, useRef, useState, useCallback } from "react";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8787/ws";

export function useSocket() {
  const wsRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("idle");
  const [messages, setMessages] = useState([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);


  // 📳 تابع لرزش گوشی
  const triggerHaptic = (type) => {
    if ("vibrate" in navigator) {
      if (type === "match") navigator.vibrate([50, 50, 50]);
      if (type === "message") navigator.vibrate(30);
    }
  };

  // 🔔 تغییر عنوان تب در صورت دریافت پیام
  let unreadCount = 0;
  const updateTitle = () => {
    if (document.hidden) {
      unreadCount++;
      document.title = `(${unreadCount}) پیام جدید | gharibe`;
    }
  };

  // بازگرداندن عنوان به حالت اولیه وقتی کاربر به تب برمی‌گردد
  const handleVisibilityChange = () => {
    if (!document.hidden) {
      unreadCount = 0;
      document.title = "gharibe — Talk to someone new | غریبه";
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  useEffect(() => {
    let isMounted = true;
    let reconnectTimeout;

    const connect = () => {
      if (!isMounted) return;
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        reconnectAttempts.current = 0;
      };

      ws.onclose = () => {
        setConnected(false);
        setStatus("idle");
        setMessages([]);
        setPartnerTyping(false);
        
        if (isMounted) {
          const timeout = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 10000);
          reconnectAttempts.current += 1;
          reconnectTimeout = setTimeout(connect, timeout);
        }
      };

      ws.onmessage = (event) => {
        let data;
        try { data = JSON.parse(event.data); } catch { return; }
        switch (data.type) {
          case "online": setOnlineCount(data.count); break;
          case "waiting": setStatus("waiting"); setPartnerTyping(false); break;
          case "matched": setStatus("matched"); setMessages([]); setPartnerTyping(false); triggerHaptic("match"); break;
          case "message":
            setMessages((prev) => [...prev, {
              id: `${data.timestamp}-${Math.random()}`,
              text: data.text, sender: "stranger", timestamp: data.timestamp, status: "ok"
            }]);
            setPartnerTyping(false); triggerHaptic("message"); updateTitle();
            break;
          case "message-ack":
            setMessages((prev) => prev.map((m) => m.id === data.msgId ? { ...m, status: data.status } : m));
            break;
          case "typing": setPartnerTyping(!!data.isTyping); break;
          case "partner-left": setStatus("disconnected"); setPartnerTyping(false); break;
          case "ended": setStatus("idle"); break;
          case "rate-limited": setRateLimited(true); setTimeout(() => setRateLimited(false), 2000); break;
        }
      };
    };

    connect();

    return () => {
      isMounted = false;
      clearTimeout(reconnectTimeout);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // 🔴 اصلاح مهم: اگر سوکت هنوز وصل نشده باشد، پیام را در صف قرار می‌دهد تا به محض اتصال ارسال شود
  const send = useCallback((payload) => {
    const ws = wsRef.current;
    if (!ws) return;
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    } else if (ws.readyState === WebSocket.CONNECTING) {
      ws.addEventListener("open", () => ws.send(JSON.stringify(payload)), { once: true });
    }
  }, []);

  const findStranger = useCallback(() => { setStatus("connecting"); setMessages([]); send({ type: "find" }); }, [send]);
  
  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;
    const msgId = crypto.randomUUID();
    send({ type: "message", text: text.trim(), msgId });
    setMessages((prev) => [...prev, { id: msgId, text: text.trim(), sender: "self", timestamp: Date.now(), status: "sending" }]);
  }, [send]);

  const sendTyping = useCallback((isTyping) => send({ type: "typing", isTyping }), [send]);
  
  const nextStranger = useCallback(() => { 
    setMessages([]); 
    setPartnerTyping(false); 
    setStatus("connecting"); 
    send({ type: "next" }); 
  }, [send]);
  
  const endChat = useCallback(() => { 
    send({ type: "end" }); 
    setMessages([]); 
    setPartnerTyping(false); 
    setStatus("idle"); 
  }, [send]);

  return { connected, status, messages, partnerTyping, rateLimited, onlineCount, findStranger, sendMessage, sendTyping, nextStranger, endChat };
}
