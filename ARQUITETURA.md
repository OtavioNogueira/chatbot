# 🏗️ ARQUITETURA DO PROJETO - DIAGRAMA

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          EVOLUTION API (WHATSAPP)                            │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │
                    ┌──────────────────┴──────────────────┐
                    │                                     │
         POST /webhook/evolution           Cliente envia mensagem
                    │                                     │
                    ▼                                     ▼
        ┌─────────────────────────────────────────────────────────┐
        │                    BOT-ATENDIMENTO                      │
        │            (Backend - Express + TypeScript)             │
        │                                                         │
        │  ┌─────────────────────────────────────────────────┐  │
        │  │             HTTP Server (port 3000)             │  │
        │  │                                                 │  │
        │  │  POST /webhook/evolution                       │  │
        │  │  GET  /health                                  │  │
        │  └─────────────────────────────────────────────────┘  │
        │                        │                               │
        │  ┌─────────────────────┴──────────────────────────┐   │
        │  │         Socket.io Server (WebSocket)          │   │
        │  │                                                │   │
        │  │  Events Emitted:                             │   │
        │  │  - message:new  (nova mensagem recebida)     │   │
        │  │  - connect/disconnect (status de clientes)   │   │
        │  │                                                │   │
        │  │  Events Received:                            │   │
        │  │  - message:send (mensagem do atendente)      │   │
        │  └─────────────────────────────────────────────────┘  │
        │                        │                               │
        │  ┌─────────────────────┴──────────────────────────┐   │
        │  │    Prisma ORM + SQLite Database               │   │
        │  │                                                │   │
        │  │  ┌──────────────┐  ┌──────────────┐          │   │
        │  │  │   CONTACT    │  │ CONVERSATION │          │   │
        │  │  │              │  │              │          │   │
        │  │  │ - id         │  │ - id         │          │   │
        │  │  │ - phone      │◄─┤ - contactId  │          │   │
        │  │  │ - name       │  │ - isActive   │          │   │
        │  │  │ - avatar     │  │ - lastMsg    │          │   │
        │  │  └──────────────┘  └──────┬───────┘          │   │
        │  │                           │                  │   │
        │  │                    ┌──────┴────────┐        │   │
        │  │                    │    MESSAGE    │        │   │
        │  │                    │               │        │   │
        │  │                    │ - id          │        │   │
        │  │                    │ - conversId   │        │   │
        │  │                    │ - contactId   │        │   │
        │  │                    │ - content     │        │   │
        │  │                    │ - sender      │        │   │
        │  │                    │ - mediaUrl    │        │   │
        │  │                    └───────────────┘        │   │
        │  └─────────────────────────────────────────────────┘  │
        └─────────────────────────────────────────────────────────┘
                                       │
                    ┌──────────────────┴──────────────────┐
                    │       Socket.io Event              │
                    │    'message:new' (real-time)      │
                    │                                     │
                    ▼
        ┌─────────────────────────────────────────────────────────┐
        │              PAINEL-ATENDIMENTO                         │
        │         (Frontend - React + TypeScript)                 │
        │                                                         │
        │  ┌──────────────────────────────────────────────────┐  │
        │  │       React Application (port 5173 - Vite)       │  │
        │  │                                                  │  │
        │  │  ┌──────────────────────────────────────────┐   │  │
        │  │  │            App.tsx (Root)               │   │  │
        │  │  │                                          │   │  │
        │  │  │  ┌─────────────────┬─────────────────┐ │   │  │
        │  │  │  │    Sidebar      │   ChatWindow    │ │   │  │
        │  │  │  │  (Conversations)│  (Active Chat)  │ │   │  │
        │  │  │  │                 │                 │ │   │  │
        │  │  │  │ ┌─────────────┐ │ ┌─────────────┐│ │   │  │
        │  │  │  │ │ Contact List│ │ │   Header    ││ │   │  │
        │  │  │  │ │             │ │ │             ││ │   │  │
        │  │  │  │ │ • Person 1  │ │ │ Contact Info││ │   │  │
        │  │  │  │ │ • Person 2  │ │ └─────────────┘│ │   │  │
        │  │  │  │ │ • Person N  │ │ ┌─────────────┐│ │   │  │
        │  │  │  │ └─────────────┘ │ │MessageList  ││ │   │  │
        │  │  │  │                 │ │(auto-scroll)││ │   │  │
        │  │  │  │                 │ │             ││ │   │  │
        │  │  │  │                 │ │ Msg 1       ││ │   │  │
        │  │  │  │                 │ │ Msg 2       ││ │   │  │
        │  │  │  │                 │ │ Msg N       ││ │   │  │
        │  │  │  │                 │ └─────────────┘│ │   │  │
        │  │  │  │                 │ ┌─────────────┐│ │   │  │
        │  │  │  │                 │ │MessageInput ││ │   │  │
        │  │  │  │                 │ │             ││ │   │  │
        │  │  │  │                 │ │ [Textarea]  ││ │   │  │
        │  │  │  │                 │ │ [Enviar]    ││ │   │  │
        │  │  │  │                 │ └─────────────┘│ │   │  │
        │  │  │  └─────────────────┴─────────────────┘ │   │  │
        │  │  └──────────────────────────────────────────┘   │  │
        │  │                                                  │  │
        │  ├──────────────────────────────────────────────────┤  │
        │  │      Zustand Store (Global State)              │  │
        │  │                                                  │  │
        │  │  conversations: Conversation[]                 │  │
        │  │  selectedConversationId: string                │  │
        │  │  messages: Message[]                           │  │
        │  │  isConnected: boolean                          │  │
        │  │                                                  │  │
        │  │  Actions:                                       │  │
        │  │  - setConversations()                          │  │
        │  │  - selectConversation()                        │  │
        │  │  - addMessage()                                │  │
        │  │  - setIsConnected()                            │  │
        │  │                                                  │  │
        │  ├──────────────────────────────────────────────────┤  │
        │  │    Socket.io-client Connection                 │  │
        │  │                                                  │  │
        │  │  Listeners:                                     │  │
        │  │  - connect    → setIsConnected(true)           │  │
        │  │  - disconnect → setIsConnected(false)          │  │
        │  │  - message:new → addMessage()                  │  │
        │  │                                                  │  │
        │  │  Emitters:                                      │  │
        │  │  - message:send → (pronto para integração)    │  │
        │  │                                                  │  │
        │  ├──────────────────────────────────────────────────┤  │
        │  │   Styling (Tailwind CSS)                        │  │
        │  │                                                  │  │
        │  │  - WhatsApp-like green theme                    │  │
        │  │  - Responsive design                           │  │
        │  │  - Dark/Light support pronto                   │  │
        │  │                                                  │  │
        │  └──────────────────────────────────────────────────┘  │
        └─────────────────────────────────────────────────────────┘
                                       │
                                       │ User types & sends
                                       │ message via UI
                                       │
                                       ▼
                    ┌──────────────────────────────────┐
                    │   Evolution API                  │
                    │   Envia para cliente WhatsApp    │
                    └──────────────────────────────────┘
