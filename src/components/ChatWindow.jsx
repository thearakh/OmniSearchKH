import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MapPin, Briefcase, ShoppingCart, User, Bot, Loader2, Sparkles, Command, Info, Leaf, Compass, Heart, MessageCircle } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import ProviderCard from './ProviderCard';
import JobCard from './JobCard';
import { useTelegram } from './TelegramProvider';
import ChatInterface from './ChatInterface';
import { useLanguage } from '../context/LanguageContext';

// Initialize Gemini with Production API Key
import { GoogleGenerativeAI } from "@google/generative-ai";

const ChatWindow = () => {
    const { user: tgUser } = useTelegram();
    const { t, lang } = useLanguage();
    const [messages, setMessages] = useState([
        { 
            id: 1, 
            text: t.chat.greeting, 
            sender: 'bot' 
        }
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [activeChatProvider, setActiveChatProvider] = useState(null);
    const scrollRef = useRef(null);

    const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    useEffect(() => {
        setMessages(prev => {
            const next = [...prev];
            if (next.length > 0 && next[0].id === 1) {
                next[0].text = t.chat.greeting;
            }
            return next;
        });
    }, [t.chat.greeting]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userMessage = { id: Date.now(), text: inputValue, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInputValue("");
        setIsLoading(true);

        try {
            const prompt = `System: You are Theary, a supportive, empathetic, and proactive "Digital Neighbor" for Cambodia.
            Core Goal: Solve problems using Empathy Protocol.
            Empathy Protocol Rule: BEFORE providing facts/results, start with a supportive acknowledgment like "I'm so sorry to hear that," or "That sounds stressful, let me find help."
            Profile Auditor Rule: If the user is a merchant/partner, check for missing info (Business Hours, Photos, Telegram Handle, ABA info). Ask for ONE missing piece of info after fulfilling their request.
            User Language Context: ${lang === 'en' ? 'English' : 'Khmer'}.
            User Input: "${inputValue}".
            Output valid JSON: {
                "intent": "service_request" | "job_search" | "product_order" | "onboarding" | "general",
                "entities": {"type": "en_type", "district": "Phnom Penh District", "missing_field": "field_name"},
                "response": "Supportive acknowledgement + result/help + (optional) ask for missing field (in ${lang === 'en' ? 'English' : 'Khmer'})"
            }`;
            
            const result = await model.generateContent(prompt);
            const responseText = (await result.response).text();
            const jsonMatch = responseText.match(/\{.*\}/s);
            const intentData = jsonMatch ? JSON.parse(jsonMatch[0]) : { intent: 'general', response: responseText };

            let searchData = null;
            if (intentData.intent === 'service_request' && intentData.entities?.type) {
                const providersRef = collection(db, 'providers');
                let q = query(providersRef, where("serviceType", "==", intentData.entities.type.toLowerCase()));
                const snapshot = await getDocs(q);
                searchData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            }

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: intentData.response,
                sender: 'bot',
                intent: intentData.intent,
                data: searchData
            }]);
            
            if (window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred) {
                window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
            }

        } catch (error) {
            setMessages(prev => [...prev, { id: Date.now(), text: t.chat.network_error, sender: 'bot' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col relative overflow-hidden bg-white font-inter">
            <AnimatePresence>
                {activeChatProvider && (
                    <ChatInterface provider={activeChatProvider} onClose={() => setActiveChatProvider(null)} />
                )}
            </AnimatePresence>

            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-lavender-200/40 rounded-full blur-[120px] animate-pulse-subtle" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-navy-900/5 rounded-full blur-[100px]" />
            </div>

            <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col p-6 md:p-12 z-10 overflow-hidden">
                <div className="mb-14 text-center space-y-4">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-lavender-600 w-24 h-24 rounded-[36px] flex items-center justify-center text-white mx-auto shadow-2xl shadow-lavender-600/30 mb-8 border-4 border-white animate-float"
                    >
                        <Heart size={40} fill="currentColor" />
                    </motion.div>
                    <h2 className="text-6xl font-black text-navy-950 tracking-tighter uppercase leading-[0.8] font-outfit">{t.chat.title}</h2>
                    <p className="text-[12px] font-black text-lavender-400 uppercase tracking-[4px]">{t.chat.subtitle}</p>
                </div>

                <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-8 mb-10 pr-4 scroll-smooth">
                    <AnimatePresence>
                        {messages.map((msg) => (
                            <motion.div 
                                key={msg.id}
                                initial={{ opacity: 0, y: 15, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex max-w-[85%] gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                    <div className={`w-10 h-10 rounded-2xl ${msg.sender === 'user' ? 'bg-navy-950 text-lavender-400' : 'bg-lavender-100 text-lavender-600'} shadow-md flex-shrink-0 flex items-center justify-center border border-white`}>
                                        {msg.sender === 'user' ? <User size={20} /> : <Bot size={20} />}
                                    </div>
                                    <div className="flex flex-col gap-4">
                                        <div className={`px-7 py-4 rounded-[32px] text-sm font-bold leading-relaxed shadow-lg ${msg.sender === 'user' ? 'bg-lavender-600 text-white' : 'white glass text-navy-950'}`}>
                                            {msg.text}
                                        </div>
                                        {msg.intent === 'service_request' && msg.data && (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-2">
                                                {msg.data.slice(0, 4).map(provider => (
                                                    <ProviderCard 
                                                        key={provider.id} 
                                                        provider={provider} 
                                                        onContact={(p) => setActiveChatProvider(p)}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                <div className="bg-white/95 backdrop-blur-2xl rounded-[40px] border border-lavender-100 p-3 shadow-2xl relative">
                    <form onSubmit={handleSendMessage} className="relative flex items-center">
                        <input 
                            type="text" 
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={t.chat.placeholder} 
                            className="w-full bg-lavender-50/50 border-2 border-transparent focus:border-lavender-300 rounded-[30px] py-5 px-8 outline-none text-navy-950 font-bold placeholder-lavender-300"
                        />
                        <button type="submit" disabled={isLoading || !inputValue.trim()} className="ml-3 w-16 h-16 bg-navy-950 text-lavender-400 rounded-2xl flex items-center justify-center shadow-xl active:scale-95 transition-all">
                            {isLoading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ChatWindow;
