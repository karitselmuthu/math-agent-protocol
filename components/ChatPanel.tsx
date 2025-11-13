import React, { useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { ChatMessageDisplay } from './ChatMessage';
import { SendIcon } from './icons/SendIcon';
import { QuickActions } from './QuickActions';

interface ChatPanelProps {
  messages: ChatMessage[];
  isLoading: boolean;
  input: string;
  setInput: (value: string) => void;
  onSendMessage: () => void;
  onInsertPrompt: (prompt: string) => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ messages, isLoading, input, setInput, onSendMessage, onInsertPrompt }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleInsert = (prompt: string) => {
    onInsertPrompt(prompt);
    // Use a timeout to ensure the state update has propagated and component has re-rendered.
    setTimeout(() => {
        const textarea = inputRef.current;
        if (textarea) {
            textarea.focus();
            // Manually adjust height because onInput doesn't fire when value is set programmatically.
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, index) => (
          <ChatMessageDisplay key={index} message={msg} />
        ))}
        {isLoading && messages.length > 0 && (
           <div className="flex items-center justify-center pt-4">
             <div className="flex space-x-1">
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 md:p-6 bg-gray-800 border-t border-gray-700">
        <QuickActions onInsertPrompt={handleInsert} />
        <form onSubmit={handleSubmit} className="relative mt-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a mathematical question..."
            className="w-full bg-gray-700 text-gray-200 rounded-lg p-3 pr-12 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
            rows={1}
            style={{ minHeight: '48px', maxHeight: '200px' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${target.scrollHeight}px`;
            }}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 bg-gray-600 hover:bg-cyan-600 hover:text-white disabled:bg-gray-600 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            <SendIcon />
          </button>
        </form>
      </div>
    </div>
  );
};