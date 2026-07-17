import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from './generated/prisma/client';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost'],
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

const prisma = new PrismaClient();

app.use(express.json());

// ==================== MIDDLEWARE ====================
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ==================== SOCKET.IO ====================
io.on('connection', (socket) => {
    console.log(`✅ Cliente conectado: ${socket.id}`);

    socket.on('disconnect', () => {
        console.log(`❌ Cliente desconectado: ${socket.id}`);
    });

    socket.on('message:send', async (data) => {
        console.log('📤 Mensagem para enviar:', data);
        // TODO: Implementar envio real para Evolution API
    });
});

// ==================== API ROUTES ====================

// GET / - Health check raiz
app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Bot de Atendimento rodando', timestamp: new Date().toISOString() });
});

// GET /api/conversations - Listar todas as conversas
app.get('/api/conversations', async (req, res) => {
    try {
        const conversations = await prisma.conversation.findMany({
            include: {
                contact: true,
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
            },
            orderBy: { lastMessageAt: 'desc' },
        });

        return res.status(200).json(conversations);
    } catch (error) {
        console.error('❌ Erro ao listar conversas:', error);
        return res.status(500).json({ status: 'error', message: 'Erro ao listar conversas' });
    }
});

// GET /api/conversations/:id - Obter conversa específica
app.get('/api/conversations/:id', async (req, res) => {
    try {
        const conversation = await prisma.conversation.findUnique({
            where: { id: req.params.id },
            include: {
                contact: true,
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 50,
                },
            },
        });

        if (!conversation) {
            return res.status(404).json({ status: 'error', message: 'Conversa não encontrada' });
        }

        return res.status(200).json(conversation);
    } catch (error) {
        console.error('❌ Erro ao obter conversa:', error);
        return res.status(500).json({ status: 'error', message: 'Erro ao obter conversa' });
    }
});

// ==================== WEBHOOK EVOLUTION ====================
app.post('/webhook/evolution', async (req, res) => {
    const payload = req.body;

    console.log('\n--- 📩 NOVO EVENTO DO WHATSAPP RECEBIDO ---');
    console.log('Dados do evento:', JSON.stringify(payload, null, 2));

    try {
        // Extrair informações do payload (adaptar conforme estrutura real da Evolution API)
        const phoneNumber = payload.data?.sender || payload.phoneNumber;
        const messageContent = payload.data?.message?.text || payload.body;
        const conversationId = payload.data?.key?.remoteJid || payload.conversationId;

        if (!phoneNumber || !messageContent) {
            return res.status(400).json({ status: 'error', message: 'Dados inválidos' });
        }

        // Buscar ou criar contato
        let contact = await prisma.contact.findUnique({
            where: { phoneNumber },
        });

        if (!contact) {
            contact = await prisma.contact.create({
                data: {
                    phoneNumber,
                    name: payload.data?.pushName || payload.name || 'Sem nome',
                },
            });
            console.log(`📱 Novo contato criado: ${contact.id}`);
        }

        // Buscar ou criar conversa
        let conversation = await prisma.conversation.findFirst({
            where: { contactId: contact.id },
        });

        if (!conversation) {
            conversation = await prisma.conversation.create({
                data: {
                    contactId: contact.id,
                },
            });
            console.log(`💬 Nova conversa criada: ${conversation.id}`);
        }

        // Atualizar last message timestamp
        await prisma.conversation.update({
            where: { id: conversation.id },
            data: { lastMessageAt: new Date() },
        });

        // Salvar mensagem
        const message = await prisma.message.create({
            data: {
                conversationId: conversation.id,
                contactId: contact.id,
                content: messageContent,
                sender: 'contact',
                mediaUrl: payload.data?.message?.image?.url || undefined,
            },
        });

        console.log(`✉️ Mensagem salva: ${message.id}`);

        // Emitir evento via Socket.io para o painel
        io.emit('message:new', {
            message,
            contact,
            conversation,
        });

        return res.status(200).json({ status: 'received', messageId: message.id });
    } catch (error) {
        console.error('❌ Erro ao processar webhook:', error);
        return res.status(500).json({ status: 'error', message: 'Erro ao processar' });
    }
});

// ==================== HEALTH CHECK ====================
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==================== 404 HANDLER ====================
app.use((req, res) => {
    console.log(`❌ Rota não encontrada: ${req.method} ${req.path}`);
    res.status(404).json({ status: 'error', message: 'Rota não encontrada' });
});

// ==================== INICIAR SERVIDOR ====================
const PORT = 3000;
httpServer.listen(PORT, () => {
    console.log(`🚀 Bot de Atendimento iniciado na porta ${PORT}`);
    console.log(`📊 Socket.io pronto para conexões em ws://localhost:${PORT}`);
    console.log(`🔌 CORS habilitado para http://localhost:5173`);
});