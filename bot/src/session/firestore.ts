import type { DocumentData } from "firebase-admin/firestore";
import { Timestamp } from "firebase-admin/firestore";
import { getDb } from "../firebase/admin.js";
import { sessionDocId, getSessionDocRef } from "../firebase/paths.js";
import {
  createEmptySession,
  type UserSession,
} from "./types.js";

function mapSession(data: DocumentData): UserSession {
  return {
    chatId: data.chatId,
    whatsappName: data.whatsappName,
    history: data.history ?? [],
    lastActivityAt: data.lastActivityAt,
  };
}

const db = () => getDb();

export async function getSession(chatId: string): Promise<UserSession> {
  const ref = getSessionDocRef(db(), chatId);
  const snap = await ref.get();

  if (!snap.exists) {
    const session = createEmptySession(chatId);
    await ref.set({ ...session, updatedAt: Timestamp.now() });
    return session;
  }

  return mapSession(snap.data()!);
}

export async function getSessionIfExists(
  chatId: string,
): Promise<UserSession | null> {
  const ref = getSessionDocRef(db(), chatId);
  const snap = await ref.get();
  if (!snap.exists) return null;
  return mapSession(snap.data()!);
}

export async function saveSession(session: UserSession): Promise<void> {
  await getSessionDocRef(db(), session.chatId).set(
    { ...session, updatedAt: Timestamp.now() },
    { merge: true },
  );
}

export async function resetSession(chatId: string): Promise<UserSession> {
  const session = createEmptySession(chatId);
  await saveSession(session);
  return session;
}

export async function listSessionsWithProgress(): Promise<UserSession[]> {
  const snap = await db().collection("sessions").get();
  return snap.docs
    .map((doc) => mapSession(doc.data()))
    .filter((session) => session.history.length > 0);
}
