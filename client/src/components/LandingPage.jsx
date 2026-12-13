import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShieldCheck, Zap, Lock, Globe, Heart, ChevronRight, ArrowRight, Moon, Sun } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { useTheme } from "../hooks/useTheme";

export default function LandingPage({ onStart, onlineCount }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  const formattedCount = lang === "fa" ? onlineCount.toLocaleString("fa-IR") : onlineCount.toLocaleString("en-US");

  return (
    <div className="min-h-screen bg-cream-100 dark:bg-dark-bg relative overflow-hidden flex flex-col font-sans transition-colors duration-300">
      
      <div className="absolute top-[-15%] right-[-15%] w-[500px] h-[500px] bg-ember-500/10 dark:bg-ember-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-ember-300/15 dark:bg-ember-500/5 rounded-full blur-[100px] pointer-events-none" />

      <header className="relative z-20 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-charcoal-700 dark:bg-ember-500 flex items-center justify-center shadow-md">
            <span className="text-ember-500 dark:text-charcoal-900 font-bold text-lg">?</span>
          </div>
          <span className="text-xl font-extrabold text-charcoal-700 dark:text-dark-text tracking-tight">{t.brand}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-white/70 dark:bg-dark-card/70 backdrop-blur-md rounded-full border border-cream-300 dark:border-dark-border shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-xs font-bold text-charcoal-700 dark:text-dark-text">{formattedCount} {t.online}</span>
          </div>
          <button onClick={() => setIsMenuOpen(true)} className="p-2 text-charcoal-500 dark:text-dark-text/70 hover:text-charcoal-700 dark:hover:text-dark-text hover:bg-white/60 dark:hover:bg-dark-card/60 rounded-full transition-all active:scale-95">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 pb-12 w-full max-w-2xl mx-auto">
        {/* Illustration */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} 
          className="relative mb-12"
        >
          <div className="flex gap-3 items-end">
            {/* حباب ذغالی */}
            <motion.div 
              animate={{ y: [0, -6, 0] }} 
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
              style={{ 
                backgroundColor: '#252525', 
                boxShadow: '0 20px 25px -5px rgba(37,37,37,0.2)' 
              }}
              className="relative w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] rounded-br-md flex items-center justify-center"
            >
              <div className="flex gap-2.5 mb-2">
                <div style={{ backgroundColor: '#FAF5EB' }} className="w-2.5 h-2.5 rounded-full" />
                <div style={{ backgroundColor: '#FAF5EB' }} className="w-2.5 h-2.5 rounded-full" />
              </div>
              <svg className="absolute bottom-4 md:bottom-6 w-6 h-3" viewBox="0 0 24 12" fill="none">
                <path d="M 2 2 Q 12 12 22 2" stroke="#FAF5EB" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </motion.div>
            
            {/* حباب نارنجی */}
            <motion.div 
              animate={{ y: [0, 6, 0] }} 
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.8 }}
              style={{ 
                backgroundColor: '#F97316', 
                boxShadow: '0 20px 25px -5px rgba(249,115,22,0.3)' 
              }}
              className="relative w-20 h-20 md:w-24 md:h-24 rounded-[2rem] rounded-bl-md flex items-center justify-center mb-4"
            >
              <div className="flex gap-2 mb-1">
                <div style={{ backgroundColor: '#252525' }} className="w-2 h-2 rounded-full" />
                <div style={{ backgroundColor: '#252525' }} className="w-2 h-2 rounded-full" />
              </div>
              <svg className="absolute bottom-3 md:bottom-4 w-5 h-2.5" viewBox="0 0 24 12" fill="none">
                <path d="M 2 2 Q 12 12 22 2" stroke="#252525" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </motion.div>
          </div>
        </motion.div>

        

        <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
          className="text-4xl md:text-6xl font-extrabold text-charcoal-700 dark:text-dark-text text-center tracking-tight leading-[1.25] md:leading-[1.1] mb-5">
          {t.headlineBefore}{" "}
          <span className="relative inline-block text-ember-500">
            {t.headlineHighlight}
            <svg className="absolute -bottom-2 left-0 w-full opacity-50" viewBox="0 0 100 10" preserveAspectRatio="none">
              <path d="M0 5 Q 50 12 100 5" stroke="#F97316" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
          </span>
          {t.headlineAfter && <> {t.headlineAfter}</>}
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
          className="text-base md:text-lg text-charcoal-400 dark:text-dark-text/60 text-center max-w-md leading-relaxed font-medium">
          {t.subtitle} <br className="hidden md:block" /> {t.subtitle2}
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7, type: "spring" }}
          className="w-full max-w-sm mt-10 bg-white/60 dark:bg-dark-card/60 backdrop-blur-xl border border-white/80 dark:border-dark-border shadow-card dark:shadow-black/50 rounded-[2rem] p-3">
          <button onClick={onStart} className="group relative w-full py-4 rounded-3xl bg-ember-500 text-charcoal-700 font-bold text-lg overflow-hidden transition-all duration-300 hover:shadow-ember hover:-translate-y-0.5 active:translate-y-0">
            <div className="absolute inset-0 bg-gradient-to-r from-ember-500 to-ember-400 opacity-100" />
            <span className="relative flex items-center justify-center gap-2.5">
              {t.startChatting}
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-charcoal-700 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180">
                <ArrowRight className="w-4 h-4 text-ember-400" />
              </span>
            </span>
          </button>
          <div className="flex items-center justify-center gap-2 mt-4 mb-2 text-xs text-charcoal-400 dark:text-dark-text/60 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            {t.anonymous}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1 }}
          className="w-full mt-16 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Zap, title: t.featureInstant, desc: t.featureInstantDesc },
            { icon: Lock, title: t.featureAnonymous, desc: t.featureAnonymousDesc },
            { icon: Globe, title: t.featureGlobal, desc: t.featureGlobalDesc },
            { icon: Heart, title: t.featureSafe, desc: t.featureSafeDesc },
          ].map((f, i) => (
            <div key={i} className="flex flex-col items-center p-4 bg-white dark:bg-dark-card rounded-2xl border border-cream-200 dark:border-dark-border shadow-sm overflow-hidden">
              <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-ember-400 to-ember-600 flex items-center justify-center mb-3 shadow-lg shadow-ember-500/30">
                <f.icon className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <span className="relative text-xs font-bold text-charcoal-700 dark:text-dark-text">{f.title}</span>
              <span className="relative text-[10px] text-charcoal-400 dark:text-dark-text/50 text-center mt-0.5 leading-tight font-medium">{f.desc}</span>
            </div>
          ))}
        </motion.div>
      </main>

      <footer className="relative z-10 text-center pb-8 pt-4">
        <p className="text-[10px] text-charcoal-400 dark:text-dark-text/50 flex items-center justify-center gap-1">
          {t.madeWith} <Heart className="w-3 h-3 text-ember-500 fill-ember-500" /> {t.footerText}
        </p>
      </footer>

      {/* منوی همبرگری با سوییچ دارک مود */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMenuOpen(false)} className="fixed inset-0 bg-charcoal-900/30 dark:bg-black/60 backdrop-blur-sm z-40" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-cream-50 dark:bg-dark-card backdrop-blur-2xl rounded-t-[2.5rem] shadow-[0_-10px_40px_rgb(0,0,0,0.15)] p-6 max-w-md mx-auto w-full border-t border-cream-200 dark:border-dark-border pb-safe">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-charcoal-700 dark:text-dark-text">{t.menu}</h3>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 bg-cream-200 dark:bg-dark-bg text-charcoal-500 dark:text-dark-text/70 rounded-full hover:bg-cream-300 dark:hover:bg-dark-border transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {[
                  { label: t.privacy, desc: t.privacyDesc },
                  { label: t.terms, desc: t.termsDesc },
                  { label: t.about, desc: t.aboutDesc },
                ].map((item, i) => (
                  <button key={i} className="w-full flex items-center justify-between p-4 bg-white/70 dark:bg-dark-bg/50 hover:bg-white dark:hover:bg-dark-bg rounded-2xl border border-cream-200 dark:border-dark-border transition-colors text-start">
                    <div>
                      <div className="text-sm font-bold text-charcoal-700 dark:text-dark-text">{item.label}</div>
                      <div className="text-xs text-charcoal-400 dark:text-dark-text/50 mt-0.5">{item.desc}</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-charcoal-400 dark:text-dark-text/40 rtl:rotate-180" />
                  </button>
                ))}

                <div className="w-full flex items-center justify-between p-4 bg-white/70 dark:bg-dark-bg/50 rounded-2xl border border-cream-200 dark:border-dark-border">
                  <div className="text-sm font-bold text-charcoal-700 dark:text-dark-text">Theme</div>
                  <button onClick={toggleTheme} className="flex items-center gap-2 px-3 py-1.5 bg-cream-200 dark:bg-dark-border rounded-full transition-colors">
                    {isDark ? <Sun className="w-4 h-4 text-ember-500" /> : <Moon className="w-4 h-4 text-charcoal-500" />}
                    <span className="text-xs font-bold text-charcoal-700 dark:text-dark-text">{isDark ? "Light" : "Dark"}</span>
                  </button>
                </div>

                <div className="w-full flex items-center justify-between p-4 bg-white/70 dark:bg-dark-bg/50 rounded-2xl border border-cream-200 dark:border-dark-border">
                  <div className="text-sm font-bold text-charcoal-700 dark:text-dark-text">{t.language}</div>
                  <div className="flex gap-1 bg-cream-200 dark:bg-dark-border rounded-full p-1">
                    <button onClick={() => setLang("en")} className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${lang === "en" ? "bg-charcoal-700 dark:bg-ember-500 text-cream-50 dark:text-charcoal-900 shadow-sm" : "text-charcoal-500 dark:text-dark-text/70"}`}>English</button>
                    <button onClick={() => setLang("fa")} className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${lang === "fa" ? "bg-charcoal-700 dark:bg-ember-500 text-cream-50 dark:text-charcoal-900 shadow-sm" : "text-charcoal-500 dark:text-dark-text/70"}`}>فارسی</button>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-cream-200 dark:border-dark-border text-center">
                <p className="text-[11px] text-charcoal-400 dark:text-dark-text/40">{t.version} 1.0.0</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
