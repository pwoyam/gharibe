import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSocket } from "./hooks/useSocket.js";
import LandingPage from "./components/LandingPage.jsx";
import ChatInterface from "./components/ChatInterface.jsx";

export default function App() {
  const [screen, setScreen] = useState("landing");
  
  // 👈 partnerLeft حذف شد چون در useSocket برگردانده نمی‌شود
  const { 
    status, messages, partnerTyping, rateLimited, onlineCount, 
    findStranger, sendMessage, sendTyping, nextStranger, endChat 
  } = useSocket();

  return (
    <div className="h-full w-full relative overflow-hidden">
      <AnimatePresence mode="wait">
        {screen === "landing" ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.2 } }}
            className="h-full w-full overflow-y-auto"
          >
            <LandingPage 
              onStart={() => { setScreen("chat"); findStranger(); }} 
              onlineCount={onlineCount} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.2 } }}
            className="h-full w-full"
          >
            <ChatInterface
              status={status}
              messages={messages}
              partnerTyping={partnerTyping}
              rateLimited={rateLimited}
              onSend={sendMessage}
              onTyping={sendTyping}
              onNext={nextStranger}
              onEnd={() => { endChat(); setScreen("landing"); }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
