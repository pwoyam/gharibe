import { useState, useRef, useEffect } from "react";
import { SendHorizontal, PhoneOff, ArrowRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export default function ChatInput({ onSend, onTyping, onNext, onEnd, disabled }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [value]);

  useEffect(() => {
    if (!onTyping || disabled) return;
    const isTyping = value.trim().length > 0;
    onTyping(isTyping);
    if (isTyping) {
      const timer = setTimeout(() => onTyping(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [value, onTyping, disabled]);

  const handleSend = () => {
    if (!value.trim() || disabled) return;
    onSend(value);
    setValue("");
    onTyping?.(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="w-full bg-[#F2F2F7]/90 backdrop-blur-xl border-t border-gray-200/50 px-3 py-2 pb-safe">
      <div className="max-w-3xl mx-auto flex items-end gap-2">
        
        {/* دکمه بستن چت (سمت چپ) */}
        <button 
          onClick={onEnd}
          className="shrink-0 w-9 h-9 rounded-full bg-red-100 text-red-500 flex items-center justify-center mb-0.5 hover:bg-red-200 transition-colors active:scale-95"
          title={t.end}
        >
          <PhoneOff className="w-4 h-4" />
        </button>

        {/* فیلد ورودی متن */}
        <div className="flex-1 flex items-end bg-white rounded-[1.25rem] border border-gray-300/60 px-3 py-1.5 shadow-sm">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? t.waitingToConnect : t.typeMessage}
            disabled={disabled}
            className="flex-1 resize-none bg-transparent py-1 text-[16px] text-charcoal-900 placeholder:text-gray-400 focus:outline-none disabled:opacity-50 scrollbar-thin max-h-32"
          />
        </div>

        {/* دکمه ارسال / نفر بعدی (سمت راست) */}
        {value.trim() ? (
          <button
            onClick={handleSend}
            className="shrink-0 w-9 h-9 rounded-full bg-ember-500 flex items-center justify-center text-charcoal-900 shadow-sm mb-0.5 active:scale-95 transition-all"
          >
            <SendHorizontal className="w-4 h-4 rtl:-scale-x-100 ml-0.5" />
          </button>
        ) : (
          <button
            onClick={onNext}
            disabled={disabled}
            className="shrink-0 h-9 rounded-full px-4 flex items-center gap-1.5 bg-ember-500 text-charcoal-900 font-bold text-sm shadow-sm mb-0.5 active:scale-95 transition-all disabled:opacity-50 disabled:bg-gray-300"
          >
            <span>{t.next}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
