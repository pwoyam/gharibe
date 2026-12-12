import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSocket } from "./hooks/useSocket.js";
import LandingPage from "./components/LandingPage.jsx";
import ChatInterface from "./components/ChatInterface.jsx";

export default function App() {
  const [screen, setScreen] = useState("landing");
  
  const { 
    status, messages, partnerTyping, rateLimited, onlineCount, 
    findStranger, sendMessage, sendTyping, nextStranger, endChat 
  } = useSocket();

  // 🪄 معجزه‌ی VisualViewport برای WebView ها و آیفون
  useEffect(() => {
    const handleResize = () => {
      if (window.visualViewport) {
        document.documentElement.style.setProperty('--app-height', `${window.visualViewport.height}px`);
        window.scrollTo(0, 0); // جلوگیری از پرش صفحه
      } else {
        document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
      }
    };
    
    handleResize();
    window.visualViewport?.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('scroll', handleResize);
    
    return () => {
      window.visualViewport?.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('scroll', handleResize);
    };
  }, []);

  return (
    <div className="w-full relative overflow-hidden" style={{ height: 'var(--app-height)' }}>
      <AnimatePresence mode="wait">
        {screen === "landing" ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.2 } }}
            className="h-full w-full overflow-y-auto overflow-x-hidden"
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
            className="h-full w-full flex flex-col"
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
