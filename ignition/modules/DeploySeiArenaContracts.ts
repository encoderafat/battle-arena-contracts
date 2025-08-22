import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const DeploySeiArenaContracts = buildModule("DeploySeiArenaContracts", (m) => {
  // Use the actual deployer account instead of hardcoded address
  const deployer = m.getAccount(0);
  console.log(deployer);
  
  // Pyth Entropy contract address for SEI EVM testnet
  // TODO: Replace with actual Pyth Entropy address when confirmed
  // Based on patterns from other networks, it should be available
  const pythEntropyAddress = "0x36825bf3fbdf5a29e2d5148bfe7dcf7b5639e320"; // Placeholder
  
  const itemFactory = m.contract("ItemFactory", [deployer]);
  
  // For now, deploy the mock randomness provider for testing
  // Once Pyth Entropy address is confirmed, switch to PythEntropyRandomness
  const randomnessProvider = m.contract("MockRandomnessProvider", [
    "0x1234567890123456789012345678901234567890123456789012345678901234" // Default random value
  ]);

  const agentFactory = m.contract("AgentFactory", [randomnessProvider]);

  const arena = m.contract("Arena", [agentFactory, randomnessProvider]);

  return { 
    itemFactory, 
    agentFactory, 
    arena, 
    randomnessProvider
  };
});

export default DeploySeiArenaContracts;