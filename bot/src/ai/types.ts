export interface AiMessage {
  role: "user" | "model";
  text: string;
}

export interface AiConfig {
  apiKey: string;
  model: string;
  personalityPrompt: string;
  assistantName: string;
  maxHistory: number;
}
