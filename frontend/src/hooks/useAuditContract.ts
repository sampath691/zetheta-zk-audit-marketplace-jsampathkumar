import { useWeb3 } from '../context/Web3Context';
import { useCallback } from 'react';

// The ABI (Application Binary Interface) defines the functions available in the smart contract.
// You would normally import this from your Hardhat build artifacts (e.g., `import AuditMarketplaceABI from '../../blockchain/artifacts/contracts/AuditMarketplace.sol/AuditMarketplace.json'`)
// Here is a partial ABI for demonstration purposes:
const CONTRACT_ABI = [
  {
    "inputs": [{"internalType": "uint256","name": "_serviceId","type": "uint256"}],
    "name": "requestAudit",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "serviceCounter",
    "outputs": [{"internalType": "uint256","name": "","type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256","name": "","type": "uint256"}],
    "name": "services",
    "outputs": [
      {"internalType": "uint256","name": "id","type": "uint256"},
      {"internalType": "address","name": "auditor","type": "address"},
      {"internalType": "uint256","name": "price","type": "uint256"},
      {"internalType": "string","name": "descriptionCID","type": "string"},
      {"internalType": "bool","name": "active","type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

// Replace with your deployed contract address
const CONTRACT_ADDRESS = "0xYourDeployedContractAddressHere";

export const useAuditContract = () => {
  const { web3, account } = useWeb3();

  // Helper function to get the contract instance
  const getContract = useCallback(() => {
    if (!web3) throw new Error("Web3 not initialized");
    // Initialize the contract instance with Web3.js
    return new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
  }, [web3]);

  /**
   * READING FROM THE BLOCKCHAIN
   * Uses `.call()` which is free and doesn't require a transaction.
   */
  const getServiceCount = async (): Promise<number> => {
    try {
      const contract = getContract();
      // call() executes the function locally on the node without sending a transaction
      const count = await contract.methods.serviceCounter().call();
      return Number(count);
    } catch (error) {
      console.error("Error reading data:", error);
      throw error;
    }
  };

  /**
   * READING COMPLEX DATA
   * Fetching a struct from the mapping
   */
  const getServiceDetails = async (serviceId: number) => {
    try {
      const contract = getContract();
      const service: any = await contract.methods.services(serviceId).call();
      return {
        id: Number(service.id),
        auditor: service.auditor,
        price: web3?.utils.fromWei(service.price, 'ether'), // Convert Wei to Ether string
        descriptionCID: service.descriptionCID,
        active: service.active
      };
    } catch (error) {
      console.error("Error fetching service:", error);
      throw error;
    }
  };

  /**
   * SENDING A TRANSACTION (WRITING TO THE BLOCKCHAIN)
   * Uses `.send()` which requires gas, MetaMask approval, and changes blockchain state.
   */
  const requestAuditTransaction = async (serviceId: number, priceInEther: string) => {
    if (!account) throw new Error("Wallet not connected");
    if (!web3) throw new Error("Web3 not initialized");
    
    try {
      const contract = getContract();
      // Convert Ether amount to Wei using Web3 utils
      const valueInWei = web3.utils.toWei(priceInEther, 'ether');

      // .send() triggers the MetaMask popup
      const receipt = await contract.methods.requestAudit(serviceId).send({
        from: account,      // The connected user's address
        value: valueInWei,  // The ETH amount to send (Escrow)
        // Optional parameters:
        // gas: '3000000',
        // maxPriorityFeePerGas: null,
        // maxFeePerGas: null, 
      });

      console.log("Transaction successful!", receipt.transactionHash);
      return receipt;
    } catch (error) {
      console.error("Transaction failed:", error);
      throw error;
    }
  };

  return {
    getServiceCount,
    getServiceDetails,
    requestAuditTransaction
  };
};