```

## 📊 FLUXO DE DADOS DETALHADO

### 1️⃣ RECEBIMENTO DE MENSAGEM (Inbound)
```
Evolution API (WhatsApp)
        │
        ├─ POST /webhook/evolution
        │  └─ Payload JSON com: sender, message, timestamp
        │
        ▼
Backend (bot-atendimento/server.ts)
        │
        ├─ Parse payload
        ├─ Prisma.contact.upsert() → Salva/atualiza contato
        ├─ Prisma.conversation.upsert() → Cria/atualiza conversa
        ├─ Prisma.message.create() → Salva mensagem
        │
        ├─ io.emit('message:new', { message, contact, conversation })
        │
        ▼
Socket.io Event
        │
        ├─ Transmissão em tempo real via WebSocket
        │
        ▼
Frontend (painel-atendimento/App.tsx)
        │
        ├─ socket.on('message:new', data)
        ├─ store.setConversations(data.conversation)
        ├─ store.addMessage(data.message)
        │
        ▼
React Re-render
        │
        ├─ Sidebar atualiza lista
        ├─ ChatWindow atualiza mensagens
        │
        ▼
🎉 USUÁRIO VÊ MENSAGEM EM TEMPO REAL
```

### 2️⃣ ENVIO DE MENSAGEM (Outbound)
```
UI Frontend (painel-atendimento)
        │
        ├─ User digita + clica "Enviar"
        ├─ handleSendMessage() acionada
        │
        ▼
