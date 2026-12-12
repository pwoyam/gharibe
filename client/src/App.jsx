import { useState } from "react";
import { useSocket } from "./hooks/useSocket.js";
import LandingPage from "./components/LandingPage.jsx";
import ChatInterface from "./components/ChatInterface.jsx";

export default function App() {
  const [screen, setScreen] = useState("landing");
  const { 
    status, messages, partnerLeft, partnerTyping, rateLimited, onlineCount, 
    findStranger, sendMessage, sendTyping, nextStranger, endChat 
  } = useSocket();

  return (
    <div className="h-full w-full relative">
      {screen === "landing" ? (
        <LandingPage 
          onStart={() => { setScreen("chat"); findStranger(); }} 
          onlineCount={onlineCount} 
        />
      ) : (
        <ChatInterface
          status={status}
          messages={messages}
          partnerLeft={partnerLeft}
          partnerTyping={partnerTyping}
          rateLimited={rateLimited}
          onSend={sendMessage}
          onTyping={sendTyping}
          onNext={nextStranger}
          onEnd={() => { endChat(); setScreen("landing"); }}
        />
      )}
    </div>
  );
}
