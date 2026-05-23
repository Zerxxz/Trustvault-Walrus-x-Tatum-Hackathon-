# TrustVault — Decentralized Credential & Certificate Storage

A hackathon project for **Tatum x Walrus Hackathon** — building on Sui blockchain with decentralized storage.

## 🎯 What is TrustVault?

TrustVault is a decentralized credential issuance and verification platform. It lets organizations issue tamper-proof credentials (certificates, diplomas, licenses, badges) by:

1. **Storing the original document** on Walrus decentralized storage
2. **Recording the proof** (hash + reference) on Sui blockchain via Tatum RPC
3. **Providing public verification** — anyone can verify a credential's authenticity without contacting the issuer

## 🏆 Hackathon Details

- **Event:** Tatum x Sui x Walrus Hackathon
- **Timeline:** May 23 – June 6, 2026
- **Prize Pool:** $2,000 USD
- **Submission:** GitHub repo + 2-3 min demo video

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Blockchain | Sui (Move smart contracts) |
| RPC Provider | Tatum Sui RPC |
| Decentralized Storage | Walrus |
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | TailwindCSS |
| Wallet | @mysten/sui.js |
| Backend | Next.js API Routes |

## 📡 API Endpoints (Tatum)

```
Mainnet:  https://sui-mainnet.gateway.tatum.io
Testnet:  https://sui-testnet.gateway.tatum.io
Devnet:   https://sui-devnet.gateway.tatum.io
```

## 🔧 Setup

### Prerequisites

- Node.js 18+
- Tatum API key (free at [dashboard.tatum.io](https://dashboard.tatum.io))
- Sui wallet with test tokens (for testnet)

### Installation

```bash
# Clone repo
git clone https://github.com/YOUR_USERNAME/trustvault.git
cd trustvault

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local with your Tatum API key and contract address

# Run development server
npm run dev
```

### Environment Variables

```env
# .env.local
TATUM_API_KEY=your_tatum_api_key_here
SUI_CONTRACT_ADDRESS=your_deployed_contract_address
SUI_NETWORK=testnet  # or mainnet
WALRUS_WALLET_MNEMONIC=your_walrus_wallet_mnemonic
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_walletconnect_project_id
```

### Deploy Smart Contract

```bash
# Install Sui CLI
curl -fsSL https://docs.sui.io/install.sh | sh

# Switch to testnet
sui client switch --env testnet

# Get test tokens
sui client faucet

# Publish contract
sui client publish contracts/ --gas-budget 100000000

# Copy the published contract address to .env.local
```

## 📁 Project Structure

```
trustvault/
├── contracts/
│   └── sources/
│       └── credential.move    # Sui Move smart contract
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── dashboard/         # User dashboard
│   │   ├── issuer/            # Issue credential
│   │   ├── verify/            # Public verification
│   │   ├── profile/           # User profile
│   │   └── api/               # Backend API routes
│   │       ├── issue/         # POST /api/issue
│   │       ├── verify/        # GET /api/verify
│   │       └── revoke/        # POST /api/revoke
│   ├── components/
│   │   ├── CredentialCard.tsx
│   │   ├── WalletConnect.tsx
│   │   ├── FileUploader.tsx
│   │   ├── VerifyForm.tsx
│   │   └── StatusBadge.tsx
│   └── lib/
│       ├── tatum.ts           # Tatum SDK setup
│       ├── walrus.ts          # Walrus storage client
│       └── utils.ts           # Utilities
├── .env.example
├── package.json
├── README.md
└── next.config.js
```

## 🌊 How It Works

### Issuance Flow

```
1. Issuer connects Sui wallet
2. Fills credential form (type, holder, description)
3. Uploads credential document (PDF/image)
4. Document is stored on Walrus → blob ID returned
5. SHA-256 hash of document computed
6. Tatum RPC call → smart contract tx → Sui blockchain
7. Credential Object ID returned → share link generated
```

### Verification Flow

```
1. User enters Credential ID (Sui Object ID)
2. Tatum RPC → fetch on-chain credential data
3. Check status (Active/Revoked)
4. Fetch original document from Walrus
5. Recompute SHA-256 → compare with on-chain hash
6. Display verification result
```

## 🎯 Judging Criteria (Hackathon)

| Criteria | Weight | How We Address |
|----------|--------|---------------|
| Walrus + Tatum Integration | 30% | Document storage on Walrus, all ops via Tatum RPC |
| Technical Quality | 30% | Clean Move contract, TypeScript, error handling |
| Creativity | 20% | Novel use case — credential verification is timeless |
| Presentation | 20% | Demo video, clean README, working UI |

### Special Awards Targeted

- 🌟 **Best Walrus Integration ($200)** — document storage + retrieval + integrity verification
- ⚡ **Best Use of Tatum Tools ($200)** — all blockchain ops via Tatum RPC

## 📜 Smart Contract

The `credential.move` contract defines:

- `Credential` struct — stores issuer, holder, type, Walrus blob ID, document hash, status
- `issue_credential()` — create new credential
- `verify_credential()` — check if credential is valid
- `revoke_credential()` — issuer revokes credential
- `IssuerCap` — capability object for authorized issuers

## 🔗 Links

- [Tatum Documentation](https://docs.tatum.io)
- [Walrus Documentation](https://docs.walrus.site)
- [Sui Documentation](https://docs.sui.io)
- [Tatum Sui RPC](https://dashboard.tatum.io)
- [Sui Explorer (Testnet)](https://testnet.suiscan.xyz)
- [Walrus Discord](https://discord.gg/walrus)
- [Tatum Discord](https://discord.gg/tatum)

## 📄 License

MIT

---

*Built with ❤️ for the Tatum x Walrus Hackathon — May 2026*