Socket.io Emit
        │
        ├─ socket.emit('message:send', {
        │    conversationId,
        │    content,
        │    phoneNumber (from conversation)
        │  })
        │
        ▼
Backend (bot-atendimento/server.ts)
        │
        ├─ socket.on('message:send', handler)
        ├─ Valida dados
        ├─ Prisma.message.create({ sender: 'agent', ... })
        │
        ├─ POST request para Evolution API
        │  └─ { phoneNumber, message: content }
        │
        ▼
Evolution API
        │
        ├─ Envia mensagem para WhatsApp
        │
        ▼
📱 CLIENTE RECEBE NO WHATSAPP
```

## 🔄 CICLO COMPLETO

```
                        Evolution API
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   Webhook POST        Webhook POST          Cliente USA
   (nova msg)          (confirmação)         (digita)
        │                     │                     │
        ▼                     ▼                     │
    Backend          Backend Response              │
    Processa         (opcional)                     │
        │                     │                     │
        ├─ Salva em DB       └─ Confirma          │
        │                                          │
        ├─ Socket.io Emit                         │
        │  'message:new'                           │
        │                                          │
        └──────────────────────┬──────────────────┬┘
                               │                  │
                               ▼                  ▼
                          Frontend             Frontend
                          Recebe              Aguarda
                          Socket              Socket
                               │                  │
                               └──────┬───────────┘
                                      │
                                      ▼
                              UI Atualiza
                              (chat renderiza)
                                      │
                                      ▼
                    ✅ CONVERSATION EM TEMPO REAL
```

---

## 📁 ESTRUTURA FINAL DE PASTAS

```
chat2/
│
├── bot-atendimento/
│   ├── src/
│   │   ├── generated/prisma/        ← Cliente Prisma
│   │   └── server.ts                ← Servidor Express + Socket.io
│   ├── prisma/
│   │   ├── schema.prisma            ← Modelos de dados
│   │   ├── migrations/              ← Histórico de mudanças
│   │   └── dev.db                   ← Database SQLite (gerado)
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma.config.ts             ← Config Prisma 7
│   └── .env                         ← DATABASE_URL
│
├── painel-atendimento/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.tsx          ← Lista conversas
│   │   │   ├── ChatWindow.tsx       ← Janela principal
│   │   │   ├── MessageList.tsx      ← Display mensagens
│   │   │   ├── MessageInput.tsx     ← Input + envio
│   │   │   └── index.ts             ← Exports
│   │   ├── store/
│   │   │   └── conversationStore.ts ← Zustand store
│   │   ├── services/
│   │   │   └── socket.ts            ← Socket.io manager
│   │   ├── types/
│   │   │   └── index.ts             ← TypeScript types
│   │   ├── App.tsx                  ← Root component
│   │   ├── main.tsx                 ← Entry point
│   │   └── index.css                ← Tailwind directives
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js           ← Tema customizado
│   ├── postcss.config.js            ← PostCSS config
│   ├── .env                         ← VITE_SOCKET_URL
│   └── .env.example
│
├── README.md                        ← Documentação
├── SETUP_COMPLETE.md               ← Este arquivo
├── start.sh                        ← Script Linux/Mac
├── start.bat                       ← Script Windows
└── .gitignore                      ← Git ignore
```

---

✨ **Sistema completo e pronto para desenvolvimento!**
