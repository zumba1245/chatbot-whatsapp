import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AiConfig, AiMessage } from "./types.js";

let genAi: GoogleGenerativeAI | null = null;
let model: ReturnType<GoogleGenerativeAI["getGenerativeModel"]> | null = null;
let aiConfig: AiConfig | null = null;

export function initAi(config: AiConfig): void {
  aiConfig = config;
  genAi = new GoogleGenerativeAI(config.apiKey);
  model = genAi.getGenerativeModel({ model: config.model });
}

export function isAiEnabled(): boolean {
  return genAi !== null && model !== null;
}

export function buildSystemPrompt(config: AiConfig): string {
  const now = new Date();
  const fecha = now.toLocaleDateString("es-PE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const hora = now.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const timezone = "America/Lima";

  return `Eres ${config.assistantName}, un asistente personal de WhatsApp.

${config.personalityPrompt}

Contexto actual:
- Fecha: ${fecha}
- Hora: ${hora}
- Zona horaria: ${timezone}

Instrucciones importantes:
- Respondes SOLO a los mensajes de tu dueño (un solo usuario).
- Tus respuestas son naturales, conversacionales y en español.
- Usa la fecha y hora actual para dar contexto relevante (ej: "buenos días" si es temprano, "buenas noches" si es tarde).
- Si te preguntan algo que no sabes, dilo honestamente.
- No uses emojis en exceso a menos que sea apropiado.
- Mantén las respuestas concisas pero útiles.
- No inventes información falsa.`;
}

export async function sendMessage(
  message: string,
  history: AiMessage[],
): Promise<string> {
  if (!model || !aiConfig) {
    throw new Error("AI no inicializada. Revisa tu GEMINI_API_KEY en .env");
  }

  const systemPrompt = buildSystemPrompt(aiConfig);

  const historyParts = history.slice(-aiConfig.maxHistory).map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.text }],
  }));

  try {
    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "Entendido. Estoy listo para ayudarte." }] },
        ...historyParts,
      ],
    });

    const result = await chat.sendMessage(message);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error("Error en Gemini API:", error);
    if (error instanceof Error) {
      if (error.message.includes("API_KEY")) {
        return "⚠️ La API key de Gemini no es válida o no está configurada. Revisa GEMINI_API_KEY en .env";
      }
      if (error.message.includes("SAFETY")) {
        return "⚠️ No puedo responder a eso por políticas de seguridad.";
      }
      if (error.message.includes("quota") || error.message.includes("429")) {
        return "⚠️ Límite de uso de Gemini alcanzado. Espera un momento y vuelve a intentar.";
      }
    }
    return `⚠️ Ocurrió un error al procesar tu mensaje: ${error instanceof Error ? error.message : "Error desconocido"}`;
  }
}

export function getConfig(): AiConfig | null {
  return aiConfig;
}
