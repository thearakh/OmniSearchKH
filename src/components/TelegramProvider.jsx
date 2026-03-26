import React, { createContext, useContext, useEffect, useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getAuth, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';

const TelegramContext = createContext(null);

export const TelegramProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [webApp, setWebApp] = useState(null);

    useEffect(() => {
        if (isLoaded) return;

        try {
            const tg = window.Telegram?.WebApp;
            if (tg) {
                setWebApp(tg);
                try { if (tg.expand) tg.expand(); } catch (e) {}
                try { if (tg.enableClosingConfirmation) tg.enableClosingConfirmation(); } catch (e) {}
                try { if (tg.setHeaderColor) tg.setHeaderColor('#1e1b4b'); } catch (e) {} // Navy 900
                try { if (tg.setBackgroundColor) tg.setBackgroundColor('#f5f3ff'); } catch (e) {} // Lavender 50
                try { if (tg.HapticFeedback?.impactOccurred) tg.HapticFeedback.impactOccurred('medium'); } catch (e) {}

                // If we have user data from Telegram locally, instantly set it for UI responsiveness
                if (tg.initDataUnsafe?.user) {
                    setUser(tg.initDataUnsafe.user);
                }

                const auth = getAuth();
                
                // Track if we've already tried to login the user
                let hasAttemptedLogin = false;

                const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
                    // Start backend auth ONLY if Firebase has resolved that we are NOT logged in
                    if (!firebaseUser && tg.initData && !hasAttemptedLogin) {
                        hasAttemptedLogin = true;
                        setIsAuthenticating(true);
                        try {
                            const functions = getFunctions();
                            const telegramAuthFunc = httpsCallable(functions, 'telegramAuth');
                            
                            const result = await telegramAuthFunc({ initData: tg.initData });
                            const { token, user: tgUser } = result.data;
                            
                            if (token) {
                                await signInWithCustomToken(auth, token);
                                setUser(tgUser); // Update with verified user data
                                console.log("Theary Hub Auth Success:", tgUser.first_name);
                            }
                        } catch (err) {
                            console.error("Theary Hub Auth Failed:", err);
                        } finally {
                            setIsAuthenticating(false);
                        }
                    } else if (firebaseUser) {
                         console.log("Theary Hub found existing session for:", firebaseUser.uid);
                    }
                });

                tg.ready();
            }
            setIsLoaded(true);
        } catch (e) {
            console.warn("Theary SDK initialization failed/skipped:", e);
            setIsLoaded(true);
        }
    }, [isLoaded]);

    const vibrate = (style = 'light') => {
        if (webApp?.HapticFeedback?.impactOccurred) webApp.HapticFeedback.impactOccurred(style);
    };

    return (
        <TelegramContext.Provider value={{ user, WebApp: webApp, vibrate, isAuthenticating }}>
            {children}
        </TelegramContext.Provider>
    );
};

export const useTelegram = () => useContext(TelegramContext);
