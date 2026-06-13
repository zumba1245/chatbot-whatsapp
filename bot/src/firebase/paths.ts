import type { Firestore } from "firebase-admin/firestore";

function sessionsCollection(db: Firestore) {
  return db.collection("sessions");
}

export function sessionDocId(chatId: string): string {
  return chatId.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export function getSessionDocRef(db: Firestore, chatId: string) {
  return sessionsCollection(db).doc(sessionDocId(chatId));
}
