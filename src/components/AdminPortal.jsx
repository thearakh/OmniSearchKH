import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    ShieldCheck, 
    Users, 
    BarChart3, 
    AlertCircle, 
    CheckCircle2, 
    Search,
    UserCircle2,
    Clock,
    Filter,
    ArrowRight,
    Heart,
    Activity
} from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, getDocs, doc, updateDoc, onSnapshot } from 'firebase/firestore';
import PortalSidebar from './PortalSidebar';

const AdminPortal = () => {
    const [pendingVendors, setPendingVendors] = useState([]);
    const [stats, setStats] = useState({
        totalNeighbors: 0,
        activePartners: 0,
        pendingReview: 0,
        systemHealth: "100%"
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVendors = async () => {
            const q = query(collection(db, 'providers'), where("isVerified", "==", false));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const vendors = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setPendingVendors(vendors);
                setStats(prev => ({ ...prev, pendingReview: vendors.length }));
                setLoading(false);
            });
            return () => unsubscribe();
        };

        fetchVendors();

        // Simulate neighbor counts
        setStats(prev => ({
            ...prev,
            totalNeighbors: 1420,
            activePartners: 86
        }));
    }, []);

    const approveVendor = async (vendorId) => {
        try {
            await updateDoc(doc(db, 'providers', vendorId), { isVerified: true });
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50 font-inter overflow-hidden">
            <PortalSidebar type="admin" />

            <main className="flex-1 overflow-y-auto p-12 pr-16 animate-in slide-in-from-right-8">
                <header className="mb-16 flex items-center justify-between">
                    <div>
                        <h1 className="text-5xl font-black text-navy-950 tracking-tighter uppercase leading-[0.8] mb-4 font-outfit">Kingdom Governance</h1>
                        <p className="text-[10px] font-black text-lavender-400 uppercase tracking-[4px]">Theary Hub Systems Operations</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="bg-lavender-50 px-6 py-3 rounded-2xl border border-lavender-100 flex items-center gap-3">
                            <Activity className="text-lavender-600 animate-pulse" size={18} />
                            <span className="text-[10px] font-black text-navy-950 uppercase tracking-[2px]">Core Stable</span>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-4 gap-8 mb-16">
                    <div className="bg-white p-8 rounded-[40px] border border-lavender-100 shadow-xl shadow-navy-900/5 hover:-translate-y-2 transition-all">
                        <Users className="text-lavender-600 mb-6" size={32} />
                        <h3 className="text-[10px] font-black text-lavender-300 uppercase tracking-[3px] mb-1">Total Neighbors</h3>
                        <p className="text-4xl font-black text-navy-950 tracking-tighter font-outfit">{stats.totalNeighbors}</p>
                    </div>
                    <div className="bg-navy-950 p-8 rounded-[40px] shadow-2xl shadow-navy-950/20 hover:-translate-y-2 transition-all group overflow-hidden relative">
                         <div className="absolute -right-4 -top-4 opacity-5 text-lavender-400 group-hover:scale-125 transition-all"><Heart size={140} fill="currentColor" /></div>
                        <Users className="text-lavender-400 mb-6" size={32} />
                        <h3 className="text-[10px] font-black text-lavender-300 uppercase tracking-[3px] mb-1">Active Partners</h3>
                        <p className="text-4xl font-black text-white tracking-tighter font-outfit">{stats.activePartners}</p>
                    </div>
                    <div className="bg-white p-8 rounded-[40px] border border-lavender-100 shadow-xl shadow-navy-900/5 hover:-translate-y-2 transition-all">
                        <BarChart3 className="text-lavender-600 mb-6" size={32} />
                        <h3 className="text-[10px] font-black text-lavender-300 uppercase tracking-[3px] mb-1">Pending Sync</h3>
                        <p className="text-4xl font-black text-navy-950 tracking-tighter font-outfit">{stats.pendingReview}</p>
                    </div>
                    <div className="bg-lavender-600 p-8 rounded-[40px] shadow-xl shadow-lavender-600/20 hover:-translate-y-2 transition-all">
                        <Activity className="text-white mb-6" size={32} />
                        <h3 className="text-[10px] font-black text-lavender-200 uppercase tracking-[3px] mb-1">System Pulse</h3>
                        <p className="text-4xl font-black text-white tracking-tighter font-outfit">{stats.systemHealth}</p>
                    </div>
                </div>

                <div className="bg-white rounded-[50px] border border-lavender-100 shadow-2xl shadow-navy-950/5 overflow-hidden">
                    <div className="p-10 border-b border-lavender-50 flex items-center justify-between bg-lavender-50/20">
                        <h2 className="text-2xl font-black text-navy-950 uppercase tracking-tighter flex items-center gap-4">
                            <Clock className="text-lavender-400" size={24} />
                            Partner Review Queue
                        </h2>
                        <button className="flex items-center gap-2 text-lavender-600 font-black text-[10px] uppercase tracking-widest px-6 py-2 bg-white rounded-full border border-lavender-100 shadow-sm transition-all hover:bg-lavender-600 hover:text-white">
                            <Filter size={14} /> View All Log
                        </button>
                    </div>

                    <div className="p-10">
                        {loading ? (
                            <div className="p-20 flex flex-col items-center justify-center gap-6 opacity-20">
                                <Loader2 className="animate-spin text-navy-950" size={48} strokeWidth={1} />
                                <p className="font-black text-[10px] uppercase tracking-[5px]">Accessing Registry...</p>
                            </div>
                        ) : pendingVendors.length === 0 ? (
                            <div className="p-20 flex flex-col items-center justify-center gap-8 opacity-20">
                                <ShieldCheck className="text-navy-950" size={64} strokeWidth={1} />
                                <p className="font-black text-[11px] font-outfit text-center uppercase tracking-[5px]">Kingdom Secure: No Pending Review Units Found.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {pendingVendors.map(vendor => (
                                    <motion.div 
                                        key={vendor.id}
                                        whileHover={{ x: 10 }}
                                        className="bg-white p-8 rounded-[36px] border border-lavender-100 shadow-lg shadow-navy-950/5 flex items-center justify-between group transition-all"
                                    >
                                        <div className="flex items-center gap-8">
                                            <div className="w-16 h-16 bg-lavender-50 rounded-3xl flex items-center justify-center text-lavender-600 font-black shadow-inner">
                                                {vendor.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-black text-navy-950 uppercase tracking-tight mb-2 font-outfit">{vendor.name}</h4>
                                                <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-[2px] opacity-40">
                                                    <span className="flex items-center gap-1.5"><Activity size={12} /> {vendor.serviceType}</span>
                                                    <span className="flex items-center gap-1.5"><MapPin size={12} /> {vendor.district}</span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-4">
                                            <button 
                                                onClick={() => approveVendor(vendor.id)}
                                                className="bg-navy-950 text-lavender-400 px-10 py-5 rounded-[22px] font-black text-[11px] uppercase tracking-[3px] shadow-xl hover:scale-105 transition-all flex items-center gap-3"
                                            >
                                                Validate Partner <ArrowRight size={16} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

const Loader2 = ({ className, size, strokeWidth }) => <Activity className={className} size={size} strokeWidth={strokeWidth} />;

export default AdminPortal;
