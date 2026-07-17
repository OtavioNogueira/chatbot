import { useEffect, useState } from 'react';
import { Sidebar, ChatWindow } from './components';
import { useConversationStore } from './store/conversationStore';
import { initSocket, getSocket, disconnectSocket } from './services/socket';
import './App.css';

function App() {
  const [mounted, setMounted] = useState(false);
  
  const {
    conversations,
    selectedConversationId,
    messages,
    isConnected,
    setConversations,
    setMessages,
    addMessage,
    setIsConnected,
  } = useConversationStore();

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    console.log('🔌 Inicializando aplicação...');
    
    try {
      // Carregar conversas do backend
      const loadConversations = async () => {
        try {
          console.log('📥 Carregando conversas do backend...');
          const response = await fetch('http://localhost:3000/api/conversations');
          if (response.ok) {
            const data = await response.json();
            console.log('✅ Conversas carregadas:', data);
            setConversations(data);
          } else {
            console.warn('⚠️ Status:', response.status);
          }
        } catch (error) {
          console.error('❌ Erro ao carregar conversas:', error);
        }
      };

      loadConversations();

      // Inicializar Socket.io
      const socket = initSocket();

      socket.on('connect', () => {
        console.log('✅ Conectado ao servidor Socket.io');
        setIsConnected(true);
      });

      socket.on('disconnect', () => {
        console.log('❌ Desconectado do servidor Socket.io');
        setIsConnected(false);
      });

      socket.on('message:new', (data) => {
        console.log('📩 Nova mensagem recebida:', data);
        setConversations((prev) => {
          const index = prev.findIndex((c) => c.id === data.conversation.id);
          if (index === -1) {
            return [data.conversation, ...prev];
          }
          const updated = [...prev];
          updated[index] = data.conversation;
          return updated;
        });
        addMessage(data.message);
      });

      // Limpeza
      return () => {
        console.log('🔌 Desconectando...');
        disconnectSocket();
      };
    } catch (error) {
      console.error('❌ Erro ao inicializar:', error);
    }
  }, [setConversations, addMessage, setIsConnected]);

  const handleSendMessage = async (content: string) => {
    if (!selectedConversationId) return;

    setIsLoading(true);
    try {
      const socket = getSocket();
      if (socket) {
        socket.emit('message:send', {
          conversationId: selectedConversationId,
          content,
        });
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedConversation = conversations.find(
    (c) => c.id === selectedConversationId
  );

  if (!mounted) {
    return <div className="flex items-center justify-center h-screen bg-gray-100">Carregando...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Status Connection Badge */}
      <div className={`fixed top-4 right-4 px-4 py-2 rounded-lg text-sm font-medium text-white z-50 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}>
        {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
      </div>

      {/* Sidebar */}
      <Sidebar conversations={conversations} />

      {/* Chat Window */}
      <ChatWindow
        conversation={selectedConversation || null}
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
}

export default App;
