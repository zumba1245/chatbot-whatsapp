import { isFirebaseEnabled } from "../firebase/admin.js";
import * as firestoreStore from "./firestore.js";
import * as memoryStore from "./memory.js";
import type { UserSession } from "./types.js";

const store = isFirebaseEnabled() ? firestoreStore : memoryStore;

export type { UserSession } from "./types.js";
export {
  touchSession,
  expireSessionIfIdle,
  formatSessionExpiredMessage,
  checkSessionIdle,
} from "./expiry.js";

export const getSessionForChat = (chatId: string): Promise<UserSession> =>
  store.getSession(chatId);

export const saveSession = (session: UserSession): Promise<void> =>
  store.saveSession(session);

export const resetSession = (chatId: string): Promise<UserSession> =>
  store.resetSession(chatId);
