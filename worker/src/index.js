import { DurableObject } from "cloudflare:workers";

const PROD_HOST = "gharibe-1dm.pages.dev";
const DEV_ORIGINS = ["http://localhost:5173", "http://localhost:4173"];

const MAX_TEXT = 2000;
const MAX_REPLY_TEXT = 200;
const MAX_EMOJI = 16;
const MAX_ID = 64;

const isAllowedOrigin = (origin) => {
  if (!origin) return false;
  try {
    const url = new URL(origin);
    if (DEV_ORIGINS.includes(url.origin)) return true;
    if (url.protocol !== "https:") return false;
    // دامنه اصلی + پیش‌نمایش‌های همین پروژه (<hash>.gharibe-1dm.pages.dev)
    return url.hostname === PROD_HOST || url.hostname.endsWith(`.${PROD_HOST}`);
  } catch {
    return false;
  }
};

const isShortString = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/ws") {
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
        return new Response("Expected Upgrade: websocket", { status: 426 });
      }

      const origin = request.headers.get("Origin");
      if (!isAllowedOrigin(origin)) {
        return new Response("Forbidden: Invalid Origin", { status: 403 });
      }

      const id = env.CHAT_ROOM.idFromName("global");
      return env.CHAT_ROOM.get(id).fetch(request);
    }
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
    }
    return new Response("Not found", { status: 404 });
  },
};

