import express from "express";
import { config } from "./config.js";
import { initFirebase, isFirebaseEnabled } from "./firebase/admin.js";
import { initAi, isAiEnabled } from "./ai/gemini.js";
import { checkOpenWaHealth } from "./ops/openwaHealth.js";
import { startOpsWatchdog } from "./ops/watchdog.js";
import { handleWebhook, logWebhookReady } from "./webhook/handler.js";

const app = express();

app.get("/health", async (_req, res) => {
  const openwa = await checkOpenWaHealth();
  res.json({
    ok: openwa.ok,
    ownerConfigured: Boolean(config.ownerPhone),
    ai: {
      enabled: isAiEnabled(),
      model: config.ai.model,
      name: config.ai.assistantName,
    },
    openwa: {
      ok: openwa.ok,
      api: openwa.api,
      sessionReady: openwa.sessionReady,
      status: openwa.status,
      reason: openwa.reason,
    },
    sessionId: config.openwa.sessionId || null,
    firebase: isFirebaseEnabled(),
    watchdog: config.ops.watchdogEnabled,
  });
});

app.post(
  "/webhook",
  express.raw({ type: "application/json", limit: "1mb" }),
  async (req, res) => {
    try {
      const rawBody =
        req.body instanceof Buffer
          ? req.body.toString("utf8")
          : String(req.body ?? "");
      const signature = req.headers["x-openwa-signature"] as
        | string
        | undefined;
      const idempotencyHeader = req.headers["x-openwa-idempotency-key"] as
        | string
        | undefined;
      const deliveryIdHeader = req.headers["x-openwa-delivery-id"] as
        | string
        | undefined;

      const result = await handleWebhook(
        rawBody,
        signature,
        idempotencyHeader,
        deliveryIdHeader,
      );
      res.status(result.status).send(result.body);
    } catch (error) {
      console.error("Error procesando webhook:", error);
      res.status(500).send("Error interno");
    }
  },
);

async function bootstrap(): Promise<void> {
  if (isFirebaseEnabled()) {
    await initFirebase();
    console.log("Firebase: conectado");
  } else {
    console.log("Firebase: desactivado (modo memoria)");
  }

  if (config.ai.apiKey) {
    initAi(config.ai);
    console.log(`IA: ${config.ai.model} (${config.ai.assistantName})`);
  } else {
    console.warn("⚠️ GEMINI_API_KEY no configurada. El bot no responderá.");
  }

  app.listen(config.port, () => {
    logWebhookReady();
    startOpsWatchdog();
    console.log(`API Key configurada: ${config.openwa.apiKey ? "sí" : "no"}`);
    if (!config.ownerPhone) {
      console.warn(
        "⚠️ OWNER_PHONE no configurado. Todos los mensajes serán ignorados.",
      );
    }
  });
}

bootstrap().catch((error) => {
  console.error("Error al iniciar el bot:", error);
  process.exit(1);
});
