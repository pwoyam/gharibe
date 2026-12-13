import { useState, useRef, useEffect } from "react";
import { SendHorizontal, ArrowRight, X } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export default function ChatInput({ onSend, onTyping, onNext, disabled, replyingTo, onCancelReply }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);
  const isTypingRef = useRef(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [value]);

  // typing فقط هنگام تغییر وضعیت ارسال می‌شود (نه روی هر کاراکتر)
  useEffect(() => {
    if (!onTyping) return;
    if (disabled) {
      isTypingRef.current = false;
      return;
    }
    if (value.trim().length === 0) {
      if (isTypingRef.current) { isTypingRef.current = false; onTyping(false); }
      return;
    }
    if (!isTypingRef.current) { isTypingRef.current = true; onTyping(true); }
    const timer = setTimeout(() => {
      isTypingRef.current = false;
      onTyping(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [value, onTyping, disabled]);

  const handleSend = () => {
    if (!value.trim() || disabled) return;
    onSend(value, replyingTo);
    setValue("");
    // اثر بالا با خالی‌شدن value، typing=false را می‌فرستد
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="w-full bg-[#F2F2F7] dark:bg-dark-bg flex flex-col transition-colors duration-300">
      
      {/* نوار ریپلای */}
      {replyingTo && (
        <div className="flex items-center justify-between px-4 py-2 bg-ember-50 dark:bg-dark-card border-t border-ember-100 dark:border-dark-border">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-1 h-8 bg-ember-500 rounded-full" />
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold text-ember-600 dark:text-ember-400">
                {t.replyingTo} {replyingTo.sender === "self" ? t.you : t.stranger}
              </span>
              <span className="text-xs text-gray-600 dark:text-dark-text/70 truncate">{replyingTo.text}</span>
            </div>
          </div>
          <button onClick={onCancelReply} className="p-1.5 bg-gray-200 dark:bg-dark-border text-gray-500 rounded-full hover:bg-gray-300 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="w-full px-3 pt-2 pb-2">
        <div className="max-w-3xl mx-auto flex items-end gap-2">
          <div className="flex-1 flex items-end bg-white dark:bg-dark-card rounded-[1.25rem] border border-gray-300/60 dark:border-dark-border px-3 py-1 shadow-sm transition-colors duration-300">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={disabled ? t.waitingToConnect : t.typeMessage}
              disabled={disabled}
              maxLength={2000}
              className="flex-1 resize-none bg-transparent py-1.5 text-[16px] text-charcoal-900 dark:text-dark-text placeholder:text-gray-400 dark:placeholder:text-dark-text/30 focus:outline-none disabled:opacity-50 scrollbar-thin max-h-32"
            />
          </div>

          {value.trim() ? (
            <button onClick={handleSend} className="shrink-0 w-9 h-9 rounded-full bg-ember-500 flex items-center justify-center text-charcoal-900 shadow-sm mb-0.5 active:scale-95 transition-all">
              <SendHorizontal className="w-4 h-4 rtl:-scale-x-100 ml-0.5" />
            </button>
          ) : (
            <button onClick={onNext} disabled={disabled} className="shrink-0 h-9 rounded-full px-4 flex items-center gap-1.5 bg-ember-500 text-charcoal-900 font-bold text-sm shadow-sm mb-0.5 active:scale-95 transition-all disabled:opacity-50 disabled:bg-gray-300 dark:disabled:bg-dark-border">
              <span>{t.next}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
