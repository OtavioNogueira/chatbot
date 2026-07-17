# 🚀 Sistema de Atendimento Omnichannel (WhatsApp)

## ⚡ Quick Start

```bash
# Terminal 1 - Backend
cd bot-atendimento
npm run dev

# Terminal 2 - Frontend
cd painel-atendimento
npm run dev

# Ou com scripts:
# Windows: start.bat
# Linux/Mac: bash start.sh
```

Acesse:
- 🌐 Frontend: http://localhost:5173
- 🔌 Backend API: http://localhost:3000
- 📡 Socket.io: ws://localhost:3000

## 📋 Estrutura do Projeto

```
chat2/
├── bot-atendimento/          # Backend - Express + TypeScript + Socket.io + Prisma
│   ├── src/
│   │   └── server.ts         # Servidor principal com webhook e Socket.io
│   ├── prisma/
│   │   ├── schema.prisma     # Schema do banco de dados
│   │   └── migrations/       # Migrations do Prisma
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env                  # DATABASE_URL="file:./dev.db"
│   └── prisma.config.ts
│
└── painel-atendimento/       # Frontend - React + Vite + Tailwind + Socket.io-client
    ├── src/
    │   ├── components/       # Componentes React (Sidebar, ChatWindow, etc)
    │   ├── store/           # Zustand store para estado global
    │   ├── services/        # Integração Socket.io
    │   ├── types/           # TypeScript types
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env                 # VITE_SOCKET_URL=http://localhost:3000
    └── vite.config.ts
```

## Instalação e Inicialização

### Backend (bot-atendimento)

```bash
cd bot-atendimento

# Dependências já foram instaladas com:
# npm install @prisma/client prisma socket.io

# Banco de dados já foi criado com:
# npx prisma migrate dev --name init

# Iniciar servidor em desenvolvimento
npm run dev

# O servidor estará disponível em http://localhost:3000
# Socket.io escutando em ws://localhost:3000
```

### Frontend (painel-atendimento)

```bash
cd painel-atendimento

# Dependências já foram instaladas com:
# npm install -D tailwindcss postcss autoprefixer socket.io-client zustand

# Iniciar servidor de desenvolvimento
npm run dev

# A aplicação estará disponível em http://localhost:5173
```

## 📋 Fluxo de Dados Implementado

### 1. **Recebimento de Mensagem (Webhook)**
```
Evolution API → POST /webhook/evolution (Back-end)
    ↓
Prisma salva Contact, Conversation, Message em SQLite
    ↓
Socket.io emite evento 'message:new'
    ↓
Front-end recebe em tempo real via Socket.io-client
    ↓
Zustand atualiza estado e UI renderiza a mensagem
```

### 2. **Envio de Mensagem (Front-end → Back-end → Evolution API)**
```
Usuário digita no Front-end
    ↓
Clica "Enviar"
    ↓
Socket.emit('message:send', {...})
    ↓
Back-end recebe e processa
    ↓
Back-end faz POST para Evolution API com telefone e mensagem
    ↓
Evolution API envia para cliente WhatsApp
```

## 🏗️ Arquitetura Implementada

### Back-end (bot-atendimento)

**server.ts** - Servidor Express com Socket.io e Prisma:
- ✅ Webhook `/webhook/evolution` - recebe eventos do WhatsApp
- ✅ Socket.io connection/disconnect handlers
- ✅ Integração com Prisma ORM e SQLite
- ✅ Modelos: Contact, Conversation, Message
- ✅ Emissão de eventos em tempo real para o Front-end

**Banco de Dados (SQLite)**:
```sql
Contact
├── id (String, @id, @default(cuid()))
├── phoneNumber (String, @unique)
├── name (String?)
├── avatar (String?)
└── createdAt/updatedAt

Conversation
├── id (String, @id)
├── contactId (Foreign Key)
├── isActive (Boolean)
├── lastMessageAt (DateTime?)
└── createdAt/updatedAt

Message
├── id (String, @id)
├── conversationId (Foreign Key)
├── contactId (Foreign Key)
├── content (String)
├── sender ('contact' | 'agent')
├── mediaUrl (String?)
└── createdAt
```

### Front-end (painel-atendimento)

**Componentes**:
- `Sidebar.tsx` - Lista de conversas (esquerda)
- `ChatWindow.tsx` - Área principal de chat
- `MessageList.tsx` - Display de mensagens com scroll automático
- `MessageInput.tsx` - Input para digitar e enviar mensagens

**Store (Zustand)**:
- Gerencia estado global de conversas e mensagens
- Suporta seleção de conversa
- Atualização em tempo real

**Integração Socket.io**:
- `services/socket.ts` - Inicialização e gerenciamento da conexão
- Listeners: 'connect', 'disconnect', 'message:new'
- Emitters: 'message:send'

**Estilização**:
- Tailwind CSS configurado com cores customizadas
- Tema WhatsApp-like (verde principal)
- Responsivo e moderno

## 🔧 Próximos Passos (Desenvolvimento Futuro)

1. **Backend**:
   - [ ] Rota API POST `/api/messages` para enviar mensagens
   - [ ] Autenticação de atendentes
   - [ ] Histórico de mensagens (carregamento paginado)
   - [ ] Integração real com Evolution API para envio
   - [ ] Tratamento de erros e logging robusto
   - [ ] Testes unitários

2. **Frontend**:
   - [ ] Carregamento de histórico infinito (scroll)
   - [ ] Upload de mídia
   - [ ] Indicador de digitação
   - [ ] Status de leitura de mensagens
   - [ ] Busca de conversas
   - [ ] Temas claro/escuro
   - [ ] PWA (offline support)

3. **DevOps**:
   - [ ] Docker Compose para ambiente completo
   - [ ] CI/CD pipeline
   - [ ] Variáveis de ambiente por ambiente
   - [ ] Deploy em produção

## 🔌 Variáveis de Ambiente

### Backend (.env)
```
DATABASE_URL="file:./dev.db"
```

### Frontend (.env)
```
VITE_SOCKET_URL=http://localhost:3000
```

## 📚 Tecnologias Utilizadas

- **Backend**: Express, TypeScript, Node.js, Socket.io, Prisma ORM, SQLite
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Socket.io-client, Zustand
- **Database**: SQLite (leve e local, sem Docker)
- **Real-time**: Socket.io (bidireccional)
- **API**: Webhook POST para Evolution API

## 🎯 Objetivos Alcançados

✅ Prisma configurado com SQLite  
✅ Socket.io injetado no servidor Express  
✅ Estrutura de banco de dados definida  
✅ Componentes React criados com Tailwind CSS  
✅ Store Zustand para gerenciamento de estado  
✅ Integração Socket.io-client no front-end  
✅ Fluxo de dados em tempo real pronto  

---

**Desenvolvido como: Full-Stack Omnichannel Chat System**
