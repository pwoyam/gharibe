import { useEffect, useRef, useState, useCallback } from "react";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8787/ws";

export function useSocket() {
  const wsRef = useRef(null);
  const messageQueue = useRef([]);
  const reconnectAttempts = useRef(0);
  const unreadCountRef = useRef(0);

  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("idle");
  const [messages, setMessages] = useState([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        unreadCountRef.current = 0;
        document.title = "gharibe — Talk to someone new | غریبه";
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (!WS_URL) return;
    
    let isMounted = true;
    let reconnectTimeout;

    const connect = () => {
      if (!isMounted) return;
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        setStatus((prev) => (prev === "reconnecting" ? "idle" : prev));
        reconnectAttempts.current = 0;
        
        while (messageQueue.current.length > 0) {
          const payload = messageQueue.current.shift();
          ws.send(JSON.stringify(payload));
        }
      };

      ws.onclose = () => {
        setConnected(false);
        setStatus((prev) => (prev === "matched" ? "reconnecting" : "idle"));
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
          case "online": 
            const fakeCount = data.count === 0 ? 10 : 10 + (data.count * 2) - 1;
            setOnlineCount(fakeCount); 
            break;
          case "waiting": 
            setStatus("waiting"); 
            setPartnerTyping(false); 
            break;
          case "matched": 
            setStatus("matched"); 
            setMessages([]); 
            setPartnerTyping(false); 
            if ("vibrate" in navigator) navigator.vibrate([50, 50, 50]);
            break;
          case "message":
            setMessages((prev) => [...prev, {
              id: `${data.timestamp}-${Math.random()}`,
              text: data.text,
              sender: "stranger",
              timestamp: data.timestamp,
              status: "ok",
              replyTo: data.replyTo || null,
              reactions: []
            }]);
            setPartnerTyping(false);
            if ("vibrate" in navigator) navigator.vibrate(30);
            if (document.hidden) {
              unreadCountRef.current++;
              document.title = `(${unreadCountRef.current}) پیام جدید | gharibe`;
            }
            break;
          case "reaction":
            setMessages((prev) => 
              prev.map(m => m.id === data.msgId ? { 
                ...m, 
                reactions: [...(m.reactions || []), data.emoji] 
              } : m)
            );
            break;
          case "message-ack":
            setMessages((prev) => prev.map((m) => m.id === data.msgId ? { ...m, status: data.status } : m));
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
    };

    connect();

    return () => {
      isMounted = false;
      clearTimeout(reconnectTimeout);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const send = useCallback((payload) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    } else {
      if (messageQueue.current.length < 50) {
        messageQueue.current.push(payload);
      }
    }
  }, []);

  const findStranger = useCallback(() => { setStatus("connecting"); setMessages([]); send({ type: "find" }); }, [send]);
  
  const sendMessage = useCallback((text, replyTo = null) => {
    if (!text.trim()) return;
    const msgId = crypto.randomUUID();
    send({ type: "message", text: text.trim(), msgId, replyTo });
    setMessages((prev) => [...prev, { 
      id: msgId, 
      text: text.trim(), 
      sender: "self", 
      timestamp: Date.now(), 
      status: "sending",
      replyTo: replyTo,
      reactions: []
    }]);
  }, [send]);

  const sendReaction = useCallback((msgId, emoji) => {
    send({ type: "reaction", msgId, emoji });
    setMessages((prev) => 
      prev.map(m => m.id === msgId ? { 
        ...m, 
        reactions: [...(m.reactions || []), emoji] 
      } : m)
    );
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

  return { 
    connected, status, messages, 
    partnerLeft: status === "disconnected", 
    partnerTyping, rateLimited, onlineCount, 
    findStranger, sendMessage, sendTyping, nextStranger, endChat, sendReaction
  };
}
