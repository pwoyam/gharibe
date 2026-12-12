import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShieldCheck, Zap, Lock, Globe, Heart, ChevronRight, ArrowRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export default function LandingPage({ onStart, onlineCount }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const formattedCount = lang === "fa" ? onlineCount.toLocaleString("fa-IR") : onlineCount.toLocaleString("en-US");

  return (
    <div className="h-full w-full overflow-y-auto overflow-x-hidden bg-cream-100 relative font-sans scrollbar-thin">
      <div className="absolute top-[-15%] right-[-15%] w-[500px] h-[500px] bg-ember-500/10 rounded-full blur-[120px] pointer-events-none fixed" />
      
      <header className="relative z-20 flex items-center justify-between px-4 py-4 md:px-6 md:py-5 max-w-6xl mx-auto w-full pt-safe">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-charcoal-700 flex items-center justify-center shadow-md">
            <span className="text-ember-500 font-bold text-base md:text-lg">?</span>
          </div>
          <span className="text-lg md:text-xl font-extrabold text-charcoal-700 tracking-tight">{t.brand}</span>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/70 backdrop-blur-md rounded-full border border-cream-300 shadow-sm">
            <span className="relative flex h-1.5 w-1.5 md:h-2 md:w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 md:h-2 md:w-2 bg-emerald-500" />
            </span>
            <span className="text-[10px] md:text-xs font-bold text-charcoal-700">{formattedCount} {t.online}</span>
          </div>
          <button onClick={() => setIsMenuOpen(true)} className="p-1.5 text-charcoal-500 hover:text-charcoal-700 hover:bg-white/60 rounded-full transition-all active:scale-95">
            <Menu className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
      </header>

      <main className="relative z-10 flex flex-col items-center px-4 pt-4 pb-12 w-full max-w-2xl mx-auto min-h-[calc(100%-80px)] justify-center">
        
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="relative mb-8 md:mb-12">
          <div className="flex gap-3 items-end">
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
              className="relative w-20 h-20 md:w-28 md:h-28 bg-charcoal-700 rounded-[2rem] md:rounded-[2.5rem] rounded-br-md shadow-xl shadow-charcoal-700/20 flex items-center justify-center overflow-hidden transform-gpu">
              <div className="flex gap-2 md:gap-2.5 mb-1 md:mb-2">
                <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-cream-100 rounded-full" />
                <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-cream-100 rounded-full" />
              </div>
              <svg className="absolute bottom-3 md:bottom-5 w-5 h-2.5 md:w-6 md:h-3" viewBox="0 0 24 12" fill="none">
                <path d="M 2 2 Q 12 12 22 2" stroke="#FAF5EB" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </motion.div>
            <motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.8 }}
              className="relative w-16 h-16 md:w-20 md:h-20 bg-ember-500 rounded-[1.5rem] md:rounded-[2rem] rounded-bl-md shadow-xl shadow-ember-500/30 flex items-center justify-center mb-3 md:mb-4 overflow-hidden transform-gpu">
              <div className="flex gap-1.5 md:gap-2 mb-1">
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-charcoal-700 rounded-full" />
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-charcoal-700 rounded-full" />
              </div>
              <svg className="absolute bottom-2.5 md:bottom-3 w-4 h-2 md:w-5 md:h-2.5" viewBox="0 0 24 12" fill="none">
                <path d="M 2 2 Q 12 12 22 2" stroke="#252525" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </motion.div>
          </div>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
          className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-charcoal-700 text-center tracking-tight leading-[1.3] md:leading-[1.1] mb-4 md:mb-5 px-2">
          {t.headlineBefore}{" "}
          <span className="relative inline-block text-ember-500">
            {t.headlineHighlight}
            <svg className="absolute -bottom-1 md:-bottom-2 left-0 w-full opacity-50" viewBox="0 0 100 10" preserveAspectRatio="none">
              <path d="M0 5 Q 50 12 100 5" stroke="#F97316" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
          </span>
          {t.headlineAfter && <> {t.headlineAfter}</>}
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
          className="text-sm md:text-lg text-charcoal-400 text-center max-w-sm md:max-w-md leading-relaxed font-medium px-4">
          {t.subtitle} <br className="hidden md:block" /> {t.subtitle2}
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7, type: "spring" }}
          className="w-full max-w-[320px] md:max-w-sm mt-8 md:mt-10 bg-white/60 backdrop-blur-xl border border-white/80 shadow-card rounded-[2rem] p-2 md:p-3">
          <button onClick={onStart} className="group relative w-full py-3.5 md:py-4 rounded-3xl bg-ember-500 text-charcoal-700 font-bold text-base md:text-lg overflow-hidden transition-all duration-300 hover:shadow-ember hover:-translate-y-0.5 active:translate-y-0">
            <div className="absolute inset-0 bg-gradient-to-r from-ember-500 to-ember-400 opacity-100" />
            <span className="relative flex items-center justify-center gap-2">
              {t.startChatting}
              <span className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-charcoal-700 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180">
                <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4 text-ember-400" />
              </span>
            </span>
          </button>
          <div className="flex items-center justify-center gap-1.5 mt-3 md:mt-4 mb-1 text-[10px] md:text-xs text-charcoal-400 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-500" />
            {t.anonymous}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1 }}
          className="w-full mt-10 md:mt-16 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 px-2">
          {[
            { icon: Zap, title: t.featureInstant, desc: t.featureInstantDesc, gradient: "from-ember-400 to-ember-600", glow: "shadow-ember-500/30" },
            { icon: Lock, title: t.featureAnonymous, desc: t.featureAnonymousDesc, gradient: "from-ember-400 to-ember-600", glow: "shadow-ember-500/30" },
            { icon: Globe, title: t.featureGlobal, desc: t.featureGlobalDesc, gradient: "from-ember-400 to-ember-600", glow: "shadow-ember-500/30" },
            { icon: Heart, title: t.featureSafe, desc: t.featureSafeDesc, gradient: "from-ember-400 to-ember-600", glow: "shadow-ember-500/30" },
          ].map((f, i) => (
            <div key={i} className="flex flex-col items-center p-2.5 md:p-4 bg-white rounded-xl md:rounded-2xl border border-cream-200/80 shadow-sm overflow-hidden">
              <div className={`relative w-8 h-8 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-1.5 md:mb-3 shadow-md ${f.glow}`}>
                <f.icon className="w-3.5 h-3.5 md:w-5 md:h-5 text-white" strokeWidth={2.5} />
              </div>
              <span className="relative text-[10px] md:text-xs font-bold text-charcoal-700">{f.title}</span>
              <span className="relative text-[8px] md:text-[10px] text-charcoal-400 text-center mt-0.5 leading-tight font-medium">{f.desc}</span>
            </div>
          ))}
        </motion.div>
      </main>

      <footer className="relative z-10 text-center pb-6 pt-2">
        <p className="text-[9px] md:text-[10px] text-charcoal-400 flex items-center justify-center gap-1">
          {t.madeWith} <Heart className="w-2.5 h-2.5 md:w-3 md:h-3 text-ember-500 fill-ember-500" /> {t.footerText}
        </p>
      </footer>

      {/* Hamburger Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMenuOpen(false)} className="fixed inset-0 bg-charcoal-900/30 backdrop-blur-sm z-40" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-cream-50 backdrop-blur-2xl rounded-t-[2.5rem] shadow-[0_-10px_40px_rgb(0,0,0,0.15)] p-5 md:p-6 max-w-md mx-auto w-full border-t border-cream-200 pb-safe">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-base md:text-lg font-bold text-charcoal-700">{t.menu}</h3>
                <button onClick={() => setIsMenuOpen(false)} className="p-1.5 md:p-2 bg-cream-200 text-charcoal-500 rounded-full hover:bg-cream-300 transition-colors">
                  <X className="w-4 h-4 md:w-5 md:h-5" />
                </button>
              </div>

              <div className="space-y-1.5 md:space-y-2">
                {[
                  { label: t.privacy, desc: t.privacyDesc },
                  { label: t.terms, desc: t.termsDesc },
                  { label: t.about, desc: t.aboutDesc },
                ].map((item, i) => (
                  <button key={i} className="w-full flex items-center justify-between p-3 md:p-4 bg-white/70 hover:bg-white rounded-xl md:rounded-2xl border border-cream-200 transition-colors text-start">
                    <div>
                      <div className="text-xs md:text-sm font-bold text-charcoal-700">{item.label}</div>
                      <div className="text-[10px] md:text-xs text-charcoal-400 mt-0.5">{item.desc}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-charcoal-400 rtl:rotate-180" />
                  </button>
                ))}

                <div className="w-full flex items-center justify-between p-3 md:p-4 bg-white/70 rounded-xl md:rounded-2xl border border-cream-200">
                  <div className="text-xs md:text-sm font-bold text-charcoal-700">{t.language}</div>
                  <div className="flex gap-1 bg-cream-200 rounded-full p-1">
                    <button onClick={() => setLang("en")} className={`px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold transition-all ${lang === "en" ? "bg-charcoal-700 text-cream-50 shadow-sm" : "text-charcoal-500"}`}>English</button>
                    <button onClick={() => setLang("fa")} className={`px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold transition-all ${lang === "fa" ? "bg-charcoal-700 text-cream-50 shadow-sm" : "text-charcoal-500"}`}>فارسی</button>
                  </div>
                </div>
              </div>

              <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t border-cream-200 text-center">
                <p className="text-[9px] md:text-[11px] text-charcoal-400">{t.version} 1.0.0</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
