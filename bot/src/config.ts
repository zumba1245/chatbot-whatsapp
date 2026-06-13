import dotenv from "dotenv";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

dotenv.config({ path: path.join(rootDir, ".env") });

function resolveServiceAccountPath(): string {
  const fromEnv = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (fromEnv) {
    return path.isAbsolute(fromEnv) ? fromEnv : path.join(rootDir, fromEnv);
  }
  return path.join(rootDir, "firebase-service-account.json");
}

const serviceAccountPath = resolveServiceAccountPath();
const serviceAccountExists = (() => {
  try {
    readFileSync(serviceAccountPath);
    return true;
  } catch {
    return false;
  }
})();

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined || value.trim() === "") {
    return defaultValue;
  }
  return ["1", "true", "yes", "si", "sí"].includes(value.trim().toLowerCase());
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  ownerPhone: (process.env.OWNER_PHONE ?? "").replace(/\D/g, ""),
  ownerChatId: "",
  firebase: {
    enabled:
      Boolean(process.env.FIREBASE_SERVICE_ACCOUNT?.trim()) ||
      serviceAccountExists,
    serviceAccountPath,
    projectId:
      process.env.FIREBASE_PROJECT_ID?.trim() || "chatbot-restaurante-40e94",
  },
  openwa: {
    url: (process.env.OPENWA_URL ?? "http://localhost:2785").replace(/\/$/, ""),
    apiKey: process.env.OPENWA_API_KEY ?? "dev-admin-key",
    sessionName: process.env.OPENWA_SESSION_NAME ?? "restaurante",
    sessionId: process.env.OPENWA_SESSION_ID ?? "",
  },
  webhookSecret: process.env.WEBHOOK_SECRET ?? "cambia-este-secreto",
  session: {
    inactivityMinutes: Number(process.env.SESSION_INACTIVITY_MINUTES ?? 30),
    warningMinutes: Number(process.env.SESSION_WARNING_MINUTES ?? 25),
  },
  ops: {
    watchdogEnabled: parseBool(process.env.OPS_WATCHDOG_ENABLED, true),
    watchdogIntervalSeconds: Number(process.env.OPS_WATCHDOG_INTERVAL_SECONDS ?? 60),
    recoveryCooldownSeconds: Number(process.env.OPS_RECOVERY_COOLDOWN_SECONDS ?? 300),
  },
  ai: {
    apiKey: process.env.GEMINI_API_KEY?.trim() || "",
    model: process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash",
    personalityPrompt: process.env.AI_PERSONALITY?.trim() ||
      "Eres un asistente amable y servicial. Respondes de forma natural, directa y con un tono cálido pero profesional.",
    assistantName: process.env.AI_NAME?.trim() || "Asistente",
    maxHistory: Number(process.env.AI_MAX_HISTORY ?? 20),
  },
};

config.ownerChatId = config.ownerPhone
  ? `${config.ownerPhone}@c.us`
  : "";
