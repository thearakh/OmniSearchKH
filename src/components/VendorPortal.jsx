import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    UserPlus, 
    ShieldCheck, 
    CreditCard, 
    Clock, 
    CheckCircle2, 
    AlertCircle, 
    ShoppingCart, 
    Package, 
    ShoppingBag, 
    Settings,
    Store,
    Truck,
    Wrench,
    Plus,
    LayoutDashboard,
    TrendingUp,
    LayoutTemplate,
    MapPin,
    ArrowLeft,
    Heart,
    Leaf,
    Mic,
    MicOff,
    Loader2,
    Sparkles
} from 'lucide-react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import PortalSidebar from './PortalSidebar';
import BusinessCatalog from './BusinessCatalog';
import KitchenModule from './KitchenModule';
import { useLanguage } from '../context/LanguageContext';
import { GoogleGenerativeAI } from "@google/generative-ai";

const VendorPortal = () => {
    const { t, lang } = useLanguage();
    const [user, setUser] = useState(null);
    const [isLogin, setIsLogin] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [businessName, setBusinessName] = useState("");
    const [vendorType, setVendorType] = useState("service_provider");
    const [category, setCategory] = useState("plumber");
    const [district, setDistrict] = useState("Chamkar Mon");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [vendorData, setVendorData] = useState(null);
    const [view, setView] = useState("dashboard"); // dashboard | catalog

    // Voice State
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [aiAnalyzing, setAiAnalyzing] = useState(false);

    const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const districts = [
        "Chamkar Mon", "Daun Penh", "Prampir Meakkakra", "Tuol Kork", "Dangkao", 
        "Mean Chey", "Russey Keo", "Sen Sok", "Pou Senchey", "Chroy Changvar", 
        "Prek Pnov", "Chbar Ampov", "Boeng Keng Kang", "Kamboul"
    ];

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                const docRef = doc(db, 'providers', currentUser.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setVendorData(docSnap.data());
                }
            }
        });
        return () => unsubscribe();
    }, []);

    const startListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Voice recognition not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = lang === 'en' ? 'en-US' : 'km-KH';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = async (event) => {
            const text = event.results[0][0].transcript;
            setTranscript(text);
            analyzeVoice(text);
        };

        recognition.start();
    };

    const analyzeVoice = async (text) => {
        setAiAnalyzing(true);
        try {
            const prompt = `System: You are Theary. Parse this vendor's registration description.
            Input: "${text}"
            Extract info into valid JSON: {
                "name": "Business Name",
                "category": "plumber" | "mechanic" | "delivery" | "retailer" | "food_beverage" | "other",
                "district": "Phnom Penh District",
                "phone": "Phone Number"
            }`;
            
            const result = await model.generateContent(prompt);
            const responseText = (await result.response).text();
            const jsonMatch = responseText.match(/\{.*\}/s);
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                if (data.name) setBusinessName(data.name);
                if (data.category) setCategory(data.category);
                if (data.district) setDistrict(data.district);
                if (data.phone) setPhone(data.phone);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setAiAnalyzing(false);
        }
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const uid = userCredential.user.uid;
                const expiryDate = new Date();
                expiryDate.setDate(expiryDate.getDate() + 365);

                const newVendor = {
                    name: businessName,
                    vendorType,
                    serviceType: category,
                    district,
                    phone,
                    address_text: address,
                    join_date: serverTimestamp(),
                    expiry_date: expiryDate.toISOString(),
                    tier: 'Partner',
                    uid: uid,
                    isVerified: false
                };

                await setDoc(doc(db, 'providers', uid), newVendor);
                setVendorData(newVendor);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (user && vendorData) {
        const daysLeft = Math.ceil((new Date(vendorData.expiry_date) - new Date()) / (1000 * 60 * 60 * 24));

        return (
            <div className="flex min-h-screen bg-lavender-50/30 overflow-hidden font-inter">
                <PortalSidebar type="vendor" />

                <main className="flex-1 overflow-y-auto p-12 pr-16 animate-in slide-in-from-right-8">
                    <div className="flex items-center justify-between mb-16 relative z-10">
                        <div>
                            {view !== 'dashboard' && (
                                <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-lavender-400 font-black uppercase text-[10px] tracking-widest mb-4 hover:text-navy-950 transition-colors">
                                    <ArrowLeft size={14} /> {t.common.back}
                                </button>
                            )}
                            <motion.h1 
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-5xl font-black text-navy-950 tracking-tighter uppercase leading-[0.8] mb-4 flex items-center gap-6 font-outfit"
                            >
                                {vendorData.name}
                                {vendorData.isVerified && (
                                    <div className="bg-white p-2 rounded-2xl border border-lavender-100 shadow-xl shadow-lavender-950/5">
                                        <ShieldCheck className="text-lavender-600 fill-lavender-600/10" size={32} strokeWidth={3} />
                                    </div>
                                )}
                            </motion.h1>
                            <div className="flex items-center gap-4 text-lavender-600 font-extrabold uppercase tracking-[3px] text-[10px] mt-2">
                                <span className="flex items-center gap-1.5"><MapPin size={12} className="text-lavender-400" /> {vendorData.district} Area</span>
                            </div>
                        </div>
                        
                        <div className="flex">
                            <button onClick={() => signOut(auth)} className="px-8 py-4 bg-white border border-lavender-100 text-lavender-300 hover:text-red-500 hover:border-red-100 rounded-[24px] flex items-center gap-3 transition-all duration-500 shadow-lg shadow-lavender-950/5 font-black text-[10px] uppercase">
                                <Plus size={20} className="rotate-45" /> {lang === 'en' ? 'Sign Out' : 'ចាកចេញ'}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {view === 'dashboard' ? (
                            <motion.div 
                                key="dashboard"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="grid grid-cols-12 gap-10"
                            >
                                <div className="col-span-8 space-y-10">
                                    <motion.div 
                                        whileHover={{ scale: 1.01 }}
                                        className="relative overflow-hidden bg-gradient-to-br from-navy-950 to-navy-900 p-12 rounded-[50px] text-white shadow-2xl shadow-navy-950/30 border border-white/5 group"
                                    >
                                        <div className="absolute top-0 right-0 p-12 opacity-5 text-lavender-400 pointer-events-none group-hover:scale-110 group-hover:rotate-12 transition-all duration-1000">
                                            <Heart size={300} strokeWidth={1} fill="currentColor" />
                                        </div>
                                        
                                        <div className="relative z-10 max-w-lg">
                                            <div className="bg-white/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 w-fit mb-8">
                                                <p className="text-[10px] font-black uppercase tracking-[2px] text-lavender-400">Partner Node Identity</p>
                                            </div>
                                            <h2 className="text-4xl font-black uppercase tracking-tight mb-6 leading-tight font-outfit">
                                                {lang === 'en' ? 'Welcome back,' : 'សូមស្វាគមន៍មកវិញ,'} <span className="text-lavender-400">{lang === 'en' ? 'Partner' : 'ដៃគូ'}</span>.
                                            </h2>
                                            <p className="text-white/50 font-bold mb-10 leading-relaxed uppercase tracking-tighter text-sm italic">"Serving neighbors, one heart at a time."</p>
                                        </div>
                                    </motion.div>

                                    <div className="grid grid-cols-2 gap-10">
                                        <motion.div 
                                            whileHover={{ y: -8 }} 
                                            onClick={() => setView('catalog')}
                                            className="bg-white p-10 rounded-[40px] border border-lavender-100 shadow-xl shadow-lavender-950/5 group text-navy-950 cursor-pointer overflow-hidden relative"
                                        >
                                            <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-125 transition-transform duration-700 text-lavender-900"><Heart size={120} /></div>
                                            <div className="w-14 h-14 bg-lavender-600 rounded-[20px] shadow-2xl shadow-lavender-950/20 flex items-center justify-center text-white mb-8 group-hover:rotate-12 transition-transform duration-500">
                                                <Package size={24} />
                                            </div>
                                            <h3 className="text-xl font-black uppercase tracking-tighter mb-2 font-outfit">{t.vendor.actions.add}</h3>
                                            <p className="text-navy-900/40 font-bold text-xs uppercase tracking-tighter leading-relaxed">Manage your catalog for neighbor visibility.</p>
                                        </motion.div>
                                        
                                        <motion.div whileHover={{ y: -8 }} className="bg-navy-950 p-10 rounded-[40px] border border-navy-900 shadow-2xl shadow-navy-950/20 group text-white overflow-hidden relative">
                                            <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-125 transition-transform duration-700 text-lavender-400"><MessageCircle size={120} /></div>
                                            <div className="w-14 h-14 bg-white/10 rounded-[20px] shadow-2xl flex items-center justify-center text-lavender-400 mb-8 border border-white/10">
                                                <LayoutTemplate size={24} />
                                            </div>
                                            <h3 className="text-xl font-black uppercase tracking-tighter mb-2 font-outfit">{t.vendor.actions.messages}</h3>
                                            <p className="text-white/30 font-bold text-xs uppercase tracking-tighter leading-relaxed">Connect with neighbors seeking your support.</p>
                                        </motion.div>
                                    </div>
                                </div>

                                <div className="col-span-4 space-y-10">
                                    <div className="bg-white p-10 rounded-[50px] border border-lavender-100 shadow-2xl shadow-navy-950/5 overflow-hidden relative group text-navy-950">
                                        <h3 className="text-[10px] font-black text-lavender-400 uppercase tracking-[4px] mb-6 font-outfit">Portal Strength</h3>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-navy-900/40">
                                                <span>Profile Integrity</span>
                                                <span className="text-lavender-600">65%</span>
                                            </div>
                                            <div className="h-3 bg-lavender-50 rounded-full overflow-hidden border border-lavender-100 shadow-inner">
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    animate={{ width: "65%" }}
                                                    className="h-full bg-lavender-600 shadow-xl"
                                                />
                                            </div>
                                            <p className="text-[9px] font-black text-lavender-300 uppercase tracking-[2px] leading-relaxed mt-4">Add Telegram Handle & Hours to reach 100%.</p>
                                        </div>
                                    </div>

                                     <div className="bg-white p-10 rounded-[50px] border border-lavender-100 shadow-2xl shadow-navy-950/5 overflow-hidden relative group text-navy-950">
                                        <div className="absolute top-0 right-0 p-8 opacity-5 text-lavender-900 group-hover:rotate-12 transition-transform duration-1000"><CreditCard size={120} /></div>
                                        <h3 className="text-[10px] font-black text-lavender-400 uppercase tracking-[4px] mb-6 font-outfit">Subscription</h3>
                                        <div className="space-y-8 relative z-10">
                                            <div className="flex items-end justify-between">
                                                <div>
                                                    <p className="text-5xl font-black tracking-tighter mb-1 font-outfit text-navy-950">{daysLeft}</p>
                                                    <p className="text-[11px] font-black text-lavender-300 uppercase tracking-widest leading-none">Days Free Access</p>
                                                </div>
                                                <div className="bg-lavender-50 rounded-2xl p-3 text-lavender-600">
                                                    <Clock size={24} />
                                                </div>
                                            </div>
                                            <button className="w-full bg-lavender-600 text-white py-5 rounded-[22px] font-black text-xs uppercase tracking-[2px] shadow-xl hover:bg-lavender-700 transition-all">Support Plan Active</button>
                                        </div>
                                    </div>

                                    <div 
                                        onClick={() => vendorData.serviceType === 'food_beverage' ? setView('kitchen') : null}
                                        className={`bg-white p-10 rounded-[50px] border border-lavender-100 overflow-hidden relative group shadow-xl ${vendorData.serviceType === 'food_beverage' ? 'cursor-pointer hover:shadow-2xl hover:border-lavender-300 transition-all' : ''}`}
                                    >
                                         <h3 className="text-[10px] font-black text-lavender-600 uppercase tracking-[4px] mb-6 font-outfit">
                                            {vendorData.serviceType === 'food_beverage' ? 'Kitchen Display System' : 'Active Orders'}
                                         </h3>
                                         <div className="p-8 bg-lavender-50/50 rounded-[30px] border-2 border-dashed border-lavender-200 flex flex-col items-center">
                                            <div className="w-14 h-14 bg-white rounded-2xl shadow-md flex items-center justify-center text-lavender-200 mb-6 group-hover:scale-110 transition-all">
                                                <ShoppingCart size={24} />
                                            </div>
                                            <p className="text-[9px] font-black text-lavender-400 uppercase tracking-[3px] text-center leading-relaxed">
                                                {vendorData.serviceType === 'food_beverage' ? 'Tap to open Kitchen feed...' : 'Theary is listening for neighbor signals...'}
                                            </p>
                                         </div>
                                    </div>
                                </div>
                            </motion.div>
                        ) : view === 'catalog' ? (
                            <motion.div 
                                key="catalog"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <BusinessCatalog vendorType={vendorData.vendorType} serviceType={vendorData.serviceType} />
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="kitchen"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <KitchenModule />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto w-full p-8 md:p-12 lg:p-24 flex flex-col md:flex-row gap-16 items-center min-h-[calc(100vh-10rem)]">
             <div className="flex-1 space-y-8 animate-in slide-in-from-left-8">
                <div className="w-20 h-20 bg-lavender-600 rounded-[28px] flex items-center justify-center text-white shadow-2xl shadow-lavender-600/30 rotate-6 border-4 border-white animate-float">
                    <Heart size={32} fill="currentColor" />
                </div>
                <div>
                    <h2 className="text-7xl font-black text-navy-950 tracking-tighter uppercase leading-[0.8] mb-6 font-outfit">Become a <span className="text-lavender-600">Local</span> Partner.</h2>
                    <p className="text-xl text-navy-950/30 font-bold max-w-lg leading-relaxed uppercase tracking-tighter">Support your neighbors and grow your business on the Theary local hub.</p>
                </div>
                
                {!isLogin && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-lavender-100/50 p-8 rounded-[40px] border border-lavender-200 max-w-md relative overflow-hidden group"
                    >
                         <div className="absolute top-0 right-0 p-6 opacity-10 text-lavender-600"><Sparkles size={100} /></div>
                         <div className="flex items-center gap-4 mb-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-navy-950 text-lavender-400'}`}>
                                {isListening ? <MicOff size={24} /> : <Mic size={24} />}
                            </div>
                            <h4 className="text-sm font-black text-navy-950 uppercase tracking-[2px] font-outfit">Voice Registry</h4>
                         </div>
                         <p className="text-[11px] font-bold text-navy-900/60 leading-relaxed uppercase mb-6">"Hello Theary, I'm Dara from Tuol Kork. I have a car repair shop called Dara Auto."</p>
                         <button 
                            onClick={startListening}
                            disabled={isListening || aiAnalyzing}
                            className="w-full bg-white text-lavender-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[3px] shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 border border-lavender-200"
                         >
                            {aiAnalyzing ? <Loader2 className="animate-spin" size={16} /> : <Mic size={16} />}
                            {aiAnalyzing ? "Analyzing Business..." : isListening ? "Listening..." : "Start Global Record"}
                         </button>
                    </motion.div>
                )}
            </div>

            <div className="flex-1 max-w-xl w-full">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[50px] shadow-2xl shadow-lavender-950/5 border border-lavender-100 p-12 lg:p-16"
                >
                    <div className="mb-14 text-center">
                        <h3 className="text-4xl font-black text-navy-950 uppercase tracking-tight mb-3 font-outfit">{isLogin ? "Welcome Back" : "Partner Registry"}</h3>
                        <p className="text-[10px] font-black text-lavender-400 uppercase tracking-[4px]">{isLogin ? "Secure Partner Terminal" : "365 Days Access - Guaranteed"}</p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-6">
                        {!isLogin && (
                            <>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-lavender-300 uppercase tracking-[3px] pl-6 uppercase">{lang === 'en' ? 'Project Name' : 'ឈ្មោះអាជីវកម្ម'}</label>
                                    <input type="text" required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full bg-lavender-50/50 border-2 border-transparent focus:border-lavender-500 rounded-[24px] py-5 px-8 outline-none text-navy-950 font-bold placeholder-lavender-200" placeholder="Neighbor Support Co." />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-lavender-300 uppercase tracking-[3px] pl-6">{lang === 'en' ? 'Specialty & Area' : 'ជំនាញ និងតំបន់'}</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-lavender-50/50 border-2 border-transparent focus:border-lavender-500 rounded-[20px] py-4 px-6 outline-none font-bold text-[10px] uppercase text-navy-950 appearance-none">
                                            {["plumber", "mechanic", "delivery", "retailer", "food_beverage", "other"].map(cat => <option key={cat} value={cat}>{cat.replace('_', ' ').toUpperCase()}</option>)}
                                        </select>
                                        <select value={district} onChange={(e) => setDistrict(e.target.value)} className="bg-lavender-50/50 border-2 border-transparent focus:border-lavender-500 rounded-[20px] py-4 px-6 outline-none font-bold text-[10px] uppercase text-navy-950 appearance-none">
                                            {districts.map(d => <option key={d} value={d}>{d.toUpperCase()}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}
                        
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-lavender-300 uppercase tracking-[3px] pl-6">{lang === 'en' ? 'Professional Email' : 'អ៊ីមែល'}</label>
                            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-lavender-50/50 border-2 border-transparent focus:border-lavender-500 rounded-[24px] py-5 px-8 outline-none text-navy-950 font-bold placeholder-lavender-200" placeholder="HELLO@THEARY.IO" />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-lavender-300 uppercase tracking-[3px] pl-6">{lang === 'en' ? 'Security Code' : 'លេខកូដសម្ងាត់'}</label>
                            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-lavender-50/50 border-2 border-transparent focus:border-lavender-500 rounded-[24px] py-5 px-8 outline-none text-navy-950 font-bold" placeholder="••••••••" />
                        </div>

                        <button type="submit" disabled={loading} className="w-full bg-lavender-600 text-white py-6 rounded-[28px] text-lg font-black uppercase tracking-[4px] shadow-2xl transition-all duration-500 hover:bg-lavender-700 active:scale-95 shadow-lavender-600/20">
                            {loading ? (lang === 'en' ? "SYNCING..." : "កំពុងផ្ទៀងផ្ទាត់...") : isLogin ? (lang === 'en' ? "ENTER HUB" : "ចូលទៅកាន់ប្រព័ន្ធ") : (lang === 'en' ? "JOIN THEARY" : "ចូលរួមជាមួយធារី")}
                        </button>
                    </form>

                    <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-8 text-[9px] font-black text-lavender-300 uppercase tracking-widest hover:text-lavender-600 transition-all">
                        {isLogin ? "New Neighbor? Start 365 Days Trial" : "Partner Member? Access Portal"}
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default VendorPortal;
