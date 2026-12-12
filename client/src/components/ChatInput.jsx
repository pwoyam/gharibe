import { useState, useRef, useEffect } from "react";
import { SendHorizontal, ArrowRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export default function ChatInput({ onSend, onTyping, onNext, disabled }) {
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
    if (value.trim().length > 0) {
      onTyping(true);
      const timer = setTimeout(() => onTyping(false), 2000);
      return () => clearTimeout(timer);
    } else {
      onTyping(false);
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
    <div className="w-full px-3 pt-2 pb-2">
      <div className="max-w-3xl mx-auto flex items-end gap-2">
        
        <div className="flex-1 flex items-end bg-white rounded-[1.25rem] border border-gray-300/60 px-3 py-1 shadow-sm">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              // اسکرول به پایین هنگام باز شدن کیبورد در WebView
              setTimeout(() => {
                window.scrollTo(0, document.body.scrollHeight);
              }, 100);
            }}
            placeholder={disabled ? t.waitingToConnect : t.typeMessage}
            disabled={disabled}
            maxLength={2000}
            className="flex-1 resize-none bg-transparent py-1.5 text-[16px] text-charcoal-900 placeholder:text-gray-400 focus:outline-none disabled:opacity-50 scrollbar-thin max-h-32"
          />
        </div>

        {value.trim() ? (
          <button onClick={handleSend} className="shrink-0 w-9 h-9 rounded-full bg-ember-500 flex items-center justify-center text-charcoal-900 shadow-sm mb-0.5 active:scale-95 transition-all">
            <SendHorizontal className="w-4 h-4 rtl:-scale-x-100 ml-0.5" />
          </button>
        ) : (
          <button onClick={onNext} disabled={disabled} className="shrink-0 h-9 rounded-full px-4 flex items-center gap-1.5 bg-ember-500 text-charcoal-900 font-bold text-sm shadow-sm mb-0.5 active:scale-95 transition-all disabled:opacity-50 disabled:bg-gray-300">
            <span>{t.next}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
