import React from 'react';
import { Conversation } from '../types/index.js';
import { useConversationStore } from '../store/conversationStore';

export const Sidebar: React.FC<{ conversations: Conversation[] }> = ({
  conversations,
}) => {
  const { selectedConversationId, selectConversation } = useConversationStore();

  return (
    <aside className="w-1/3 bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">Conversas</h1>
      </div>

      <div className="divide-y">
        {conversations.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <p>Nenhuma conversa ainda</p>
          </div>
        ) : (
          conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv.id)}
              className={`w-full px-4 py-3 text-left transition-colors ${
                selectedConversationId === conv.id
                  ? 'bg-green-50 border-l-4 border-green-500'
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white font-semibold text-sm">
                  {conv.contact?.name?.charAt(0).toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {conv.contact?.name || 'Sem nome'}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    {conv.contact?.phoneNumber}
                  </p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </aside>
  );
};
