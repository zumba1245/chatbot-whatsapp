# Chatbot WhatsApp Personal

Asistente personal conectado a WhatsApp vía OpenWA Gateway con inteligencia artificial Google Gemini. Mantiene conversaciones fluidas, recuerda el contexto y responde con la personalidad que le configures.

## Características Principales

1. **Asistente con IA Conversacional**: Integración con Gemini 2.0 Flash que mantiene conversaciones naturales y contextuales, con personalidad configurable mediante prompt sistémico.

2. **Conexión WhatsApp**: Utiliza OpenWA Gateway basado en WhatsApp WebJS y Puppeteer como puente entre WhatsApp Web y el bot.

3. **Historial de Conversación**: Recuerda hasta 30 mensajes anteriores para mantener el contexto de la charla.

4. **Sistema de Deduplicación**: Filtra mensajes duplicados con tres niveles de protección evitando respuestas repetidas.

5. **Persistencia Dual**: Soporta Firebase Firestore o memoria local para almacenar sesiones de conversación.

6. **Expiración por Inactividad**: Después de 30 minutos sin actividad, limpia el historial y reinicia la conversación.

7. **Watchdog de Salud**: Monitorea OpenWA cada 60 segundos e intenta recuperar la sesión automáticamente si falla.

8. **Seguridad**: Verificación de firma HMAC-SHA256 en webhooks y filtro por número de dueño autorizado.

## Cambios Realizados

Este proyecto comenzó como un bot de pedidos para un restaurante de cevichería llamado La Curva del Paraíso. El sistema original incluía un flujo completo de pedidos con carta digital, carrito de compras, métodos de pago (Yape, Plin, transferencia, efectivo), validación de zona de domicilio, horario de atención, perfiles de clientes con direcciones guardadas, notificaciones al administrador, comandos administrativos por WhatsApp, y generación de comprobantes PDF con códigos QR para validación de entrega.

El sistema fue transformado de un bot transaccional de restaurante a un asistente personal con inteligencia artificial. Se eliminaron aproximadamente 40 archivos relacionados con la lógica de restaurante y se reemplazaron por la integración con Google Gemini. La máquina de estados con más de 20 estados fue reemplazada por conversación libre con IA, simplificando drásticamente la arquitectura y haciendo el sistema más flexible y fácil de mantener.

## Tecnologías Utilizadas

- **Node.js 20+**: Entorno de ejecución del servidor
- **TypeScript**: Lenguaje de desarrollo
- **Express 5**: Framework web
- **Google Generative AI**: Modelo Gemini 2.0 Flash para IA conversacional
- **Firebase Admin SDK**: Persistencia opcional en Firestore
- **OpenWA Gateway**: Conexión con WhatsApp (NestJS, WhatsApp WebJS, Puppeteer)
- **Docker Compose**: Orquestación de OpenWA

## Estructura del Proyecto

```
chatbot-whatsapp/
├── bot/
│   └── src/
│       ├── index.ts             # Servidor Express (health + webhook)
│       ├── config.ts            # Configuración desde .env
│       ├── ai/
│       │   ├── gemini.ts        # Integración con Gemini AI
│       │   └── types.ts         # Interfaces AiMessage, AiConfig
│       ├── webhook/
│       │   ├── handler.ts       # Procesamiento de mensajes
│       │   ├── verify.ts        # Firma HMAC-SHA256
│       │   └── dedupe.ts        # Deduplicación triple
│       ├── openwa/
│       │   └── client.ts        # Cliente API OpenWA
│       ├── session/
│       │   ├── index.ts         # Factory Firestore/memoria
│       │   ├── types.ts         # UserSession
│       │   ├── firestore.ts     # Persistencia Firestore
│       │   ├── memory.ts        # Persistencia memoria
│       │   ├── expiry.ts        # Expiración por inactividad
│       │   └── resolveChatId.ts # Resolución de IDs
│       ├── firebase/
│       │   ├── admin.ts         # Firebase Admin SDK
│       │   └── paths.ts         # Rutas Firestore
│       └── ops/
│           ├── watchdog.ts      # Monitoreo de salud
│           └── openwaHealth.ts  # Health check OpenWA
├── openwa-gateway/              # Gateway OpenWA (Docker)
├── .env                         # Variables de entorno
└── README.md
```

## Requisitos

- Node.js 20+
- Google Chrome (Puppeteer / OpenWA)
- API Key de Gemini (aistudio.google.com/apikey)
- Docker Desktop (para OpenWA Gateway)

## Instalación

```bash
git clone <repo>
cd chatbot-whatsapp
cp .env.example .env
cd bot && npm install && cd ..
```

Edita `.env`:
1. `OWNER_PHONE` — tu número de WhatsApp (solo tú recibirás respuesta)
2. `GEMINI_API_KEY` — tu API key de Gemini
3. `AI_PERSONALITY` — describe cómo quieres que responda tu asistente

### OpenWA (WhatsApp)

Sigue las instrucciones de OpenWA para levantar el gateway y escanear el QR.

### Iniciar

```bash
cd bot
npm run dev
```

## Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `OWNER_PHONE` | Tu número (solo tú recibes respuesta) |
| `GEMINI_API_KEY` | API key de Google Gemini |
| `GEMINI_MODEL` | Modelo (default: gemini-2.0-flash) |
| `AI_PERSONALITY` | Personalidad y estilo del asistente |
| `AI_NAME` | Nombre del asistente |
| `AI_MAX_HISTORY` | Mensajes de contexto que recuerda |
| `OPENWA_URL` | URL del gateway OpenWA |
| `OPENWA_API_KEY` | API key de OpenWA |
| `OPENWA_SESSION_NAME` | Nombre de la sesión WhatsApp |
| `WEBHOOK_SECRET` | Secreto para firma de webhooks |
| `FIREBASE_SERVICE_ACCOUNT` | Ruta al JSON de service account |
| `SESSION_INACTIVITY_MINUTES` | Minutos antes de expirar sesión |
| `OPS_WATCHDOG_ENABLED` | Activar watchdog de salud |
