import { config } from "../config.js";
import { sendMessage, isAiEnabled } from "../ai/gemini.js";
import { sendTextMessage } from "../openwa/client.js";
import {
  getSessionForChat,
  saveSession,
  expireSessionIfIdle,
  formatSessionExpiredMessage,
  touchSession,
} from "../session/index.js";
import type { AiMessage } from "../ai/types.js";
import {
  eventKey,
  isDuplicateBurst,
  isDuplicateCrossChannel,
  isDuplicateEvent,
} from "./dedupe.js";
import { verifyWebhookSignature } from "./verify.js";

export interface MessageReceivedPayload {
  event: "message.received";
  sessionId: string;
  timestamp: string;
  deliveryId?: string;
  idempotencyKey?: string;
  data: {
    id: string;
    from: string;
    to: string;
    body: string;
    type: string;
    fromMe?: boolean;
    isGroup?: boolean;
    contact?: {
      name?: string;
      pushName?: string;
    };
  };
}

export async function handleWebhook(
  rawBody: string,
  signature: string | undefined,
  idempotencyHeader?: string,
  deliveryIdHeader?: string,
): Promise<{ status: number; body: string }> {
  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn("Webhook rechazado: firma inválida");
    return { status: 401, body: "Firma inválida" };
  }

  let payload: Partial<MessageReceivedPayload>;
  try {
    payload = JSON.parse(rawBody) as Partial<MessageReceivedPayload>;
  } catch {
    return { status: 400, body: "JSON inválido" };
  }

  if (payload.event !== "message.received" || !payload.data) {
    return { status: 200, body: "OK" };
  }

  const { data } = payload;

  if (data.isGroup || data.fromMe) {
    return { status: 200, body: "OK" };
  }

  const text = data.body?.trim() ?? "";
  const messageType = (data.type ?? "chat").toLowerCase();

  if (!text) {
    return { status: 200, body: "OK" };
  }

  const dedupeKey = eventKey(
    idempotencyHeader ?? payload.idempotencyKey,
    deliveryIdHeader ?? payload.deliveryId,
    data.id,
    data.from,
    text,
  );

  if (isDuplicateEvent(dedupeKey)) {
    return { status: 200, body: "OK" };
  }

  if (isDuplicateCrossChannel(text)) {
    return { status: 200, body: "OK" };
  }

  if (isDuplicateBurst(data.from, text)) {
    return { status: 200, body: "OK" };
  }

  if (!isAiEnabled()) {
    await sendTextMessage(
      data.from,
      "⚠️ La IA no está configurada. Agrega tu GEMINI_API_KEY en el archivo .env",
    );
    return { status: 200, body: "OK" };
  }

  if (config.ownerChatId && data.from !== config.ownerChatId) {
    console.log(`Mensaje ignorado de número no autorizado: ${data.from}`);
    return { status: 200, body: "OK" };
  }

  console.log(`Mensaje de ${data.from}: "${text}"`);

  const session = await getSessionForChat(data.from);

  if (expireSessionIfIdle(session)) {
    session.history = [];
    await saveSession(session);
    await sendTextMessage(
      data.from,
      `${formatSessionExpiredMessage()}\n\n¿En qué puedo ayudarte?`,
    );
    return { status: 200, body: "OK" };
  }

  touchSession(session);

  const history: AiMessage[] = session.history ?? [];

  const reply = await sendMessage(text, history);

  session.history = [
    ...history.slice(-(config.ai.maxHistory - 2)),
    { role: "user", text },
    { role: "model", text: reply },
  ];

  await saveSession(session);

  try {
    await sendTextMessage(data.from, reply);
    console.log(`Respuesta enviada a ${data.from}`);
  } catch (error) {
    console.error(`No se pudo enviar respuesta a ${data.from}:`, error);
  }

  return { status: 200, body: "OK" };
}

export function logWebhookReady(): void {
  console.log(`Webhook activo en http://127.0.0.1:${config.port}/webhook`);
  console.log(`Asistente: ${config.ai.assistantName}`);
  console.log(`Dueño: ${config.ownerPhone || "no configurado"}`);
  console.log(`IA: ${isAiEnabled() ? "Gemini conectado" : "⚠️ Sin API key"}`);
}
