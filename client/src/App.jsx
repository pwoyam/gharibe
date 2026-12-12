import { useState } from "react";
import { useSocket } from "./hooks/useSocket.js";
import LandingPage from "./components/LandingPage.jsx";
import ChatInterface from "./components/ChatInterface.jsx";

export default function App() {
  const [screen, setScreen] = useState("landing"); // 'landing' | 'chat'
  
  const { 
    status, messages, partnerLeft, partnerTyping, rateLimited, onlineCount, 
    findStranger, sendMessage, sendTyping, nextStranger, endChat 
  } = useSocket();

  const handleStart = () => {
    setScreen("chat");
    findStranger(); // شروع جستجو
  };

  const handleEnd = () => {
    endChat();
    setScreen("landing"); // بازگشت به صفحه اصلی
  };

  if (screen === "landing") {
    return <LandingPage onStart={handleStart} onlineCount={onlineCount} />;
  }

  return (
    <ChatInterface
      status={status}
      messages={messages}
      partnerLeft={partnerLeft}
      partnerTyping={partnerTyping}
      rateLimited={rateLimited}
      onSend={sendMessage}
      onTyping={sendTyping}
      onNext={nextStranger}
      onEnd={handleEnd}
    />
  );
}
