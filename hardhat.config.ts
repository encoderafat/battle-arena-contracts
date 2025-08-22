import type { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox-viem';
import '@nomicfoundation/hardhat-verify';
import "@nomicfoundation/hardhat-chai-matchers";

require('@openzeppelin/hardhat-upgrades');
require('dotenv').config();

const config: HardhatUserConfig = {
  solidity: {
    version: '0.8.28',
    settings: {
      viaIR: true,
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  },
  networks: {
    hardhat: {  // Add this configuration
      chainId: 1337,
      allowUnlimitedContractSize: false,
    },
    sei: {
      url: 'https://evm-rpc.sei-apis.com',
      chainId: 1329,
      accounts: [process.env.DEPLOY_WALLET_1 as string],
    },
    seiTestnet: {
      url: 'https://evm-rpc-testnet.sei-apis.com',
      chainId: 1328,
      accounts: [process.env.DEPLOY_WALLET_1 as string],
    },
  },
  etherscan: {
    apiKey: {
      sei: 'abc',
      seiTestnet: 'abc',
    },
    customChains: [
      {
        network: 'sei',
        chainId: 1329,
        urls: {
          apiURL: 'https://seitrace.com/api',
          browserURL: 'https://seitrace.com/',
        },
      },
      {
        network: 'seiTestnet',
        chainId: 1328,
        urls: {
          apiURL: 'https://seitrace.com/api',
          browserURL: 'https://seitrace.com/',
        },
      },
    ],
  },
};

export default config;