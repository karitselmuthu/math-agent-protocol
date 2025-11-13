import { GoogleGenAI } from '@google/genai';
import type { Chat } from '@google/genai';
import type { ModelConfig } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Custom error class for Gemini service-related errors.
 */
export class GeminiServiceError extends Error {
  constructor(message: string, public type: 'API_ERROR' | 'NETWORK_ERROR' | 'UNKNOWN_ERROR' = 'UNKNOWN_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
  }
}

function createChatSession(context: string, config: ModelConfig): Chat {
  return ai.chats.create({
    model: config.model,
    config: {
      systemInstruction: context,
      temperature: config.temperature,
      topP: config.topP,
      topK: config.topK,
      thinkingConfig: {
        thinkingBudget: config.thinkingBudget > 0 ? config.thinkingBudget : undefined,
      },
    },
  });
}

export function sendMessage(
  context: string,
  config: ModelConfig,
  currentChat: Chat | null,
  message: string
): AsyncGenerator<string, void, unknown> & { chat: Chat } {
  const chat = currentChat || createChatSession(context, config);

  const generator = (async function* () {
    try {
      const stream = await chat.sendMessageStream({ message });

      for await (const chunk of stream) {
        if (chunk.text) {
          yield chunk.text;
        }
      }
    } catch (e: any) {
      console.error("Gemini API call failed:", e);
      // Attempt to categorize and provide more specific error messages
      if (e.response && e.response.status) {
        if (e.response.status === 401 || e.response.status === 403) {
          throw new GeminiServiceError("Authentication failed. Please check your API key.", 'API_ERROR');
        } else if (e.response.status === 429) {
          throw new GeminiServiceError("Quota exceeded. Please try again later or check your usage.", 'API_ERROR');
        } else if (e.response.status >= 400 && e.response.status < 500) {
          throw new GeminiServiceError(`Client error (${e.response.status}): ${e.message || 'Bad request.'}`, 'API_ERROR');
        } else if (e.response.status >= 500) {
          throw new GeminiServiceError(`Server error (${e.response.status}): ${e.message || 'Service unavailable.'}`, 'API_ERROR');
        }
      } else if (e instanceof TypeError && e.message.includes('Failed to fetch')) {
        throw new GeminiServiceError("Network error. Please check your internet connection.", 'NETWORK_ERROR');
      }
      // Fallback for any other unexpected errors
      throw new GeminiServiceError(`An unexpected error occurred: ${e.message || 'Unknown error.'}`, 'UNKNOWN_ERROR');
    }
  })();

  const result = generator as AsyncGenerator<string, void, unknown> & {
    chat: Chat;
  };
  result.chat = chat;
  return result;
}