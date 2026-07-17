import React, { useEffect, useRef } from 'react';
import { Message } from '../types/index.js';

interface MessageListProps {
  messages: Message[];
  isLoading?: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
    >
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-400">Nenhuma mensagem ainda</p>
        </div>
      ) : (
        messages
          .slice()
          .reverse()
          .map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.sender === 'agent' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.sender === 'agent'
                    ? 'bg-green-500 text-white rounded-br-none'
                    : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none'
                }`}
              >
                <p className="break-words">{msg.content}</p>
                {msg.mediaUrl && (
                  <a
                    href={msg.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block mt-2 text-sm underline ${
                      msg.sender === 'agent'
                        ? 'text-green-100'
                        : 'text-blue-500'
                    }`}
                  >
                    📎 Arquivo
                  </a>
                )}
                <span
                  className={`text-xs mt-1 block opacity-70 ${
                    msg.sender === 'agent' ? 'text-green-100' : 'text-gray-500'
                  }`}
                >
                  {new Date(msg.createdAt).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))
      )}
      {isLoading && (
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
          </div>
        </div>
      )}
    </div>
  );
};
