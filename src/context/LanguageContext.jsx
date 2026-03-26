import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext(null);

export const translations = {
    en: {
        nav: {
            explore: "Meet Theary",
            merchant: "Partner Port",
            admin: "System Hub",
            lang: "KM"
        },
        chat: {
            title: "Theary",
            subtitle: "The Supportive Local Hub",
            greeting: "Hello! I'm Theary, your digital neighbor. How can I help you today?",
            placeholder: "I have a flat tire...",
            network_error: "I'm having a small connection issue. Let's try that again.",
            open_hub: "Open Theary Hub 🇰🇭"
        },
        vendor: {
            title: "Partner Workspace",
            subtitle: "Helping neighbors together",
            stats: {
                visitors: "Neighbor Views",
                active: "Current Offers",
                confidence: "Trust Level"
            },
            actions: {
                edit: "Update Profile",
                add: "List Services",
                messages: "Open Conversations"
            }
        },
        common: {
            verified: "Verified Partner",
            contact: "Call Now",
            details: "More Info",
            location: "Area",
            back: "Go Back"
        }
    },
    km: {
        nav: {
            explore: "ជួបជាមួយធារី",
            merchant: "ផតថលដៃគូ",
            admin: "មជ្ឈមណ្ឌលគ្រប់គ្រង",
            lang: "EN"
        },
        chat: {
            title: "ធារី",
            subtitle: "មជ្ឈមណ្ឌលគាំទ្រក្នុងតំបន់",
            greeting: "ជម្រាបសួរ! ខ្ញុំឈ្មោះធារី ជាអ្នកជិតខាងឌីជីថលរបស់អ្នក។ តើខ្ញុំអាចជួយអ្នកយ៉ាងដូចម្តេច?",
            placeholder: "ខ្ញុំបែកកង់ឡាន...",
            network_error: "មានបញ្ហាបណ្តាញតិចតួច។ សូមព្យាយាមម្តងទៀត។",
            open_hub: "បើកមជ្ឈមណ្ឌលធារី 🇰🇭"
        },
        vendor: {
            title: "កន្លែងធ្វើការដៃគូ",
            subtitle: "ជួយអ្នកជិតខាងជាមួយគ្នា",
            stats: {
                visitors: "អ្នកចូលមើល",
                active: "សេវាកម្មកម្ពុជា",
                confidence: "កម្រិតទំនុកចិត្ត"
            },
            actions: {
                edit: "កែប្រែព័ត៌មាន",
                add: "ដាក់សេវាកម្ម",
                messages: "បើកការសន្ទនា"
            }
        },
        common: {
            verified: "ដៃគូដែលបានផ្ទៀងផ្ទាត់",
            contact: "ហៅទូរស័ព្ទឥឡូវនេះ",
            details: "ព័ត៌មានបន្ថែម",
            location: "តំបន់",
            back: "ថយក្រោយ"
        }
    }
};

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(localStorage.getItem('theary_lang') || 'en');

    useEffect(() => {
        localStorage.setItem('theary_lang', lang);
    }, [lang]);

    const t = translations[lang];

    const toggleLang = () => {
        setLang(prev => prev === 'en' ? 'km' : 'en');
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, t, toggleLang }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
