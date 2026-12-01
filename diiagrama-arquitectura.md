```mermaid
graph TB
    subgraph "WhatsApp"
        WA[WhatsApp Web]
    end

    subgraph "OpenWA Gateway (Docker)"
        OW[OpenWA Gateway<br/>NestJS + Puppeteer]
        OW_WH[Webhook<br/>message.received]
    end

    subgraph "Bot Node.js / Express 5"
        WH[Webhook Handler]
        VER[Verificación<br/>HMAC-SHA256]
        DEDUP[Deduplicación<br/>3 niveles]
        AI[Google Gemini<br/>2.0 Flash]
        SESS[Session Manager]
        WDOG[Watchdog<br/>c/60s]
        OWH[Health Check<br/>OpenWA]

        subgraph "Persistencia"
            MEM[(Memoria<br/>Map)]
            FIR[(Firebase<br/>Firestore)]
        end

        WH --> VER
        VER --> DEDUP
        DEDUP --> AI
        AI --> SESS
        SESS --> MEM
        SESS --> FIR
    end

    subgraph "openwa-client"
        SEND[Enviar mensaje<br/>sendTextMessage]
    end

    WA <-->|Puppeteer| OW
    OW -->|Webhook POST| WH
    AI -->|Respuesta| SEND
    SEND -->|POST /api/sessions| OW
    OW -->|Entrega| WA

    WDOG -->|c/60s| OWH
    OWH -->|GET /api/health| OW
    OWH -->|GET /api/sessions/:id| OW

    style WA fill:#25D366,color:#000
    style OW fill:#E8F5E9,color:#000
    style AI fill:#4285F4,color:#fff
    style FIR fill:#FFA000,color:#000
    style MEM fill:#BDBDBD,color:#000
```
