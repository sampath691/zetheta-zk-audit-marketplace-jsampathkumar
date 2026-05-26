import React, { createContext, useContext, useState, useEffect } from 'react';
import Web3 from 'web3';

declare global {
  interface Window {
    ethereum?: any;
  }
}

interface Web3ContextType {
  account: string | null;
  web3: Web3 | null;
  connect: () => Promise<void>;
  isConnecting: boolean;
}

const Web3Context = createContext<Web3ContextType>({
  account: null,
  web3: null,
  connect: async () => {},
  isConnecting: false,
});

export const useWeb3 = () => useContext(Web3Context);

export const Web3Provider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Check if MetaMask is installed
    if (window.ethereum) {
      // Initialize Web3.js with the injected MetaMask provider
      const web3Instance = new Web3(window.ethereum);
      setWeb3(web3Instance);
      
      // Check if already connected
      web3Instance.eth.getAccounts().then(accounts => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      });

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          setAccount(null);
        }
      });
    }
  }, []);

  const connect = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask to use this application.");
      return;
    }
    try {
      setIsConnecting(true);
      // Request account access from MetaMask
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);
    } catch (err) {
      console.error("User denied account access", err);
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Web3Context.Provider value={{ account, web3, connect, isConnecting }}>
      {children}
    </Web3Context.Provider>
  );
};
