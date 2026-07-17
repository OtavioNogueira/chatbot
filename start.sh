#!/bin/bash
# Script de inicialização do projeto Chat2 - Sistema Omnichannel WhatsApp

echo "🚀 Iniciando Sistema de Atendimento Omnichannel"
echo "==============================================="
echo ""

# Cores ANSI (ou remova se em Windows cmd)
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}[Backend]${NC} Iniciando servidor Express + Socket.io..."
cd bot-atendimento
npm run dev &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend rodando (PID: $BACKEND_PID)${NC}"
echo ""

sleep 3

echo -e "${BLUE}[Frontend]${NC} Iniciando aplicação React + Vite..."
cd ../painel-atendimento
npm run dev &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend rodando (PID: $FRONTEND_PID)${NC}"
echo ""

echo "==============================================="
echo -e "${GREEN}✓ Sistema pronto!${NC}"
echo ""
echo -e "${YELLOW}URLs:${NC}"
echo "  Backend API   : http://localhost:3000"
echo "  Socket.io WS  : ws://localhost:3000"
echo "  Frontend UI   : http://localhost:5173"
echo ""
echo -e "${YELLOW}Webhook:${NC}"
echo "  POST /webhook/evolution"
echo ""
echo "Pressione Ctrl+C para parar todos os serviços"
echo ""

# Manter script rodando
wait
