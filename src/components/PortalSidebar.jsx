import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Package, 
    ShoppingCart, 
    MessageCircle, 
    Settings, 
    Heart,
    ShieldCheck,
    Users,
    Activity,
    Compass
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PortalSidebar = ({ type = 'vendor' }) => {
    const { t, lang } = useLanguage();
    
    const vendorLinks = [
        { name: t.vendor.actions.edit, icon: Heart, path: '/portal' },
        { name: t.vendor.actions.add, icon: Package, path: '/portal/catalog' },
        { name: t.vendor.actions.messages, icon: MessageCircle, path: '/portal/messages' },
        { name: lang === 'en' ? 'Wealth Pulse' : 'ទិន្នន័យហិរញ្ញវត្ថុ', icon: Activity, path: '/portal/analytics' },
        { name: lang === 'en' ? 'Hub Settings' : 'ការកំណត់', icon: Settings, path: '/portal/settings' }
    ];

    const adminLinks = [
        { name: lang === 'en' ? 'Governance' : 'ការគ្រប់គ្រង', icon: ShieldCheck, path: '/admin' },
        { name: lang === 'en' ? 'Partner Units' : 'ដៃគូអាជីវកម្ម', icon: Users, path: '/admin/vendors' },
        { name: lang === 'en' ? 'Hub Analytics' : 'ទិន្នន័យប្រព័ន្ធ', icon: Activity, path: '/admin/stats' },
        { name: lang === 'en' ? 'Global Settings' : 'ការកំណត់ប្រព័ន្ធ', icon: Settings, path: '/admin/settings' }
    ];

    const links = type === 'admin' ? adminLinks : vendorLinks;

    return (
        <aside className="w-80 bg-navy-950 min-h-screen p-10 flex flex-col border-r border-navy-900 relative overflow-hidden group">
            <div className="absolute top-0 left-0 p-10 opacity-5 text-lavender-400 pointer-events-none group-hover:scale-110 transition-transform">
                <Heart size={300} fill="currentColor" />
            </div>
            
            <div className="mb-16 relative z-10 px-4">
                <div className="flex items-center gap-4 mb-3">
                    <div className="w-10 h-10 bg-lavender-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                        <Heart size={20} fill="currentColor" />
                    </div>
                    <span className="text-2xl font-black text-white uppercase tracking-tighter font-outfit">Theary</span>
                </div>
                <p className="text-[9px] font-black text-lavender-400/40 uppercase tracking-[4px]">{type === 'admin' ? 'System Hub' : 'Partner Port'}</p>
            </div>

            <nav className="flex-1 space-y-4 relative z-10">
                {links.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        end
                        className={({ isActive }) => `
                            flex items-center gap-5 px-6 py-5 rounded-[22px] font-black text-[10px] uppercase tracking-[3px] transition-all duration-300
                            ${isActive 
                                ? 'bg-lavender-600 text-white shadow-2xl shadow-lavender-600/30 -translate-y-1' 
                                : 'text-white/30 hover:text-white hover:bg-white/5'
                            }
                        `}
                    >
                        <link.icon size={20} />
                        {link.name}
                    </NavLink>
                ))}
            </nav>

            <div className="mt-auto relative z-10 p-6 bg-white/5 rounded-[30px] border border-white/5 hover:border-white/10 transition-all group">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 bg-lavender-400 rounded-2xl flex items-center justify-center text-navy-950 font-black shadow-lg">T</div>
                    <div>
                        <p className="text-[10px] font-black text-white uppercase tracking-[1px] leading-none mb-1">Support Active</p>
                        <p className="text-[9px] font-black text-white/20 uppercase tracking-[2px]">365 Day Pulse Trial</p>
                    </div>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-lavender-500 w-1/3 shadow-glow-lavender" />
                </div>
            </div>
        </aside>
    );
};

export default PortalSidebar;
