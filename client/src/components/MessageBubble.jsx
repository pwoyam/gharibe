export default function MessageBubble({ text, sender, timestamp, status = "ok", isGrouped = false }) {
  const isSelf = sender === "self";
  const time = new Date(timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={`animate-msg flex w-full ${isSelf ? "justify-end" : "justify-start"} ${isGrouped ? "mt-1.5" : "mt-5"}`}>
      <div className={`flex flex-col max-w-[80%] md:max-w-[70%] ${isSelf ? "items-end" : "items-start"}`}>
        
        {/* حباب پیام متقارن */}
        <div
          className={`px-5 py-3 text-[15px] md:text-[16px] leading-relaxed whitespace-pre-wrap break-words rounded-[1.5rem] shadow-sm transition-all duration-300 ${
            isSelf
              ? (status === "failed" ? "bg-red-500 text-white" : "bg-ember-500 text-charcoal-900 shadow-ember-500/20")
              : "bg-white dark:bg-dark-card text-charcoal-900 dark:text-dark-text border border-gray-100 dark:border-dark-border"
          }`}
        >
          {text}
        </div>

        {/* زمان ارسال */}
        <span className="text-[10px] font-medium text-gray-400 dark:text-dark-text/40 mt-1.5 mx-2">
          {time}
        </span>
      </div>
    </div>
  );
}
