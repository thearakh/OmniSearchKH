import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import ChatWindow from './components/ChatWindow';
import VendorPortal from './components/VendorPortal';
import AdminPortal from './components/AdminPortal';
import { Search, Heart, ShieldCheck, UserCheck, MessageCircle, Compass } from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { TelegramProvider } from './components/TelegramProvider';

const Navigation = () => {
  const location = useLocation();
  const { lang, toggleLang, t } = useLanguage();
  const isPortalView = location.pathname.startsWith('/portal') || location.pathname.startsWith('/admin');

  if (isPortalView) return null;

  return (
    <nav className="glass sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-lavender-100 backdrop-blur-3xl bg-white/70">
      <Link to="/" className="flex items-center gap-4 group">
        <div className="w-12 h-12 bg-navy-950 rounded-[20px] flex items-center justify-center text-lavender-400 shadow-2xl group-hover:scale-105 transition-all">
          <Heart size={24} fill="currentColor" strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-navy-950 tracking-tighter uppercase leading-[0.8] font-outfit">Theary</h1>
          <p className="text-[9px] text-lavender-600 font-extrabold uppercase tracking-[3px] mt-1 opacity-50 font-outfit">{t.chat.subtitle}</p>
        </div>
      </Link>
      
      <div className="flex items-center gap-5">
        <button 
          onClick={toggleLang}
          className="w-10 h-10 bg-white hover:bg-lavender-50 rounded-2xl flex items-center justify-center text-navy-950 transition-all border border-lavender-100 shadow-lg font-black text-[9px]"
        >
          {t.nav.lang}
        </button>
        
        <Link to="/" className="hidden lg:block text-navy-950/40 hover:text-navy-950 transition-colors font-black text-[10px] uppercase tracking-[2px] px-5 py-2 hover:bg-lavender-50 rounded-xl">
          {t.nav.explore}
        </Link>
        
        <Link 
          to="/portal" 
          className="btn-theary text-[10px] font-black tracking-[2.5px] px-8 py-3.5 uppercase shadow-xl shadow-lavender-600/20 flex items-center gap-2 rounded-[18px] transition-all hover:scale-105"
        >
          <UserCheck size={16} /> {t.nav.merchant}
        </Link>
        
        <Link to="/admin" className="w-10 h-10 bg-navy-950 text-lavender-400 rounded-2xl flex items-center justify-center transition-all shadow-xl shadow-navy-950/10">
          <ShieldCheck size={20} />
        </Link>
      </div>
    </nav>
  );
};

const AppContent = () => {
  const { lang, t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-x-hidden selection:bg-lavender-500 selection:text-white">
      <Navigation />

      <div className="flex-1 flex flex-col">
        <Routes>
          <Route path="/" element={<ChatWindow />} />
          <Route path="/portal/*" element={<VendorPortal />} />
          <Route path="/admin/*" element={<AdminPortal />} />
        </Routes>
      </div>
      
      <footer className="p-16 text-center border-t border-lavender-100 bg-white">
        <div className="flex flex-col items-center gap-5 opacity-40">
           <div className="w-8 h-8 bg-navy-950 rounded-xl flex items-center justify-center text-lavender-400 shadow-xl">
              <Heart size={16} fill="currentColor" strokeWidth={3} />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[4px] text-navy-950 max-w-sm leading-relaxed font-outfit">
              &copy; 2026 THEARY. THE SUPPORTIVE LOCAL HUB FOR CAMBODIA.
          </p>
        </div>
      </footer>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <LanguageProvider>
        <TelegramProvider>
          <AppContent />
        </TelegramProvider>
      </LanguageProvider>
    </Router>
  );
};

export default App;
