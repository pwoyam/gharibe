import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3001";

export function useSocket() {
  const socketRef = useRef(null);
  const initialConnectRef = useRef(true);
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [status, setStatus] = useState("idle");
  const [messages, setMessages] = useState([]);
  const [partnerLeft, setPartnerLeft] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);
  const [rateLimited, setRateLimited] = useState(false);

  useEffect(() => {
    const socket = io(SERVER_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 3000,
      timeout: 10000,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      setReconnecting(false);
      if (initialConnectRef.current) {
        initialConnectRef.current = false;
        setStatus((s) => (s === "idle" ? "idle" : "connecting"));
      } else {
        // بعد از reconnect، حالت چت قبلی از دست رفته — ریست می‌کنیم
        setStatus("idle");
        setMessages([]);
        setPartnerLeft(false);
        setPartnerTyping(false);
      }
    });

    socket.io.on("reconnect_attempt", () => setReconnecting(true));
    socket.io.on("reconnect_failed", () => setReconnecting(false));

    socket.on("disconnect", () => {
      setConnected(false);
      setStatus("idle");
      setMessages([]);
      setPartnerLeft(false);
      setPartnerTyping(false);
    });

    socket.on("online-count", (c) => setOnlineCount(c));
    socket.on("waiting", () => { setStatus("waiting"); setPartnerLeft(false); setPartnerTyping(false); });
    socket.on("matched", () => { setStatus("matched"); setMessages([]); setPartnerLeft(false); setPartnerTyping(false); });
    socket.on("receive-message", ({ text, timestamp }) => {
      setMessages((prev) => [...prev, { id: `${timestamp}-${Math.random()}`, text, sender: "stranger", timestamp }]);
      setPartnerTyping(false);
    });
    socket.on("partner-typing", ({ isTyping }) => setPartnerTyping(isTyping));
    socket.on("stranger-left", () => { setPartnerLeft(true); setStatus("disconnected"); setPartnerTyping(false); });
    socket.on("chat-ended", () => setStatus("ended"));
    socket.on("rate-limited", () => {
      setRateLimited(true);
      setTimeout(() => setRateLimited(false), 2500);
    });
    socket.on("error-occurred", () => console.warn("Server error occurred"));

    return () => socket.disconnect();
  }, []);

  const findStranger = useCallback(() => {
    setStatus("connecting"); setMessages([]); setPartnerLeft(false);
    if (socketRef.current?.connected) socketRef.current.emit("find-stranger");
    else socketRef.current?.once("connect", () => socketRef.current.emit("find-stranger"));
  }, []);

  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;
    socketRef.current?.emit("send-message", { text });
    setMessages((prev) => [...prev, { id: `self-${Date.now()}-${Math.random()}`, text: text.trim(), sender: "self", timestamp: Date.now() }]);
  }, []);

  const sendTyping = useCallback((isTyping) => socketRef.current?.emit("typing", { isTyping }), []);

  const nextStranger = useCallback(() => {
    setMessages([]); setPartnerLeft(false); setPartnerTyping(false); setStatus("connecting");
    socketRef.current?.emit("next-stranger");
  }, []);

  const endChat = useCallback(() => {
    socketRef.current?.emit("end-chat"); setMessages([]); setPartnerLeft(false); setPartnerTyping(false);
  }, []);

  return { connected, reconnecting, rateLimited, status, messages, partnerLeft, partnerTyping, onlineCount, findStranger, sendMessage, sendTyping, nextStranger, endChat };
}
