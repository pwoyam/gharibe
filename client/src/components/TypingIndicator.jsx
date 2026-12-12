export default function TypingIndicator() {
  return (
    <div className="animate-msg flex items-end gap-2 justify-start w-full mt-4">
      <div className="px-4 py-3 bg-[#E5E5EA] rounded-[1.25rem] rounded-bl-sm shadow-sm">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.9s" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
