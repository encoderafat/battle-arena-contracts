import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const DeployArenaContracts = buildModule("DeployArenaContracts", (m) => {
  // Use the actual deployer account instead of hardcoded address
  const deployer = m.getAccount(0);
  
  // Pyth Entropy contract address for SEI EVM testnet
  // Note: Replace with actual Pyth Entropy address when available
  // For testing, we'll deploy our mock randomness provider
  const pythEntropyAddress = m.getParameter("pythEntropyAddress", "0x0000000000000000000000000000000000000000");
  
  const itemFactory = m.contract("ItemFactory", [deployer]);
  
  // Deploy mock randomness provider for testing if no Pyth address provided
  const mockRandomnessProvider = m.contract("MockRandomnessProvider", [
    "0x1234567890123456789012345678901234567890123456789012345678901234" // Default random value
  ], {
    id: "MockRandomnessProvider"
  });
  
  // Deploy actual Pyth Entropy randomness provider if address is provided
  const pythRandomnessProvider = m.contract("PythEntropyRandomness", [
    pythEntropyAddress
  ], {
    id: "PythEntropyRandomness"
  });
  
  // Use mock for testing, but structure allows easy switching to Pyth
  const randomnessProvider = m.getParameter("usePythEntropy", false) 
    ? pythRandomnessProvider 
    : mockRandomnessProvider;

  const agentFactory = m.contract("AgentFactory", [randomnessProvider]);

  const arena = m.contract("Arena", [agentFactory, randomnessProvider]);

  return { 
    itemFactory, 
    agentFactory, 
    arena, 
    mockRandomnessProvider,
    pythRandomnessProvider,
    randomnessProvider
  };
});

export default DeployArenaContracts;
