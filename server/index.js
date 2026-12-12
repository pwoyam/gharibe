import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  connectionStateRecovery: { maxDisconnectionDuration: 2 * 60 * 1000 },
  maxHttpBufferSize: 1e5, // حداکثر 100KB برای هر پیام (جلوگیری از حمله حجمی)
  pingTimeout: 20000,
  pingInterval: 25000,
});

// ================================================================
// 🛡️ لایه ۱: Crash Resistance — محافظت از crash سرور
// ================================================================
process.on("uncaughtException", (err) => {
  console.error("[uncaughtException]", err?.message || err);
  // سرور خاموش نمی‌شود؛ خطا لاگ می‌شود و ادامه می‌دهد
});

process.on("unhandledRejection", (reason) => {
  console.error("[unhandledRejection]", reason);
});

// ================================================================
// 📊 وضعیت درون‌حافظه‌ای
// ================================================================
let waitingQueue = [];
const pairs = new Map();
const rooms = new Map();

// ================================================================
// ⏱️ لایه ۲: Rate Limiting — جلوگیری از اسپم
// ================================================================
const WINDOW_MS = 5000;
const MAX_MESSAGES = 15;   // 15 پیام در 5 ثانیه
const MAX_FINDS = 5;       // 5 بار find/next در 5 ثانیه
const rateLimits = new Map(); // socketId -> { messages: [], finds: [] }

function checkRateLimit(socketId, type) {
  const now = Date.now();
  if (!rateLimits.has(socketId)) rateLimits.set(socketId, { messages: [], finds: [] });
  const entry = rateLimits.get(socketId);
  const arr = type === "message" ? entry.messages : entry.finds;
  while (arr.length > 0 && now - arr[0] > WINDOW_MS) arr.shift();
  const limit = type === "message" ? MAX_MESSAGES : MAX_FINDS;
  if (arr.length >= limit) return false;
  arr.push(now);
  return true;
}

function clearRateLimit(socketId) {
  rateLimits.delete(socketId);
}

// پاکسازی دوره‌ای رکوردهای قدیمی
setInterval(() => {
  for (const [id, entry] of rateLimits.entries()) {
    if (entry.messages.length === 0 && entry.finds.length === 0) rateLimits.delete(id);
  }
}, 60000);

// ================================================================
// 🔧 Helper functions با try/catch
// ================================================================
function updateOnlineCount() {
  try { io.emit("online-count", io.engine.clientsCount); }
  catch (err) { console.error("[online-count]", err); }
}

function removeFromQueue(socketId) {
  waitingQueue = waitingQueue.filter((id) => id !== socketId);
}

function cleanupPair(socketId) {
  try {
    const partnerId = pairs.get(socketId);
    if (partnerId) {
      pairs.delete(socketId);
      pairs.delete(partnerId);
      rooms.delete(socketId);
      rooms.delete(partnerId);
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) partnerSocket.emit("stranger-left");
    }
  } catch (err) { console.error("[cleanupPair]", err); }
}

function tryMatch() {
  try {
    while (waitingQueue.length >= 2) {
      const a = waitingQueue.shift();
      const b = waitingQueue.shift();
      const sa = io.sockets.sockets.get(a);
      const sb = io.sockets.sockets.get(b);
      if (!sa || !sb) {
        if (sa) waitingQueue.unshift(a);
        if (sb) waitingQueue.unshift(b);
        continue;
      }
      const roomId = `room-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      pairs.set(a, b);
      pairs.set(b, a);
      rooms.set(a, roomId);
      rooms.set(b, roomId);
      sa.join(roomId);
      sb.join(roomId);
      io.to(a).emit("matched", { roomId });
      io.to(b).emit("matched", { roomId });
    }
  } catch (err) { console.error("[tryMatch]", err); }
}

// پاکسازی دوره‌ای صف از سوکت‌های مرده
setInterval(() => {
  const before = waitingQueue.length;
  waitingQueue = waitingQueue.filter((id) => io.sockets.sockets.has(id));
  if (before !== waitingQueue.length) console.log(`[queue-cleanup] ${before} -> ${waitingQueue.length}`);
}, 15000);

// ================================================================
// 🔌 مدیریت اتصال‌ها
// ================================================================
io.on("connection", (socket) => {
  try { updateOnlineCount(); } catch (err) { console.error(err); }

  // Wrapper برای try/catch تمام handlerها
  const safe = (handler) => (data) => {
    try { handler(data); }
    catch (err) {
      console.error(`[handler:${socket.id}]`, err?.message || err);
      try { socket.emit("error-occurred"); } catch {}
    }
  };

  socket.on("find-stranger", safe(() => {
    if (!checkRateLimit(socket.id, "find")) {
      socket.emit("rate-limited");
      return;
    }
    cleanupPair(socket.id);
    removeFromQueue(socket.id);
    waitingQueue.push(socket.id);
    socket.emit("waiting");
    tryMatch();
  }));

  socket.on("send-message", safe((data) => {
    if (!data || typeof data.text !== "string") return;
    const text = data.text.trim();
    if (!text || text.length > 2000) return;
    if (!checkRateLimit(socket.id, "message")) {
      socket.emit("rate-limited");
      return;
    }
    const partnerId = pairs.get(socket.id);
    if (!partnerId) return;
    if (!io.sockets.sockets.get(partnerId)) { cleanupPair(socket.id); return; }
    io.to(partnerId).emit("receive-message", { text, timestamp: Date.now() });
  }));

  socket.on("typing", safe((data) => {
    if (!data || typeof data.isTyping !== "boolean") return;
    const partnerId = pairs.get(socket.id);
    if (!partnerId) return;
    io.to(partnerId).emit("partner-typing", { isTyping: data.isTyping });
  }));

  socket.on("next-stranger", safe(() => {
    if (!checkRateLimit(socket.id, "find")) {
      socket.emit("rate-limited");
      return;
    }
    cleanupPair(socket.id);
    removeFromQueue(socket.id);
    waitingQueue.push(socket.id);
    socket.emit("waiting");
    tryMatch();
  }));

  socket.on("end-chat", safe(() => {
    cleanupPair(socket.id);
    removeFromQueue(socket.id);
    socket.emit("chat-ended");
  }));

  // ♻️ Reconnect: پاکسازی کامل هنگام قطع
  socket.on("disconnect", safe(() => {
    cleanupPair(socket.id);
    removeFromQueue(socket.id);
    clearRateLimit(socket.id);
    updateOnlineCount();
  }));

  socket.on("error", (err) => console.error(`[socket-error:${socket.id}]`, err?.message || err));
});

// ================================================================
// 🌐 HTTP endpoints
// ================================================================
app.get("/health", (_req, res) => {
  try { res.json({ ok: true, waiting: waitingQueue.length, online: io.engine.clientsCount }); }
  catch { res.status(500).json({ ok: false }); }
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => console.log(`UNKNOWN server running on http://localhost:${PORT}`));

// 🛑 Graceful shutdown
const shutdown = () => {
  console.log("Shutting down gracefully...");
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
