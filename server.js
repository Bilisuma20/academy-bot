const { Telegraf, Markup } = require('telegraf');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const bot = new Telegraf('8690801088:AAFvK_qcqb1mR2FLEDD2x5hNW_koOzyoEgM'); // Token kee as galchi

// Database qopheessuu
const db = new sqlite3.Database('./academy.db');
db.run(`CREATE TABLE IF NOT EXISTS users (
    telegram_id TEXT PRIMARY KEY,
    name TEXT,
    score INTEGER DEFAULT 0,
    cert_id TEXT DEFAULT NULL
)`);

// --- 1. KUTAA TELEGRAM BOT ---

bot.start((ctx) => {
    ctx.reply(`Baga nagaan dhufte ${ctx.from.first_name}!\nBarnoota HTML, CSS fi JS jalqabuuf /baradhu jedhi.`);
});

bot.command('baradhu', (ctx) => {
    ctx.reply("Kutaa 1ffaa: HTML maali?\nHTML'n bu'uura weebsaayitiiti...", 
    Markup.inlineKeyboard([
        Markup.button.callback('Kutaa Itti Aanu', 'lesson_2')
    ]));
});

// Qormaata xumurre jedhee yoo tilmaamne (Fakkeenyaaf qabxiin 42)
// Kun yeroo qormaata fixan kan hojjetu:
function eebbisi(telegramId, name, score, ctx) {
    if (score >= 40) {
        const uniqueCertId = 'CERT-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        
        // Database keessatti kuusuu
        db.run(`INSERT OR REPLACE INTO users (telegram_id, name, score, cert_id) VALUES (?, ?, ?, ?)`, 
            [telegramId, name, score, uniqueCertId], (err) => {
                if (!err) {
                    // Linkii dhuunfaa gara certificate.html
                    // URL kun yeroo render irratti gadi lakkistu ni jijjiirama
                    const certLink = `https://weebsaayitii-kee.render.com/certificate.html?id=${uniqueCertId}`;
                    
                    ctx.reply(`Baay'ee namatti tola! Qormaata dabartetta. Qabxii kee: ${score}/50\nWaraqaa ragaa kee linkii kanaan gadii kanaan argachuu dandeessa:\n${certLink}`);
                }
        });
    } else {
        ctx.reply(`Gooftaa koo, qabxiin kee ${score}/50 dha. Dabruuf 40 barbaachisa. Ammas irra deebi'ii yaali!`);
    }
}

// Bot kaasuu
bot.launch();

// --- 2. KUTAA WEB SERVER (EXPRESS) ---

app.use(express.static(path.join(__dirname, 'public')));

// API ID certificate mirkaneessu
app.get('/api/certificate/:id', (req, res) => {
    const certId = req.params.id;
    db.get(`SELECT name, score, cert_id FROM users WHERE cert_id = ?`, [certId], (err, row) => {
        if (err || !row) {
            return res.status(404).json({ error: "Waraqaan ragaa kun hin jiru ykn sirrii miti!" });
        }
        res.json(row); // Maqaa fi ragaa qofa deebisa (Eegumsaaf)
    });
});

// Port banuuf
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server weebsaayitii fi bot port ${PORT} irratti ka'eera.`);
});