const {
    default: makeWASocket,
    useMultiFileAuthState,
    Browsers,
    makeInMemoryStore,
    generateForwardMessageContent,
    prepareWAMessageMedia,
    downloadContentFromMessage
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const axios = require("axios");
const fs = require("fs");

// --- CONFIGURATION ---
const ownerName = "✨ 𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉 ✨";
const botName = "𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉 𝙈𝘿";
const channelLink = "https://whatsapp.com/channel/0029VbBbJoMD38CXtkQTqB0c";
const prefix = ".";

async function startAttaBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: "silent" }),
        browser: Browsers.macOS("Desktop"), // HIGH SECURITY ANTI-BAN
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", (update) => {
        const { connection } = update;
        if (connection === "open") {
            console.log("✅ 𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉 𝘽𝙊𝙏 IS LIVE!");
        }
    });

    sock.ev.on("messages.upsert", async (chatUpdate) => {
        try {
            const m = chatUpdate.messages[0];
            if (!m.message || m.key.fromMe) return;

            const from = m.key.remoteJid;
            const body = m.message.conversation || m.message.extendedTextMessage?.text || "";
            const isCmd = body.startsWith(prefix);
            const command = isCmd ? body.slice(1).trim().split(/ +/).shift().toLowerCase() : "";
            const args = body.trim().split(/ +/).slice(1);

            // --- COMMANDS ---

            // 1. MENU COMMAND
            if (command === "menu") {
                let menu = `✨ *${botName}* ✨\n\n👤 *User:* ${m.pushName}\n🚀 *Prefix:* ${prefix}\n\n*COMMANDS LIST:*\n🔹 ${prefix}alive\n🔹 ${prefix}database [Number]\n🔹 ${prefix}currency [100 USD PKR]\n🔹 ${prefix}owner\n\n📢 *Channel:* ${channelLink}\n\n*Created by 𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉*`;
                await sock.sendMessage(from, { text: menu }, { quoted: m });
            }

            // 2. ALIVE COMMAND
            else if (command === "alive") {
                await sock.sendMessage(from, { 
                    image: { url: "https://i.ibb.co/tMCCCCPg3/1766621405246.jpg" },
                    caption: `> *༒༒ 𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉 ༒༒*\n\n✅ *Status:* Active & Online\n👤 *Owner:* ${ownerName}\n\n🚀 Bot is ready for commands!` 
                }, { quoted: m });
            }

            // 3. SIM DATABASE COMMAND (PRO FEATURE)
            else if (command === "database" || command === "sim") {
                if (!args[0]) return await sock.sendMessage(from, { text: "⚠️ Please provide a number (e.g. .database 03001234567)" });
                
                await sock.sendMessage(from, { text: "📡 *Searching Secure Database...*" });
                let num = args[0].replace(/[^0-9]/g, "");
                if (num.startsWith("0")) num = num.substring(1);

                try {
                    const res = await axios.get(`https://api.nexoracle.com/details/pak-sim-database-free?apikey=free_key&q=${num}`);
                    const data = res.data.result;
                    if (data) {
                        let info = `> *༒༒ 𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉 𝘿𝘼𝙏𝘼𝘽𝘼𝙎𝙀 ༒༒*\n\n👤 *Name:* ${data.name}\n📱 *Number:* ${data.number}\n🆔 *CNIC:* ${data.cnic}\n📍 *Address:* ${data.address}\n\n*Safe Search by 𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉*`;
                        await sock.sendMessage(from, { text: info }, { quoted: m });
                    } else {
                        await sock.sendMessage(from, { text: "❌ No records found." });
                    }
                } catch (e) {
                    await sock.sendMessage(from, { text: "⚠️ Error connecting to database." });
                }
            }

        } catch (err) {
            console.log("Error: ", err);
        }
    });
}

startAttaBot();
