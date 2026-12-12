import { DurableObject } from "cloudflare:workers";

const ALLOWED_ORIGINS = [
  "https://gharibe-1dm.pages.dev",
  "http://localhost:5173",
  "http://localhost:4173"
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/ws") {
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
        return new Response("Expected Upgrade: websocket", { status: 426 });
      }
      
      const origin = request.headers.get("Origin");
      if (origin && !ALLOWED_ORIGINS.includes(origin) && !origin.includes("pages.dev")) {
        return new Response("Forbidden: Invalid Origin", { status: 403 });
      }

      const id = env.CHAT_ROOM.idFromName("global");
      const stub = env.CHAT_ROOM.get(id);
      return stub.fetch(request);
    }
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
    }
    return new Response("Not found", { status: 404 });
  },
};

export class ChatRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map(); // ws -> session
    this.socketById = new Map(); // id -> ws (برای جستجوی سریع O(1))
    this.waitingQueue = [];
    this.rateLimits = new Map();

    this.ctx.getWebSockets().forEach((ws) => {
      const attachment = ws.deserializeAttachment();
      if (attachment) {
        this.sessions.set(ws, attachment);
        this.socketById.set(attachment.id, ws);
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
    this.socketById.set(id, server);
    server.serializeAttachment(session);
    
    server.send(JSON.stringify({ type: "online", count: this.sessions.size }));
    this.broadcastOnlineCount();

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    const session = this.sessions.get(ws);
    if (!session) return;

    try {
      const data = JSON.parse(message);

      // Rate limit ONLY for actions (not typing)
      if (data.type !== "typing") {
        const now = Date.now();
        if (!this.rateLimits.has(session.id)) this.rateLimits.set(session.id, []);
        const timestamps = this.rateLimits.get(session.id).filter((t) => now - t < 5000);
        if (timestamps.length >= 20) {
          ws.send(JSON.stringify({ type: "rate-limited" }));
          return;
        }
        timestamps.push(now);
        this.rateLimits.set(session.id, timestamps);
      }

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
            const wsA = this.socketById.get(idA);
            const wsB = this.socketById.get(idB);
            const sessA = wsA ? this.sessions.get(wsA) : null;
            const sessB = wsB ? this.sessions.get(wsB) : null;

            if (wsA && wsB && sessA && sessB) {
              sessA.state = "matched"; sessA.partnerId = idB;
              sessB.state = "matched"; sessB.partnerId = idA;
              wsA.serializeAttachment(sessA);
              wsB.serializeAttachment(sessB);
              wsA.send(JSON.stringify({ type: "matched" }));
              wsB.send(JSON.stringify({ type: "matched" }));
            }
          }
        }
        return;
      }

      if (data.type === "message" && session.partnerId) {
        const partnerWs = this.socketById.get(session.partnerId);
        const partnerSess = partnerWs ? this.sessions.get(partnerWs) : null;

        // چک کردن اینکه پارتنر واقعاً ما رو به عنوان پارتنر قبول داره (جلوگیری از LEAK)
        if (partnerWs && partnerSess && partnerSess.partnerId === session.id) {
          if (typeof data.text === "string" && data.text.length > 0 && data.text.length <= 2000) {
            partnerWs.send(JSON.stringify({
              type: "message",
              text: data.text,
              timestamp: Date.now(),
            }));
            ws.send(JSON.stringify({ type: "message-ack", msgId: data.msgId, status: "ok" }));
          } else {
            ws.send(JSON.stringify({ type: "message-ack", msgId: data.msgId, status: "failed" }));
          }
        } else {
          ws.send(JSON.stringify({ type: "message-ack", msgId: data.msgId, status: "failed" }));
        }
        return;
      }

      if (data.type === "typing" && session.partnerId) {
        const partnerWs = this.socketById.get(session.partnerId);
        const partnerSess = partnerWs ? this.sessions.get(partnerWs) : null;
        if (partnerWs && partnerSess && partnerSess.partnerId === session.id) {
          partnerWs.send(JSON.stringify({ type: "typing", isTyping: !!data.isTyping }));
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
      const partnerWs = this.socketById.get(session.partnerId);
      const partnerSess = partnerWs ? this.sessions.get(partnerWs) : null;
      
      if (partnerWs && partnerSess) {
        // پاکسازی سشن شریک قبلی (رفع باگ شماره ۱)
        partnerSess.partnerId = null;
        partnerSess.state = "idle";
        partnerWs.serializeAttachment(partnerSess);
        partnerWs.send(JSON.stringify({ type: "partner-left" }));
      }
    }
    this.waitingQueue = this.waitingQueue.filter((id) => id !== session.id);
    session.state = "idle";
    session.partnerId = null;
  }

  async webSocketClose(ws) {
    const session = this.sessions.get(ws);
    if (session) {
      this.cleanupSession(session);
      this.sessions.delete(ws);
      this.socketById.delete(session.id);
      this.rateLimits.delete(session.id);
      this.broadcastOnlineCount();
    }
  }

  async webSocketError(ws, error) {
    console.error("WebSocket error:", error);
    this.webSocketClose(ws);
  }
}
