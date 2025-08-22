import { expect } from "chai";
import { ethers } from "hardhat";
import { Contract } from "ethers";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("SEI Migration Integration Test", function () {
    let agentFactory: any;
    let arena: any;
    let mockRandomnessProvider: any;
    let owner: HardhatEthersSigner;
    let user1: HardhatEthersSigner;
    let user2: HardhatEthersSigner;

    beforeEach(async function () {
        [owner, user1, user2] = await ethers.getSigners();

        // Deploy MockRandomnessProvider
        const MockRandomnessProviderFactory = await ethers.getContractFactory("MockRandomnessProvider");
        mockRandomnessProvider = await MockRandomnessProviderFactory.deploy(
            "0x1234567890123456789012345678901234567890123456789012345678901234"
        );
        await mockRandomnessProvider.waitForDeployment();

        // Deploy AgentFactory
        const AgentFactoryFactory = await ethers.getContractFactory("AgentFactory");
        agentFactory = await AgentFactoryFactory.deploy(await mockRandomnessProvider.getAddress());
        await agentFactory.waitForDeployment();

        // Deploy Arena
        const ArenaFactory = await ethers.getContractFactory("Arena");
        arena = await ArenaFactory.deploy(
            await agentFactory.getAddress(), 
            await mockRandomnessProvider.getAddress()
        );
        await arena.waitForDeployment();

        // Set Arena contract in AgentFactory
        await agentFactory.setArenaContract(await arena.getAddress());
    });

    it("Should deploy all contracts successfully", async function () {
        expect(await agentFactory.getAddress()).to.not.equal("0x0000000000000000000000000000000000000000");
        expect(await arena.getAddress()).to.not.equal("0x0000000000000000000000000000000000000000");
        expect(await mockRandomnessProvider.getAddress()).to.not.equal("0x0000000000000000000000000000000000000000");
    });

    it("Should mint an agent with the new randomness system", async function () {
        const fee = await mockRandomnessProvider.getFee();
        
        const tx = await agentFactory.connect(user1).mintAgent("TestCID", { value: fee });
        await expect(tx).to.emit(agentFactory, "AgentMinted");
        
        const agent = await agentFactory.getAgent(1);
        expect(Number(agent.id)).to.equal(1);
        expect(Number(agent.level)).to.equal(1);
    });

    it("Should start a battle with the new randomness system", async function () {
        const fee = await mockRandomnessProvider.getFee();
        
        // Mint two agents
        await agentFactory.connect(user1).mintAgent("Agent1", { value: fee });
        await agentFactory.connect(user2).mintAgent("Agent2", { value: fee });
        
        const tactics1 = {
            aggressiveness: 50,
            strategy: 0, // Balanced
            riskTolerance: 30
        };
        
        const tactics2 = {
            aggressiveness: 70,
            strategy: 1, // Berserker
            riskTolerance: 80
        };
        
        const tx = await arena.connect(user1).startBattle(1, tactics1, 2, tactics2, { value: fee });
        await expect(tx).to.emit(arena, "BattleStarted");
        
        const battleCount = await arena.getBattleCount();
        expect(Number(battleCount)).to.equal(1);
    });

    it("Should complete a full battle flow", async function () {
        const fee = await mockRandomnessProvider.getFee();
        
        // Mint two agents
        await agentFactory.connect(user1).mintAgent("Agent1", { value: fee });
        await agentFactory.connect(user2).mintAgent("Agent2", { value: fee });
        
        const tactics1 = { aggressiveness: 50, strategy: 0, riskTolerance: 30 };
        const tactics2 = { aggressiveness: 70, strategy: 1, riskTolerance: 80 };
        
        // Start battle
        await arena.connect(user1).startBattle(1, tactics1, 2, tactics2, { value: fee });
        
        // Fight battle
        const fightTx = await arena.connect(user1).fight(0, { value: fee });
        await expect(fightTx).to.emit(arena, "BattleFinished");
        
        // Check battle result
        const battle = await arena.getBattle(0);
        expect(Number(battle.status)).to.equal(1); // BattleStatus.Finished
        expect(Number(battle.winner)).to.be.oneOf([1, 2]);
    });
});