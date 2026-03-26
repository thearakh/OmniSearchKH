import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, CheckCircle, ExternalLink, ShieldCheck } from 'lucide-react';

const JobCard = ({ job }) => {
    return (
        <motion.div 
            whileHover={{ y: -6, scale: 1.01 }}
            className="white glass rounded-[44px] p-8 md:p-12 border border-white/60 shadow-2xl shadow-lavender-200/50 hover:shadow-lavender-300 relative overflow-hidden group transition-all duration-700 flex flex-col md:flex-row md:items-center gap-10"
        >
            {/* Background Aesthetic */}
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-125 transition-transform duration-1000">
                <Briefcase size={220} strokeWidth={1} />
            </div>

            <div className="flex-shrink-0 flex items-center justify-center w-24 h-24 bg-gradient-to-br from-navy-900 to-navy-950 rounded-[32px] text-white shadow-2xl shadow-navy-200 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                <Briefcase size={36} strokeWidth={2.5} />
            </div>

            <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                    <h3 className="text-3xl font-black text-navy-900 tracking-tighter uppercase leading-none">{job.title || "Career Placement"}</h3>
                    <motion.span 
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-[9px] bg-green-50 text-green-600 px-3 py-1 rounded-full font-black uppercase tracking-[2px] border border-green-200 shadow-sm"
                    >
                        Active Pulse
                    </motion.span>
                </div>
                
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-navy-900/60 font-bold uppercase tracking-tight">
                    <div className="flex items-center gap-2 text-xs">
                        <ShieldCheck size={18} className="text-lavender-600 shadow-sm" />
                        <span>{job.company || "Cambodia Corporate"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <MapPin size={18} className="text-lavender-600 shadow-sm" />
                        <span>{job.location || "Phnom Penh HQ"}</span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                    <span className="bg-lavender-100/30 text-lavender-600 text-[9px] font-black px-4 py-2 rounded-full uppercase border border-lavender-200/50 tracking-widest shadow-inner">Corporate Full-time</span>
                    <span className="bg-lavender-100/30 text-lavender-600 text-[9px] font-black px-4 py-2 rounded-full uppercase border border-lavender-200/50 tracking-widest shadow-inner">KHMER + ENG HUB</span>
                </div>
            </div>

            <div className="flex flex-col gap-3 min-w-[180px]">
                <button className="bg-navy-900 text-white w-full py-5 rounded-[28px] text-[11px] font-black uppercase tracking-[3px] shadow-2xl shadow-navy-100 flex items-center justify-center gap-2 group/btn hover:bg-lavender-600 transition-colors duration-500">
                    Apply Pulse
                    <ExternalLink size={16} className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                </button>
            </div>
        </motion.div>
    );
};

export default JobCard;
