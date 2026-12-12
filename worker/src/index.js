import { DurableObject } from "cloudflare:workers";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/ws") {
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
        return new Response("Expected Upgrade: websocket", { status: 426 });
      }
      const id = env.CHAT_ROOM.idFromName("global");
      const stub = env.CHAT_ROOM.get(id);
      return stub.fetch(request);
    }
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response("Not found", { status: 404 });
  },
};

export class ChatRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map();
    this.waitingQueue = [];
    this.pairs = new Map();
    this.rateLimits = new Map();
    this.ctx.getWebSockets().forEach((ws) => {
      const attachment = ws.deserializeAttachment();
      if (attachment) {
        this.sessions.set(ws, attachment);
        if (attachment.state === "waiting") this.waitingQueue.push(attachment.id);
      }
    });
  }

  broadcastOnlineCount() {
    const count = this.sessions.size;
    const payload = JSON.stringify({ type: "online", count });
    for (const ws of this.sessions.keys()) {
      try { ws.send(payload); } catch (e) {}
    }
  }

  async fetch(request) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    const id = crypto.randomUUID();
    const session = { id, partnerId: null, state: "idle" };
    this.sessions.set(server, session);
    server.serializeAttachment(session);
    
    // ارسال تعداد آنلاین به کاربر جدید
    server.send(JSON.stringify({ type: "online", count: this.sessions.size }));
    // به‌روزرسانی برای بقیه
    this.broadcastOnlineCount();

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    const session = this.sessions.get(ws);
    if (!session) return;

    const now = Date.now();
    if (!this.rateLimits.has(session.id)) this.rateLimits.set(session.id, []);
    const timestamps = this.rateLimits.get(session.id).filter((t) => now - t < 5000);
    if (timestamps.length >= 20) {
      ws.send(JSON.stringify({ type: "rate-limited" }));
      return;
    }
    timestamps.push(now);
    this.rateLimits.set(session.id, timestamps);

    try {
      const data = JSON.parse(message);

      if (data.type === "find" || data.type === "next") {
        this.cleanupSession(session);
        session.state = "waiting";
        ws.serializeAttachment(session);
        this.waitingQueue.push(session.id);
        ws.send(JSON.stringify({ type: "waiting" }));

        if (this.waitingQueue.length >= 2) {
          const idA = this.waitingQueue.shift();
          const idB = this.waitingQueue.shift();
          if (idA !== idB) {
            this.pairs.set(idA, idB);
            this.pairs.set(idB, idA);
            for (const [socket, s] of this.sessions.entries()) {
              if (s.id === idA || s.id === idB) {
                s.state = "matched";
                s.partnerId = s.id === idA ? idB : idA;
                socket.serializeAttachment(s);
                socket.send(JSON.stringify({ type: "matched" }));
              }
            }
          }
        }
        return;
      }

      if (data.type === "message" && session.partnerId) {
        if (typeof data.text === "string" && data.text.length > 0 && data.text.length <= 2000) {
          const partner = this.findSocketBySessionId(session.partnerId);
          if (partner) {
            partner.send(JSON.stringify({
              type: "message",
              text: data.text,
              timestamp: Date.now(),
            }));
            // ACK: پیام با موفقیت ارسال شد
            ws.send(JSON.stringify({ type: "message-ack", msgId: data.msgId, status: "ok" }));
          } else {
            // ACK: پارتنر پیدا نشد
            ws.send(JSON.stringify({ type: "message-ack", msgId: data.msgId, status: "failed" }));
          }
        } else {
          // ACK: پیام طولانی بود یا خالی
          ws.send(JSON.stringify({ type: "message-ack", msgId: data.msgId, status: "failed" }));
        }
        return;
      }

      if (data.type === "typing" && session.partnerId) {
        const partner = this.findSocketBySessionId(session.partnerId);
        if (partner) {
          partner.send(JSON.stringify({ type: "typing", isTyping: !!data.isTyping }));
        }
        return;
      }

      if (data.type === "end") {
        this.cleanupSession(session);
        ws.send(JSON.stringify({ type: "ended" }));
        return;
      }
    } catch (e) {
      console.error("WebSocket message error:", e);
    }
  }

  cleanupSession(session) {
    if (session.partnerId) {
      const partnerSocket = this.findSocketBySessionId(session.partnerId);
      if (partnerSocket) {
        partnerSocket.send(JSON.stringify({ type: "partner-left" }));
      }
      this.pairs.delete(session.id);
      this.pairs.delete(session.partnerId);
    }
    this.waitingQueue = this.waitingQueue.filter((id) => id !== session.id);
    session.state = "idle";
    session.partnerId = null;
  }

  findSocketBySessionId(id) {
    for (const [ws, s] of this.sessions.entries()) {
      if (s.id === id) return ws;
    }
    return null;
  }

  async webSocketClose(ws) {
    const session = this.sessions.get(ws);
    if (session) {
      this.cleanupSession(session);
      this.sessions.delete(ws);
      this.broadcastOnlineCount();
    }
  }
}
