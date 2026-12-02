import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";

const app = express();

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-20b";
const MAX_PROMPT_LENGTH = 2000;

if (!GROQ_API_KEY) {
  console.error("Falta GROQ_API_KEY. Define la variable de entorno antes de iniciar el backend.");
  process.exit(1);
}

app.disable("x-powered-by");
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    methods: ["POST"],
  }),
);
app.use(express.json({ limit: "16kb" }));

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiadas solicitudes. Intenta de nuevo en un minuto." },
});

app.post("/api/chat", chatLimiter, async (req, res) => {
  const prompt = req.body?.prompt;

  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({ error: "Prompt inválido." });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content:
              "Eres un asistente experto en programación web y React. Responde en español de forma clara y concisa.",
          },
          { role: "user", content: prompt.trim() },
        ],
        temperature: 0.7,
        max_tokens: 600,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error("Groq API error", { status: response.status });
      return res.status(502).json({ error: "No se pudo procesar la solicitud." });
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;

    if (typeof text !== "string") {
      console.error("Respuesta inesperada de Groq");
      return res.status(502).json({ error: "No se pudo procesar la solicitud." });
    }

    return res.json({ text });
  } catch (error) {
    if (error.name === "AbortError") {
      console.error("Timeout llamando a Groq");
      return res.status(504).json({ error: "La solicitud tardó demasiado. Intenta de nuevo." });
    }

    console.error("Error en /api/chat", error);
    return res.status(500).json({ error: "No se pudo procesar la solicitud." });
  } finally {
    clearTimeout(timeout);
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: "No encontrado." });
});

app.listen(3001, () => console.log("Backend corriendo en puerto 3001"));
