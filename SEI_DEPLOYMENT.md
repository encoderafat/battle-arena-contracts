# SEI EVM Deployment Guide

This guide covers deploying the Battle Arena contracts to SEI EVM testnet with Pyth Entropy integration.

## Prerequisites

1. SEI EVM testnet RPC configured in hardhat.config.ts
2. Wallet with SEI testnet tokens for deployment
3. Environment variables set up

## Network Configuration

The project is configured for SEI EVM with the following details:

- **Mainnet**: Chain ID 1329, RPC: https://evm-rpc.sei-apis.com
- **Testnet**: Chain ID 1328, RPC: https://evm-rpc-testnet.sei-apis.com

## Pyth Entropy Integration

### Finding the Pyth Entropy Contract Address

To find the current Pyth Entropy contract address for SEI EVM testnet:

1. Visit the [Pyth Entropy Contract Addresses](https://docs.pyth.network/entropy/contract-addresses) page
2. Look for "sei-evm-testnet" or similar entry
3. Copy the contract address

### Deployment Options

#### Option 1: Mock Randomness Provider (Testing)
For testing and development, use the mock randomness provider:

```bash
npx hardhat ignition deploy ./ignition/modules/DeploySeiArenaContracts.ts --network seiTestnet
```

#### Option 2: Pyth Entropy (Production)
For production deployment with real Pyth Entropy:

1. Update the `pythEntropyAddress` in the deployment script
2. Deploy with the Pyth Entropy flag:

```bash
npx hardhat ignition deploy ./ignition/modules/DeployArenaContracts.ts --network seiTestnet --parameters '{"usePythEntropy": true, "pythEntropyAddress": "ACTUAL_PYTH_ENTROPY_ADDRESS"}'
```

## Environment Setup

Create a `.env` file:

```
DEPLOY_WALLET_1=your_private_key_here
```

## Deployment Commands

### Deploy to SEI Testnet
```bash
# Using mock randomness (for testing)
npx hardhat ignition deploy ./ignition/modules/DeploySeiArenaContracts.ts --network seiTestnet

# Using Pyth Entropy (for production)
npx hardhat ignition deploy ./ignition/modules/DeployArenaContracts.ts --network seiTestnet --parameters '{"usePythEntropy": true, "pythEntropyAddress": "PYTH_ENTROPY_ADDRESS"}'
```

### Deploy to SEI Mainnet
```bash
npx hardhat ignition deploy ./ignition/modules/DeployArenaContracts.ts --network sei --parameters '{"usePythEntropy": true, "pythEntropyAddress": "PYTH_ENTROPY_ADDRESS"}'
```

## Testing the Deployment

After deployment, you can test the contracts:

```bash
# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test --network seiTestnet

# Verify contracts (optional)
npx hardhat verify CONTRACT_ADDRESS --network seiTestnet
```

## Contract Interactions

### Using Mock Randomness Provider

The mock provider generates randomness immediately, perfect for testing:

```javascript
// Mint an agent (randomness available immediately)
await agentFactory.mintAgent("metadata_cid", { value: await randomnessProvider.getFee() });

// Start and fight a battle
await arena.startBattle(agent1Id, tactics1, agent2Id, tactics2, { value: await randomnessProvider.getFee() });
await arena.fight(battleId, { value: await randomnessProvider.getFee() });
```

### Using Pyth Entropy

With Pyth Entropy, randomness is asynchronous:

```javascript
// Request agent mint
const tokenId = await agentFactory.requestAgentMint("metadata_cid", { value: await randomnessProvider.getFee() });

// Wait for randomness callback, then complete mint
// This typically happens in a separate transaction by the Pyth keeper
await agentFactory.completeMint(sequenceNumber);
```

## Troubleshooting

### Common Issues

1. **Insufficient Gas**: SEI EVM may require higher gas limits
2. **Randomness Fees**: Ensure sufficient SEI tokens for randomness fees
3. **Network Congestion**: Transactions may take longer during high usage

### Useful Commands

```bash
# Check network connection
npx hardhat console --network seiTestnet

# Get account balance
npx hardhat run scripts/check-balance.js --network seiTestnet

# Export ABIs
npx hardhat run scripts/exportAbis.ts --network seiTestnet
```

## Migration from Flow

This version replaces the Flow Cadence Arch dependency with Pyth Entropy, making it compatible with SEI EVM and other EVM-compatible networks. The main changes:

1. **Randomness**: Flow's `revertibleRandom()` → Pyth Entropy's asynchronous randomness
2. **Network**: Flow EVM → SEI EVM
3. **Architecture**: Synchronous → Asynchronous randomness handling