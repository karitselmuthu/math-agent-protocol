import React, { useState, useCallback, useEffect } from 'react';
import type { Chat } from '@google/genai';
import { SettingsPanel } from './components/SettingsPanel';
import { ChatPanel } from './components/ChatPanel';
import { SettingsIcon } from './components/icons/SettingsIcon';
import type { ChatMessage, ModelConfig } from './types';
import { MessageAuthor } from './types';
import { sendMessage, GeminiServiceError } from './services/geminiService';

const DEFAULT_CONTEXT = `You are MathGPT, an expert in all fields of mathematics. Your purpose is to assist users with their mathematical questions, from simple arithmetic to complex proofs. Provide clear, step-by-step explanations. When appropriate, use LaTeX formatting for equations enclosed in $$ for block and $ for inline.`;

// Key for localStorage
const PROMPT_HISTORY_KEY = 'mathAgentPromptHistory';

export default function App() {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [context, setContext] = useState<string>(DEFAULT_CONTEXT);
  const [modelConfig, setModelConfig] = useState<ModelConfig>({
    model: 'gemini-2.5-pro',
    temperature: 0.2,
    topP: 0.95,
    topK: 40,
    thinkingBudget: 8192,
  });
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [input, setInput] = useState<string>('');
  const [historicalPrompts, setHistoricalPrompts] = useState<string[]>([]);

  // Load historical prompts from localStorage on initial render
  useEffect(() => {
    try {
      const storedPrompts = localStorage.getItem(PROMPT_HISTORY_KEY);
      if (storedPrompts) {
        setHistoricalPrompts(JSON.parse(storedPrompts));
      }
    } catch (error) {
      console.error("Failed to load prompts from localStorage", error);
    }
  }, []);

  // Function to save prompts to localStorage
  const savePromptsToLocalStorage = useCallback((prompts: string[]) => {
    try {
      localStorage.setItem(PROMPT_HISTORY_KEY, JSON.stringify(prompts));
    } catch (error) {
      console.error("Failed to save prompts to localStorage", error);
    }
  }, []);

  const addPromptToHistory = useCallback((prompt: string) => {
    setHistoricalPrompts(prevPrompts => {
      // Add to history only if it's not already the latest one
      if (prevPrompts[0] !== prompt) {
        const newPrompts = [prompt, ...prevPrompts.filter(p => p !== prompt)].slice(0, 10); // Keep last 10 unique prompts
        savePromptsToLocalStorage(newPrompts);
        return newPrompts;
      }
      return prevPrompts;
    });
  }, [savePromptsToLocalStorage]);

  const removePromptFromHistory = useCallback((promptToRemove: string) => {
    setHistoricalPrompts(prevPrompts => {
      const newPrompts = prevPrompts.filter(p => p !== promptToRemove);
      savePromptsToLocalStorage(newPrompts);
      return newPrompts;
    });
  }, [savePromptsToLocalStorage]);

  const clearPromptHistory = useCallback(() => {
    setHistoricalPrompts([]);
    savePromptsToLocalStorage([]);
  }, [savePromptsToLocalStorage]);

  const handleResetSession = useCallback(() => {
    setChatSession(null);
    setChatHistory([]);
    setIsLoading(false);
    setInput('');
  }, []);
  
  const handleSendMessage = async () => {
    const message = input.trim();
    if (!message || isLoading) return;

    // Add message to history before sending
    addPromptToHistory(message);

    setIsLoading(true);
    setInput('');
    const userMessage: ChatMessage = { author: MessageAuthor.USER, content: message };
    setChatHistory(prev => [...prev, userMessage]);

    const modelMessage: ChatMessage = { author: MessageAuthor.MODEL, content: "" };
    setChatHistory(prev => [...prev, modelMessage]);

    try {
      const stream = sendMessage(context, modelConfig, chatSession, message);

      let fullResponse = "";
      for await (const chunk of stream) {
        fullResponse += chunk;
        setChatHistory(prev => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1].content = fullResponse;
          return newHistory;
        });
      }
      setChatSession(stream.chat);
    } catch (error) {
      console.error("Error sending message:", error);
      let errorMessage = "Sorry, an unexpected error occurred. Please try again.";

      if (error instanceof GeminiServiceError) {
        switch (error.type) {
          case 'API_ERROR':
            errorMessage = `API Error: ${error.message}`;
            break;
          case 'NETWORK_ERROR':
            errorMessage = `Network Error: ${error.message}`;
            break;
          case 'UNKNOWN_ERROR':
          default:
            errorMessage = `An unexpected error occurred: ${error.message}`;
            break;
        }
      } else if (error instanceof Error) {
        errorMessage = `An unexpected application error occurred: ${error.message}`;
      }

      setChatHistory(prev => {
        const newHistory = [...prev];
        newHistory[newHistory.length - 1].content = errorMessage;
        return newHistory;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInsertPrompt = (prompt: string) => {
    setInput(prompt);
    if (settingsVisible) {
        setSettingsVisible(false);
    }
  };

  return (
    <div className="flex h-screen font-sans bg-gray-900 text-gray-200">
      <div className={`
        ${settingsVisible ? 'block' : 'hidden'} 
        lg:block fixed top-0 left-0 h-full lg:relative z-20
      `}>
        <SettingsPanel
          context={context}
          setContext={setContext}
          config={modelConfig}
          setConfig={setModelConfig}
          onReset={handleResetSession}
          onClose={() => setSettingsVisible(false)}
          onInsertPrompt={handleInsertPrompt}
          historicalPrompts={historicalPrompts}
          onRemovePrompt={removePromptFromHistory}
          onClearHistory={clearPromptHistory}
        />
      </div>
      <div className="flex-1 flex flex-col relative">
        <header className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700 lg:hidden">
            <h1 className="text-xl font-semibold">Math Agent Protocol</h1>
            <button onClick={() => setSettingsVisible(true)} className="p-2 rounded-md hover:bg-gray-700">
                <SettingsIcon />
            </button>
        </header>
        <ChatPanel
          messages={chatHistory}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
          input={input}
          setInput={setInput}
          onInsertPrompt={handleInsertPrompt}
        />
      </div>
    </div>
  );
}