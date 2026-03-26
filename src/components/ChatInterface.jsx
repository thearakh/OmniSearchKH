import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, User, Bot, Loader2, Compass, ShieldCheck, Leaf } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';

const ChatInterface = ({ provider, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);
    const user = auth.currentUser;

    useEffect(() => {
        if (!user || !provider) return;

        const chatId = [user.uid, provider.uid].sort().join('_');
        const q = query(
            collection(db, 'messages'),
            where('chatId', '==', chatId),
            orderBy('timestamp', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        });

        return () => unsubscribe();
    }, [user, provider]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!inputValue.trim() || !user) return;

        const chatId = [user.uid, provider.uid].sort().join('_');
        await addDoc(collection(db, 'messages'), {
            chatId,
            text: inputValue,
            senderId: user.uid,
            senderName: user.displayName || 'Customer',
            timestamp: serverTimestamp()
        });
        setInputValue("");
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-10 right-10 w-[500px] h-[700px] bg-white rounded-[60px] shadow-2xl z-[100] border border-emerald-100 flex flex-col overflow-hidden shadow-emerald-950/20"
        >
            {/* Header */}
            <div className="bg-emerald-950 p-10 flex items-center justify-between text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700"><Compass size={140} /></div>
                <div className="flex items-center gap-6 relative z-10">
                    <div className="w-16 h-16 bg-white/10 rounded-[24px] border border-white/10 flex items-center justify-center text-gold-500 shadow-2xl">
                        <User size={28} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3 font-outfit">
                            {provider.name}
                            {provider.isVerified && <ShieldCheck size={20} className="text-emerald-500 fill-emerald-500/20" />}
                        </h3>
                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[4px] opacity-60 flex items-center gap-2">
                             <Leaf size={10} /> Active Outreach Protocol
                        </p>
                    </div>
                </div>
                <button onClick={onClose} className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-center transition-all border border-white/5">
                    <X size={20} />
                </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-6 bg-cream-50/30 scroll-smooth">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-30">
                        <div className="w-16 h-16 bg-emerald-900 rounded-2xl flex items-center justify-center text-gold-500 mb-6 shadow-2xl">
                            <Compass size={28} />
                        </div>
                        <p className="text-[11px] font-black uppercase tracking-[4px] text-emerald-950">Initiate secure record-keeping log...</p>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] px-8 py-5 rounded-[32px] text-sm font-bold shadow-xl leading-relaxed
                                ${msg.senderId === user.uid 
                                    ? 'bg-emerald-950 text-white rounded-tr-none' 
                                    : 'bg-white text-emerald-950 rounded-tl-none border border-emerald-100 shadow-emerald-950/5'}`}>
                                {msg.text}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Input */}
            <div className="p-8 bg-white border-t border-emerald-50">
                <form onSubmit={handleSend} className="relative">
                    <input 
                        type="text" 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Secure inquiry message..." 
                        className="w-full bg-emerald-50/50 border-3 border-transparent focus:border-emerald-500 rounded-[32px] py-6 px-10 outline-none text-emerald-950 font-black placeholder-emerald-200 font-outfit shadow-inner"
                    />
                    <button type="submit" disabled={!inputValue.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 w-20 h-14 bg-emerald-900 text-gold-500 rounded-[28px] flex items-center justify-center shadow-xl active:scale-95 group transition-all duration-500 hover:bg-emerald-800 disabled:opacity-20 border-b-2 border-emerald-950">
                        <Send size={20} />
                    </button>
                </form>
            </div>
        </motion.div>
    );
};

export default ChatInterface;
