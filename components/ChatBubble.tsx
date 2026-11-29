import React from 'react';
import { Message } from '../types';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  // Basic URL regex
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = message.text.split(urlRegex);

  return (
    <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm md:text-base leading-relaxed animate-float transition-all duration-300 ${
          isUser 
            ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-tr-none shadow-[0_0_15px_rgba(192,38,211,0.3)]' 
            : 'bg-white/10 backdrop-blur-md border border-white/10 text-gray-100 rounded-tl-none'
        }`}
      >
        {message.imageUrl && (
            <div className="mb-3 rounded-lg overflow-hidden shadow-lg border border-white/10 relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                <img 
                    src={message.imageUrl} 
                    alt="Visual content" 
                    className="w-full h-auto object-cover max-h-48 md:max-h-60" 
                    loading="lazy"
                />
            </div>
        )}
        <div className="relative z-10 whitespace-pre-wrap">
            {parts.map((part, index) => {
                if (part.match(urlRegex)) {
                    return (
                        <a 
                            key={index} 
                            href={part} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-pink-300 hover:text-pink-200 underline break-all"
                        >
                            {part}
                        </a>
                    );
                }
                return part;
            })}
        </div>
      </div>
    </div>
  );
};