export class ChatRoomV2 extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map();
    this.socketById = new Map();
    this.waitingQueue = [];
    this.rateLimits = new Map();
    this.typingLimits = new Map();

    this.ctx.getWebSockets().forEach((ws) => {
      const attachment = ws.deserializeAttachment();
      if (attachment) {
        this.sessions.set(ws, attachment);
        this.socketById.set(attachment.id, ws);
        if (attachment.state === "waiting") this.waitingQueue.push(attachment.id);
      }
    });
  }

  // ارسال امن: اگر سوکت بسته شده باشد، کل جریان پیام نمی‌شکند
  safeSend(ws, obj) {
    try {
      ws.send(JSON.stringify(obj));
      return true;
    } catch {
      return false;
    }
  }

  // یک پنجره‌ی لغزان ساده. true یعنی مجاز است.
  allow(map, id, limit, windowMs) {
    const now = Date.now();
    const list = (map.get(id) || []).filter((t) => now - t < windowMs);
    if (list.length >= limit) {
      map.set(id, list);
      return false;
    }
    list.push(now);
    map.set(id, list);
    return true;
  }

  // پارتنر فقط وقتی معتبر است که او هم این session را پارتنر خودش بداند
  getPartner(session) {
    if (!session.partnerId) return null;
    const ws = this.socketById.get(session.partnerId);
    const sess = ws ? this.sessions.get(ws) : null;
    if (!ws || !sess || sess.partnerId !== session.id) return null;
    return { ws, sess };
  }

  broadcastOnlineCount() {
    const payload = { type: "online", count: this.sessions.size };
    for (const ws of this.sessions.keys()) this.safeSend(ws, payload);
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

    this.safeSend(server, { type: "online", count: this.sessions.size });
    this.broadcastOnlineCount();

    return new Response(null, { status: 101, webSocket: client });
  }

  tryMatch() {
    while (this.waitingQueue.length >= 2) {
      const idA = this.waitingQueue.shift();
      const idB = this.waitingQueue.shift();
      const wsA = this.socketById.get(idA);
      const wsB = this.socketById.get(idB);

      if (!wsA || !wsB) {
        if (wsA) this.waitingQueue.unshift(idA);
        if (wsB) this.waitingQueue.unshift(idB);
        continue;
      }
      const sessA = this.sessions.get(wsA);
      const sessB = this.sessions.get(wsB);

      if (!sessA || !sessB || sessA.state !== "waiting" || sessB.state !== "waiting") {
        if (sessA && sessA.state === "waiting") this.waitingQueue.unshift(idA);
        if (sessB && sessB.state === "waiting") this.waitingQueue.unshift(idB);
        continue;
      }

      sessA.state = "matched"; sessA.partnerId = idB;
      sessB.state = "matched"; sessB.partnerId = idA;
      wsA.serializeAttachment(sessA);
      wsB.serializeAttachment(sessB);
      this.safeSend(wsA, { type: "matched" });
      this.safeSend(wsB, { type: "matched" });
    }
  }

  async webSocketMessage(ws, message) {
    const session = this.sessions.get(ws);
    if (!session) return;

    try {
      const data = JSON.parse(message);
      if (!data || typeof data !== "object") return;

      // typing محدودیت جدا و سخت‌تری دارد؛ بقیه‌ی پیام‌ها ۲۰ تا در ۵ ثانیه
      if (data.type === "typing") {
        if (!this.allow(this.typingLimits, session.id, 30, 5000)) return;
      } else if (!this.allow(this.rateLimits, session.id, 20, 5000)) {
        this.safeSend(ws, { type: "rate-limited" });
        if (data.type === "message" && isShortString(data.msgId, MAX_ID)) {
          this.safeSend(ws, { type: "message-ack", msgId: data.msgId, status: "failed" });
        }
        return;
      }

      if (data.type === "find" || data.type === "next") {
        this.cleanupSession(session);
        session.state = "waiting";
        ws.serializeAttachment(session);
        this.waitingQueue.push(session.id);
        this.safeSend(ws, { type: "waiting" });
        this.tryMatch();
        return;
      }

      if (data.type === "message") {
        const msgId = isShortString(data.msgId, MAX_ID) ? data.msgId : null;
        const partner = this.getPartner(session);
        const validText = typeof data.text === "string" && data.text.length > 0 && data.text.length <= MAX_TEXT;

        let ok = false;
        if (partner && validText && msgId) {
          // دید گیرنده برعکس فرستنده است: "self" برای فرستنده = "stranger" برای گیرنده
          let replyTo = null;
          if (data.replyTo && isShortString(data.replyTo.text, MAX_REPLY_TEXT * 5)) {
            replyTo = {
              text: data.replyTo.text.slice(0, MAX_REPLY_TEXT),
              sender: data.replyTo.sender === "self" ? "stranger" : "self",
            };
          }
          ok = this.safeSend(partner.ws, { type: "message", msgId, text: data.text, timestamp: Date.now(), replyTo });
        }
        if (msgId) this.safeSend(ws, { type: "message-ack", msgId, status: ok ? "ok" : "failed" });
        return;
      }

      if (data.type === "reaction") {
        const partner = this.getPartner(session);
        if (partner && isShortString(data.msgId, MAX_ID) && isShortString(data.emoji, MAX_EMOJI)) {
          // فقط برای طرف مقابل؛ فرستنده خودش لوکال اضافه کرده است
          this.safeSend(partner.ws, { type: "reaction", msgId: data.msgId, emoji: data.emoji });
        }
        return;
      }

      if (data.type === "typing") {
        const partner = this.getPartner(session);
        if (partner) this.safeSend(partner.ws, { type: "typing", isTyping: !!data.isTyping });
        return;
      }

      if (data.type === "end") {
        this.cleanupSession(session);
        ws.serializeAttachment(session);
        this.safeSend(ws, { type: "ended" });
        return;
      }
    } catch (e) {
      console.error("WebSocket message error:", e);
    }
  }

  cleanupSession(session) {
    const partner = this.getPartner(session);
    if (partner) {
      partner.sess.partnerId = null;
      partner.sess.state = "idle";
      partner.ws.serializeAttachment(partner.sess);
      this.safeSend(partner.ws, { type: "typing", isTyping: false });
      this.safeSend(partner.ws, { type: "partner-left" });
    }
    this.waitingQueue = this.waitingQueue.filter((id) => id !== session.id);
    session.state = "idle";
    session.partnerId = null;
    const ws = this.socketById.get(session.id);
    if (ws) {
      try { ws.serializeAttachment(session); } catch {}
    }
  }

  async webSocketClose(ws) {
    const session = this.sessions.get(ws);
    if (session) {
      this.cleanupSession(session);
      this.sessions.delete(ws);
      this.socketById.delete(session.id);
      this.rateLimits.delete(session.id);
      this.typingLimits.delete(session.id);
      this.broadcastOnlineCount();
    }
  }

  async webSocketError(ws) {
    await this.webSocketClose(ws);
  }
}
