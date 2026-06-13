export async function resolveSessionChatId(chatId: string): Promise<string> {
  if (chatId.endsWith("@c.us")) {
    return chatId;
  }
  return chatId;
}
