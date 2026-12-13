export default function MessageBubble({ text, sender, timestamp, status = "ok", isGrouped = false }) {
  const isSelf = sender === "self";
  const time = new Date(timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={`animate-msg flex w-full ${isSelf ? "justify-end" : "justify-start"} ${isGrouped ? "mt-1" : "mt-4"}`}>
      <div className={`flex flex-col max-w-[75%] ${isSelf ? "items-end" : "items-start"}`}>
        <div
          className={`px-4 py-2 text-[16px] leading-snug whitespace-pre-wrap break-words ${
            isSelf
              ? (status === "failed" ? "bg-red-500 text-white" : "bg-ember-500 text-charcoal-900")
              : "bg-[#E5E5EA] dark:bg-dark-card text-charcoal-900 dark:text-dark-text border border-transparent dark:border-dark-border"
          } ${
            isGrouped 
              ? (isSelf ? "rounded-[1.25rem] rounded-br-sm" : "rounded-[1.25rem] rounded-bl-sm") 
              : (isSelf ? "rounded-[1.25rem] rounded-br-sm rounded-tr-md" : "rounded-[1.25rem] rounded-bl-sm rounded-tl-md")
          } shadow-sm transition-colors duration-300`}
        >
          {text}
        </div>
        {!isGrouped && (
          <span className="text-[10px] font-medium text-gray-400 dark:text-dark-text/40 mt-1 mx-1">{time}</span>
        )}
      </div>
    </div>
  );
}
