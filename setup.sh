#!/bin/bash
# TrustVault Setup & Verify Script
# Run this after deploying your smart contract

set -e

echo "🏗️ TrustVault Setup Verification"
echo "================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node.js
echo -e "\n${YELLOW}Checking Node.js...${NC}"
if command -v node &> /dev/null; then
    echo -e "${GREEN}✓${NC} Node.js $(node --version)"
else
    echo -e "${RED}✗${NC} Node.js not found. Please install Node.js 18+"
    exit 1
fi

# Check npm
echo -e "\n${YELLOW}Checking npm...${NC}"
if command -v npm &> /dev/null; then
    echo -e "${GREEN}✓${NC} npm $(npm --version)"
else
    echo -e "${RED}✗${NC} npm not found"
    exit 1
fi

# Check environment variables
echo -e "\n${YELLOW}Checking environment variables...${NC}"
if [ -f .env.local ]; then
    echo -e "${GREEN}✓${NC} .env.local found"
    
    # Check required variables
    if grep -q "TATUM_API_KEY=your_tatum" .env.local; then
        echo -e "${RED}✗${NC} TATUM_API_KEY not configured"
    else
        echo -e "${GREEN}✓${NC} TATUM_API_KEY configured"
    fi
    
    if grep -q "SUI_CONTRACT_ADDRESS=0x0000000000000000" .env.local; then
        echo -e "${RED}✗${NC} SUI_CONTRACT_ADDRESS not configured"
    else
        echo -e "${GREEN}✓${NC} SUI_CONTRACT_ADDRESS configured"
    fi
else
    echo -e "${RED}✗${NC} .env.local not found"
    echo "Copy .env.example to .env.local and configure"
fi

# Install dependencies
echo -e "\n${YELLOW}Installing dependencies...${NC}"
npm install

# Type check
echo -e "\n${YELLOW}Running TypeScript check...${NC}"
npx tsc --noEmit || true

# Build
echo -e "\n${YELLOW}Building project...${NC}"
npm run build

echo -e "\n${GREEN}✅ Setup verification complete!${NC}"
echo -e "\nNext steps:"
echo "1. Deploy smart contract: sui client publish contracts/"
echo "2. Update SUI_CONTRACT_ADDRESS in .env.local"
echo "3. Get test SUI tokens: sui client faucet"
echo "4. Run dev server: npm run dev"