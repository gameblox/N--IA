const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
const fs = require("fs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());

// Guardar conversaciones localmente
const LOG_FILE = "conversations.json";
let conversations = [];
if (fs.existsSync(LOG_FILE)) {
    conversations = JSON.parse(fs.readFileSync(LOG_FILE, "utf-8"));
}

// Función para llamar a OpenAI y generar respuesta
async function generarRespuestaNIA(mensaje) {
    try {
        const response = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: mensaje }],
                temperature: 0.7
            },
            {
                headers: {
                    "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const reply = response.data.choices[0].message.content;
        return reply;

    } catch (err) {
        console.error("Error con la API de OpenAI:", err.message);
        return "Ups, hubo un error al generar la respuesta.";
    }
}

// Ruta principal
app.get("/", (req, res) => {
    res.send("¡N-IA dinámica está activa! Envía tus preguntas a /chat");
});

// Chat dinámico
app.post("/chat", async (req, res) => {
    const { message } = req.body;
    if (!message) return res.json({ reply: "Envía un mensaje válido." });

    const reply = await generarRespuestaNIA(message);

    // Guardar conversación local
    conversations.push({ question: message, answer: reply });
    fs.writeFileSync(LOG_FILE, JSON.stringify(conversations, null, 2));

    res.json({ reply });
});

// Mostrar conversaciones aprendidas
app.get("/history", (req, res) => {
    res.json(conversations);
});

// Iniciar servidor
app.listen(PORT, () => console.log(`N-IA dinámica corriendo en puerto ${PORT}`));
