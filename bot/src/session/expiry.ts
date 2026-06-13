import { config } from "../config.js";
import type { UserSession } from "./types.js";

export type IdleCheckResult = "active" | "warn" | "expired";

function expiryMs(): number {
  return config.session.inactivityMinutes * 60 * 1000;
}

function warningMs(): number {
  return config.session.warningMinutes * 60 * 1000;
}

function getIdleMs(session: UserSession): number {
  if (!session.lastActivityAt) {
    return 0;
  }
  return Date.now() - session.lastActivityAt;
}

export function checkSessionIdle(session: UserSession): IdleCheckResult {
  if (!session.lastActivityAt) {
    return "active";
  }

  const idle = getIdleMs(session);
  if (idle >= expiryMs()) {
    return "expired";
  }

  return "active";
}

export function touchSession(session: UserSession): void {
  session.lastActivityAt = Date.now();
}

export function expireSessionIfIdle(session: UserSession): boolean {
  if (checkSessionIdle(session) !== "expired") {
    return false;
  }

  const hadHistory = session.history.length > 0;
  session.history = [];
  session.lastActivityAt = Date.now();
  return hadHistory;
}

export function formatSessionExpiredMessage(): string {
  const minutes = config.session.inactivityMinutes;
  return `⏱️ Pasaron más de *${minutes} minutos* sin actividad. ¿En qué más puedo ayudarte?`;
}
