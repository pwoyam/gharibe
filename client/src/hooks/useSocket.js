import { useEffect, useRef, useState, useCallback } from "react";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8787/ws";

export function useSocket() {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("idle");
  const [messages, setMessages] = useState([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
      setStatus("idle");
      setMessages([]);
      setPartnerTyping(false);
    };
    ws.onerror = (err) => console.warn("WebSocket error:", err);

    ws.onmessage = (event) => {
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      switch (data.type) {
        case "waiting":
          setStatus("waiting");
          setPartnerTyping(false);
          break;
        case "matched":
          setStatus("matched");
          setMessages([]);
          setPartnerTyping(false);
          break;
        case "message":
          setMessages((prev) => [
            ...prev,
            {
              id: `${data.timestamp}-${Math.random()}`,
              text: data.text,
              sender: "stranger",
              timestamp: data.timestamp,
            },
          ]);
          setPartnerTyping(false);
          break;
        case "typing":
          setPartnerTyping(!!data.isTyping);
          break;
        case "partner-left":
          setStatus("disconnected");
          setPartnerTyping(false);
          break;
        case "ended":
          setStatus("idle");
          break;
        case "rate-limited":
          setRateLimited(true);
          setTimeout(() => setRateLimited(false), 2000);
          break;
      }
    };

    return () => ws.close();
  }, []);

  // ارسال امن — اگر سوکت هنوز OPEN نیست، در صف می‌ماند
  const send = useCallback((payload) => {
    const ws = wsRef.current;
    if (!ws) return;
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    } else if (ws.readyState === WebSocket.CONNECTING) {
      ws.addEventListener("open", () => ws.send(JSON.stringify(payload)), { once: true });
    }
  }, []);

  const findStranger = useCallback(() => {
    setStatus("connecting");
    setMessages([]);
    send({ type: "find" });
  }, [send]);

  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;
    send({ type: "message", text: text.trim() });
    setMessages((prev) => [
      ...prev,
      {
        id: `self-${Date.now()}-${Math.random()}`,
        text: text.trim(),
        sender: "self",
        timestamp: Date.now(),
      },
    ]);
  }, [send]);

  const sendTyping = useCallback((isTyping) => {
    send({ type: "typing", isTyping });
  }, [send]);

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

  return {
    connected,
    status,
    messages,
    partnerTyping,
    rateLimited,
    onlineCount,
    findStranger,
    sendMessage,
    sendTyping,
    nextStranger,
    endChat,
  };
}
