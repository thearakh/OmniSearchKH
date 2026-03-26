import React from 'react';
import { MapPin, Phone, ShieldCheck, Star, Heart, Compass, Leaf, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

const ProviderCard = ({ provider, onContact }) => {
    const { t, lang } = useLanguage();
    
    return (
        <motion.div 
            whileHover={{ y: -8, scale: 1.02 }}
            className="group relative bg-white rounded-[40px] p-8 border border-lavender-100 shadow-xl shadow-navy-950/5 transition-all overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-8 opacity-5 text-lavender-400 group-hover:scale-125 transition-transform duration-700 pointer-events-none">
                <Heart size={140} fill="currentColor" />
            </div>
            
            <div className="flex items-start justify-between mb-8 relative z-10">
                <div className="bg-lavender-50 w-20 h-20 rounded-3xl flex items-center justify-center text-lavender-600 font-black shadow-inner border border-lavender-100 ring-4 ring-white shadow-xl shadow-lavender-600/5">
                    {provider.name.charAt(0)}
                </div>
                {provider.isVerified && (
                    <div className="bg-navy-950 p-3 rounded-2xl flex items-center justify-center text-lavender-400 border border-navy-900 shadow-lg">
                        <ShieldCheck size={20} />
                    </div>
                )}
            </div>

            <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-black text-navy-950 uppercase tracking-tighter font-outfit leading-none">{provider.name}</h3>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 text-[10px] font-black uppercase tracking-[2px] text-lavender-600/50">
                    <span className="flex items-center gap-1.5"><MapPin size={12} className="text-lavender-300" /> {provider.district} {t.common.location}</span>
                    <span className="flex items-center gap-1.5 bg-lavender-50 px-3 py-1 rounded-full text-lavender-600 border border-lavender-100 text-[9px]">{provider.serviceType}</span>
                </div>

                <div className="flex items-center gap-6 pt-6 mt-6 border-t border-lavender-50">
                    <button 
                        onClick={() => onContact(provider)}
                        className="flex-1 bg-lavender-600 text-white py-5 rounded-[22px] font-black text-[11px] uppercase tracking-[3px] shadow-xl hover:bg-lavender-700 transition-all flex items-center justify-center gap-3"
                    >
                        <Phone size={16} /> {t.common.contact}
                    </button>
                    <button className="w-16 h-16 bg-white border border-lavender-100 rounded-[22px] flex items-center justify-center text-navy-950 hover:bg-navy-950 hover:text-white transition-all shadow-lg group-hover:bg-lavender-50">
                        <ArrowRight size={20} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default ProviderCard;
