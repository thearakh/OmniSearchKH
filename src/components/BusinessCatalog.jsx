import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Plus, 
    Trash2, 
    Package, 
    Tag, 
    DollarSign, 
    CheckCircle2, 
    Search,
    Wrench,
    ShoppingBag,
    LayoutGrid,
    Loader2
} from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';

const BusinessCatalog = ({ vendorType, serviceType }) => {
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    
    // Form State
    const [itemName, setItemName] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [addOns, setAddOns] = useState(""); // Support for Top-Ups
    
    const user = auth.currentUser;
    const isFood = serviceType === 'food_beverage';

    useEffect(() => {
        if (!user) return;

        const q = query(
            collection(db, 'catalog'),
            where('vendorUid', '==', user.uid)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!itemName.trim() || !user) return;

        try {
            await addDoc(collection(db, 'catalog'), {
                name: itemName,
                price: price,
                description: description,
                addOns: addOns, // Store the custom options
                vendorUid: user.uid,
                type: vendorType,
                serviceType: serviceType || 'other',
                timestamp: serverTimestamp()
            });
            setItemName("");
            setPrice("");
            setDescription("");
            setAddOns("");
            setIsAdding(false);
        } catch (error) {
            console.error("Catalog Error:", error);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteDoc(doc(db, 'catalog', id));
        } catch (error) {
            console.error("Delete Error:", error);
        }
    };

    return (
        <div className="space-y-10">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-3xl font-black text-navy-900 uppercase tracking-tighter">
                        {isFood ? "My Partner Menu" : "My Service Deck"}
                    </h3>
                    <p className="text-[10px] font-black text-lavender-400 uppercase tracking-[4px] mt-1">
                        {isFood ? "Manage your Local Food & Beverage Offerings" : "Manage your active marketplace visibility"}
                    </p>
                </div>
                <button 
                    onClick={() => setIsAdding(!isAdding)}
                    className="bg-navy-900 text-white px-8 py-4 rounded-[24px] font-black text-[11px] uppercase tracking-[2px] flex items-center gap-3 shadow-2xl hover:bg-lavender-600 transition-all"
                >
                    <Plus size={18} />
                    {isFood ? "Add Menu Item" : "Deploy New Offering"}
                </button>
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white p-12 rounded-[50px] border border-lavender-100 shadow-2xl shadow-lavender-200/40"
                    >
                        <form onSubmit={handleAddItem} className="grid grid-cols-2 gap-10">
                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-lavender-400 uppercase tracking-widest pl-2">
                                        {isFood ? "Item Name" : "Offering Title"}
                                    </label>
                                    <input 
                                        type="text" 
                                        required 
                                        value={itemName}
                                        onChange={(e) => setItemName(e.target.value)}
                                        placeholder={isFood ? "e.g., Iced Matcha Latte" : "e.g., Premium Sink Installation"}
                                        className="w-full bg-lavender-50/50 border-3 border-transparent focus:border-lavender-500 rounded-[28px] py-5 px-8 outline-none font-black text-xs text-navy-900 shadow-inner"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-lavender-400 uppercase tracking-widest pl-2">Price Reference ($)</label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-lavender-400"><DollarSign size={16} /></div>
                                        <input 
                                            type="text" 
                                            value={price}
                                            onChange={(e) => setPrice(e.target.value)}
                                            placeholder={isFood ? "3.50" : "45.00"} 
                                            className="w-full bg-lavender-50/50 border-3 border-transparent focus:border-lavender-500 rounded-[28px] py-5 pl-14 px-8 outline-none font-black text-xs text-navy-900 shadow-inner"
                                        />
                                    </div>
                                </div>
                                {isFood && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-lavender-400 uppercase tracking-widest pl-2">Top-ups / Add-ons</label>
                                        <input 
                                            type="text" 
                                            value={addOns}
                                            onChange={(e) => setAddOns(e.target.value)}
                                            placeholder="e.g., Custom sugar, Extra Pearls (+$0.50), Shot of Espresso" 
                                            className="w-full bg-lavender-50/50 border-3 border-transparent focus:border-lavender-500 rounded-[28px] py-5 px-8 outline-none font-black text-xs text-navy-900 shadow-inner"
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-lavender-400 uppercase tracking-widest pl-2">
                                        {isFood ? "Flavor / Description" : "Pulse Description"}
                                    </label>
                                    <textarea 
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder={isFood ? "Describe the delicious details of this item..." : "Briefly describe the quality pulse of this service..."}
                                        className={`w-full ${isFood ? 'h-[240px]' : 'h-[154px]'} bg-lavender-50/50 border-3 border-transparent focus:border-lavender-500 rounded-[28px] py-5 px-8 outline-none font-black text-xs text-navy-900 shadow-inner resize-none`}
                                    />
                                </div>
                            </div>
                            <div className="col-span-2 flex justify-end gap-4">
                                <button type="button" onClick={() => setIsAdding(false)} className="px-8 py-4 font-black text-[11px] uppercase tracking-[2px] text-lavender-400 hover:text-navy-900 transition-all">Cancel</button>
                                <button type="submit" className="bg-navy-900 text-white px-10 py-4 rounded-[20px] font-black text-[11px] uppercase tracking-[2px] shadow-2xl hover:scale-105 transition-all">
                                    {isFood ? "Publish to Menu" : "Confirm Launch"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {isLoading ? (
                    <div className="col-span-3 flex flex-col items-center justify-center p-20 text-lavender-300">
                        <Loader2 className="animate-spin mb-4" size={40} />
                        <p className="font-black text-[10px] uppercase tracking-[4px]">Syncing {isFood ? "Menu Hub" : "Catalog Heartbeat"}...</p>
                    </div>
                ) : items.length === 0 ? (
                    <div className="col-span-3 bg-white/50 border-2 border-dashed border-lavender-200 rounded-[40px] p-20 text-center">
                        <div className="w-20 h-20 bg-lavender-50 rounded-full flex items-center justify-center text-lavender-200 mx-auto mb-6">
                            <LayoutGrid size={32} />
                        </div>
                        <p className="text-[11px] font-black text-lavender-300 uppercase tracking-[4px]">No active {isFood ? "menu items" : "marketplace offerings"} detected</p>
                    </div>
                ) : (
                    items.map((item) => (
                        <motion.div 
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={item.id} 
                            className="bg-white p-8 rounded-[40px] border border-lavender-100 shadow-xl group hover:shadow-2xl transition-all relative overflow-hidden"
                        >
                            <div className="flex justify-between items-start mb-6 relative z-10">
                                <div className="w-12 h-12 bg-lavender-50 rounded-2xl flex items-center justify-center text-lavender-600 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                                    {isFood ? <ShoppingBag size={20} /> : vendorType === 'service_provider' ? <Wrench size={20} /> : <ShoppingBag size={20} />}
                                </div>
                                <button onClick={() => handleDelete(item.id)} className="p-2 text-lavender-200 hover:text-red-500 transition-colors">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <h4 className="font-black text-navy-900 uppercase tracking-tighter text-xl mb-1 relative z-10">{item.name}</h4>
                            <p className="text-[10px] font-black text-lavender-400 mb-6 flex items-center gap-1 uppercase tracking-widest relative z-10"><DollarSign size={10} /> {item.price || "Contact for Quote"}</p>
                            
                            {item.addOns && (
                                <div className="mb-4">
                                    <span className="text-[8px] font-black text-lavender-500 bg-lavender-50 px-2 py-1 rounded-md uppercase tracking-[1px] border border-lavender-100 mb-1 inline-block">Options/Top-ups</span>
                                    <p className="text-[9px] font-bold text-navy-900/60 uppercase tracking-widest">{item.addOns}</p>
                                </div>
                            )}

                            <p className="text-navy-900/40 text-xs font-bold leading-relaxed mb-6 line-clamp-2 uppercase tracking-tight relative z-10">{item.description || "Premium hub certified quality."}</p>
                            <div className="h-[2px] w-12 bg-lavender-100 rounded-full relative z-10" />
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default BusinessCatalog;
