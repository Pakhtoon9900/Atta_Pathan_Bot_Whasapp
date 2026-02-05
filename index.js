const {
    default: makeWASocket,
    useMultiFileAuthState,
    Browsers,
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const axios = require("axios");

// --- BOT CONFIGURATION ---
const ownerName = "𝕯𝕰𝕮(𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉 🇵🇰)";
const botName = "𝘼𝙏𝙏𝘼 𝙋𝘼𝙏𝙃𝘼𝙉-𝘽𝙊𝙏";
const prefix = ".";
let totalUsers = 516; 

async function startAttaBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: "silent" }),
        browser: Browsers.macOS("Desktop"),
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("messages.upsert", async (chatUpdate) => {
        try {
            const m = chatUpdate.messages[0];
            if (!m.message || m.key.fromMe) return;

            const from = m.key.remoteJid;
            const body = m.message.conversation || m.message.extendedTextMessage?.text || "";
            const isCmd = body.startsWith(prefix);
            const command = isCmd ? body.slice(prefix.length).trim().split(/ +/).shift().toLowerCase() : "";
            const args = body.trim().split(/ +/).slice(1);
            const text = args.join(" ");
            const pushname = m.pushName || "User";

            // --- COMMANDS HANDLING ---
            switch (command) {
                case "menu":
                    let mainMenu = `╭───〔 **${botName}** 〕───┈\n`;
                    mainMenu += `│ 👤 *Owner* : ${ownerName}\n`;
                    mainMenu += `│ 👤 *User* : ${pushname}\n`;
                    mainMenu += `│ ⚙️ *Mode* : public\n`;
                    mainMenu += `│ 📊 *Total Users* : ${totalUsers}\n`;
                    mainMenu += `│ 📥 *Version* : 6.2.26\n`;
                    mainMenu += `│ █║▌│█│║▌║││█║▌║▌║\n`;
                    mainMenu += `╰──────────────┈\n\n`;
                    
                    mainMenu += `╭───〔 **General** 〕───┈\n`;
                    mainMenu += `│ 1. .setvar\n│ 2. .ai\n│ 3. .afk\n│ 4. .alive\n│ 5. .info\n╰──────────────┈\n\n`;
                    
                    mainMenu += `╭───〔 **Utility** 〕───┈\n`;
                    mainMenu += `│ 🔹 .uptime\n│ 🔹 .ping\n│ 🔹 .tts\n│ 🔹 .fancy\n│ 🔹 .vv\n╰──────────────┈\n\n`;

                    mainMenu += `╭───〔 **Edit** 〕───┈\n`;
                    mainMenu += `│ 🔹 .sticker\n│ 🔹 .mp3\n│ 🔹 .slow\n│ 🔹 .bass\n│ 🔹 .trim\n│ 🔹 .circle\n╰──────────────┈\n\n`;

                    mainMenu += `╭───〔 **Misc** 〕───┈\n`;
                    mainMenu += `│ 🔹 .clear\n│ 🔹 .retry\n╰──────────────┈`;

                    await sock.sendMessage(from, { 
                        image: { url: "https://i.ibb.co/tMCCCCPg3/1766621405246.jpg" }, 
                        caption: mainMenu 
                    }, { quoted: m });
                    break;

                case "ping":
                    const start = Date.now();
                    await sock.sendMessage(from, { text: "🚀 *Speed Testing...*" });
                    const end = Date.now();
                    await sock.sendMessage(from, { text: `🎯 *Latency:* ${end - start}ms` });
                    break;

                case "alive":
                    await sock.sendMessage(from, { text: `👋 Hello ${pushname}, *${botName}* is online!\nOwner: ${ownerName}` });
                    break;

                case "sticker":
                    await sock.sendMessage(from, { text: "🎨 *Creating Sticker, Please Wait...*" });
                    break;

                case "mp3":
                    await sock.sendMessage(from, { text: "🎵 *Converting Video to Audio...*" });
                    break;

                case "ai":
                    if (!text) return sock.sendMessage(from, { text: "❓ Please ask a question." });
                    await sock.sendMessage(from, { text: "🤖 *Thinking...*" });
                    break;
            }

            // Auto-Downloader System
            if (body.includes("tiktok.com") || body.includes("youtube.com")) {
                await sock.sendMessage(from, { text: "📥 *Link Detected! Auto-Downloading...*" });
            }

        } catch (err) { console.log("Error:", err); }
    });
}

startAttaBot();
