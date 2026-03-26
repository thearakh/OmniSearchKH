const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const axios = require("axios");
const crypto = require("crypto");

admin.initializeApp();

require("dotenv").config();

const BOT_TOKEN = process.env.BOT_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

exports.telegramAuth = functions.https.onCall(async (data, context) => {
    const { initData } = data;
    if (!initData) throw new functions.https.HttpsError('invalid-argument', 'Missing initData');
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');
    const sorted = Array.from(urlParams.entries()).sort().map(e => `${e[0]}=${e[1]}`).join('\n');
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
    const computedHash = crypto.createHmac('sha256', secretKey).update(sorted).digest('hex');
    if (computedHash !== hash) throw new functions.https.HttpsError('unauthenticated', 'Hash mismatch');
    const userData = JSON.parse(urlParams.get('user'));
    const uid = `tg_${userData.id}`;
    await admin.firestore().collection('users').doc(uid).set({
        tgId: userData.id, firstName: userData.first_name, lastName: userData.last_name || '', username: userData.username || '', lastActive: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    const customToken = await admin.auth().createCustomToken(uid);
    return { token: customToken, user: userData };
});

exports.botWebhook = functions.https.onRequest(async (req, res) => {
    if (req.method !== "POST") return res.status(200).send("OK");
    const { message } = req.body;
    if (!message) return res.status(200).send("OK");
    const chatId = message.chat.id;
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    try {
        let textToAnalyze = message.text || "Hello";
        if (message.voice) textToAnalyze = "I sent a voice note, but I am still learning to hear them via direct bot chat. Please visit the Theary Mini App Hub to use the official voice registry!";
        
        const result = await model.generateContent(`System: Theary. User: "${textToAnalyze}"`);
        const responseText = (await result.response).text();

        await axios.post(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            chat_id: chatId, text: responseText,
            reply_markup: { inline_keyboard: [[{ text: "Open Theary Hub 🇰🇭", web_app: { url: "https://omnisearchkh.web.app" } }]] }
        });
    } catch (e) {
        console.error(e);
    }
    res.status(200).send("OK");
});
