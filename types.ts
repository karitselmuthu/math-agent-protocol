export enum MessageAuthor {
  USER = 'user',
  MODEL = 'model',
}

export interface ChatMessage {
  author: MessageAuthor;
  content: string;
}

export interface ModelConfig {
  model: 'gemini-2.5-pro' | 'gemini-2.5-flash';
  temperature: number;
  topP: number;
  topK: number;
  thinkingBudget: number;
}
