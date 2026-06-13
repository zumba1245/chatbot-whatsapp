import type { AiMessage } from "../ai/types.js";

export interface UserSession {
  chatId: string;
  whatsappName?: string;
  history: AiMessage[];
  lastActivityAt?: number;
}

export function createEmptySession(chatId: string): UserSession {
  return {
    chatId,
    history: [],
    lastActivityAt: Date.now(),
  };
}
