import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ChefHat, 
    CheckCircle2, 
    Clock, 
    AlertCircle, 
    Utensils,
    Check,
    Loader2,
    Flame
} from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, orderBy } from 'firebase/firestore';

const KitchenModule = () => {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const user = auth.currentUser;

    useEffect(() => {
        if (!user) return;

        // Fetch orders directed to this vendor
        const q = query(
            collection(db, 'orders'),
            where('vendorUid', '==', user.uid),
            orderBy('timestamp', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const orderRef = doc(db, 'orders', orderId);
            await updateDoc(orderRef, { status: newStatus });
        } catch (error) {
            console.error("Error updating order:", error);
        }
    };

    const StatusBadge = ({ status }) => {
        switch(status) {
            case 'pending':
                return <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 w-fit"><AlertCircle size={10} /> Pending</span>;
            case 'preparing':
                return <span className="bg-orange-100 text-orange-500 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 w-fit"><Flame size={10} /> Preparing</span>;
            case 'ready':
                return <span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 w-fit"><CheckCircle2 size={10} /> Ready for Pickup</span>;
            default:
                return <span className="bg-lavender-100 text-lavender-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 w-fit"><Clock size={10} /> {status}</span>;
        }
    };

    return (
        <div className="space-y-10 font-inter">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-3xl font-black text-navy-900 uppercase tracking-tighter">Kitchen Display System</h3>
                    <p className="text-[10px] font-black text-lavender-400 uppercase tracking-[4px] mt-1">Live Order Management</p>
                </div>
                <div className="bg-lavender-50 px-6 py-3 rounded-2xl flex items-center gap-3">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Accepting Orders</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {isLoading ? (
                    <div className="col-span-full flex flex-col items-center justify-center p-20 text-lavender-300">
                        <Loader2 className="animate-spin mb-4" size={40} />
                        <p className="font-black text-[10px] uppercase tracking-[4px]">Syncing Kitchen Feed...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="col-span-full bg-white/50 border-2 border-dashed border-lavender-200 rounded-[40px] p-20 text-center">
                        <div className="w-20 h-20 bg-lavender-50 rounded-full flex items-center justify-center text-lavender-200 mx-auto mb-6">
                            <ChefHat size={32} />
                        </div>
                        <p className="text-[11px] font-black text-lavender-300 uppercase tracking-[4px] mb-2">The kitchen is quiet</p>
                        <p className="text-xs font-bold text-lavender-200 uppercase tracking-widest">Waiting for neighborhood cravings</p>
                    </div>
                ) : (
                    orders.map((order) => (
                        <motion.div 
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            key={order.id} 
                            className={`bg-white p-8 rounded-[40px] border-2 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[300px] ${order.status === 'pending' ? 'border-amber-200 shadow-amber-900/5' : order.status === 'preparing' ? 'border-orange-200 shadow-orange-900/5' : 'border-lavender-100 shadow-lavender-900/5'}`}
                        >
                            <div className="relative z-10 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl ${order.status === 'pending' ? 'bg-amber-400' : order.status === 'preparing' ? 'bg-orange-400' : 'bg-emerald-400'}`}>
                                        <Utensils size={20} />
                                    </div>
                                    <p className="text-[10px] font-black text-navy-900/40 uppercase tracking-widest">Order <span className="text-navy-900">#{order.id.slice(-4)}</span></p>
                                </div>
                                
                                <div className="mb-4">
                                    <StatusBadge status={order.status || 'pending'} />
                                </div>
                                
                                <h4 className="font-black text-navy-900 uppercase tracking-tight text-xl mb-1">{order.itemName}</h4>
                                {order.options && (
                                    <p className="text-[10px] font-bold text-lavender-500 uppercase tracking-widest leading-relaxed mb-4 bg-lavender-50 p-3 rounded-xl border border-lavender-100">
                                        <span className="font-black block mb-1">Add-ons:</span>
                                        {order.options}
                                    </p>
                                )}
                                
                                <div className="mt-auto pt-6 border-t border-lavender-50">
                                    <p className="text-[10px] font-black text-navy-900 uppercase tracking-widest mb-1">Customer Notes:</p>
                                    <p className="text-xs font-bold text-navy-900/60 leading-relaxed italic line-clamp-2">" {order.customerNote || 'None'} "</p>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3 mt-6 relative z-10">
                                {(!order.status || order.status === 'pending') && (
                                    <>
                                        <button onClick={() => updateOrderStatus(order.id, 'preparing')} className="bg-orange-500 text-white py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest shadow-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-2">
                                            <Flame size={12} /> Start Cooking
                                        </button>
                                        <button onClick={() => updateOrderStatus(order.id, 'ready')} className="bg-lavender-100 text-lavender-600 py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest hover:bg-lavender-200 transition-all flex items-center justify-center gap-2">
                                            <Check size={12} /> Mark Ready
                                        </button>
                                    </>
                                )}
                                {order.status === 'preparing' && (
                                    <button onClick={() => updateOrderStatus(order.id, 'ready')} className="col-span-2 bg-emerald-500 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-emerald-600 transition-all flex items-center justify-center gap-2">
                                        <CheckCircle2 size={16} /> Mark as Ready
                                    </button>
                                )}
                                {order.status === 'ready' && (
                                    <div className="col-span-2 bg-emerald-50 border border-emerald-200 text-emerald-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-center flex items-center justify-center gap-2">
                                        <CheckCircle2 size={16} /> Awaiting Pickup
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default KitchenModule;
