# VeganWeek - Privacy-Preserving Vegan Challenge DApp

A decentralized application built on Ethereum using FHEVM (Fully Homomorphic Encryption Virtual Machine) technology for privacy-preserving vegan challenges.

## Project Structure

```
contracts/     # Smart contracts (Hardhat + FHEVM)
frontend/      # Frontend application (React + Vite + FHEVM SDK)
```

## Quick Start

### 1. Start Hardhat Node (FHEVM)

In the `contracts` directory:

```bash
cd contracts
npx hardhat node --verbose
```

This starts a local Hardhat node with FHEVM support (port 8545).

### 2. Deploy Contracts

In another terminal, in the `contracts` directory:

```bash
npx hardhat deploy --network localhost
```

### 3. Generate ABI

In the `frontend` directory:

```bash
cd ../frontend
npm run genabi
```

This generates contract ABI and address mappings from deployment info.

### 4. Start Frontend

```bash
npm run dev:mock
```

Frontend will start at `http://localhost:3000`.

## Tech Stack

### Contract Layer
- Hardhat
- @fhevm/solidity ^0.9.1
- @fhevm/hardhat-plugin ^0.3.0-1
- @fhevm/mock-utils 0.3.0-3

### Frontend Layer
- React + Vite
- Tailwind CSS
- @zama-fhe/relayer-sdk 0.3.0-5
- @fhevm/mock-utils 0.3.0-1
- ethers.js ^6.15.0

## Features

- Privacy-preserving challenge tracking using fully homomorphic encryption
- Daily progress recording with encrypted data storage
- Achievement badges and rewards
- Community leaderboard
- Sepolia testnet deployment ready

## Deployment

- **Contract Address (Sepolia)**: `0xe3cC965a7E35426eeF4aE3D8187C56614b2A57D4`
- **Frontend**: Deployed on Vercel at https://veganweek.vercel.app

## License

MIT
