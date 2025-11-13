import React from 'react';
import type { ChatMessage } from '../types';
import { MessageAuthor } from '../types';
import { BotIcon } from './icons/BotIcon';
import { UserIcon } from './icons/UserIcon';

interface ChatMessageProps {
  message: ChatMessage;
}

export const ChatMessageDisplay: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.author === MessageAuthor.MODEL;

  return (
    <div className={`flex items-start gap-4 ${isModel ? '' : 'justify-end'}`}>
      {isModel && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center">
          <BotIcon />
        </div>
      )}
      <div className={`max-w-xl md:max-w-2xl px-4 py-3 rounded-lg ${isModel ? 'bg-gray-700' : 'bg-cyan-700'}`}>
         <div className="prose prose-invert prose-p:my-2 prose-code:before:content-none prose-code:after:content-none">
            <pre className="whitespace-pre-wrap break-words font-sans text-base">
                {message.content}
            </pre>
         </div>
      </div>
      {!isModel && (
         <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
            <UserIcon />
        </div>
      )}
    </div>
  );
};
