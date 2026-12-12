import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSocket } from "./hooks/useSocket.js";
import LandingPage from "./components/LandingPage.jsx";
import ChatInterface from "./components/ChatInterface.jsx";

export default function App() {
  const [screen, setScreen] = useState("landing");
  const { 
    status, messages, partnerLeft, partnerTyping, rateLimited, onlineCount, 
    findStranger, sendMessage, sendTyping, nextStranger, endChat 
  } = useSocket();

  const handleStart = () => {
    setScreen("chat");
    findStranger();
  };

  const handleEnd = () => {
    endChat();
    setScreen("landing");
  };

  return (
    <AnimatePresence mode="wait">
      {screen === "landing" ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
          className="min-h-[100dvh]"
        >
          <LandingPage onStart={handleStart} onlineCount={onlineCount} />
        </motion.div>
      ) : (
        <motion.div
          key="chat"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.2 } }}
          className="fixed inset-0 z-50"
        >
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
        </motion.div>
      )}
    </AnimatePresence>
  );
}
