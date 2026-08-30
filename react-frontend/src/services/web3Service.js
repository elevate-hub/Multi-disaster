import Web3 from 'web3';

// Contract ABI for ReliefFund.sol - adjust based on your actual contract
const CONTRACT_ABI = [
  {
    inputs: [
      { name: 'region', type: 'string' },
      { name: 'disasterType', type: 'string' },
      { name: 'riskScore', type: 'uint256' },
      { name: 'severity', type: 'uint256' },
      { name: 'fundAmount', type: 'uint256' },
      { name: 'recipient', type: 'address' },
    ],
    name: 'triggerAid',
    outputs: [{ type: 'bool' }],
    type: 'function',
    stateMutability: 'nonpayable',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'region', type: 'string' },
      { indexed: true, name: 'disasterType', type: 'string' },
      { indexed: false, name: 'riskScore', type: 'uint256' },
      { indexed: false, name: 'severity', type: 'uint256' },
      { indexed: false, name: 'fundAmount', type: 'uint256' },
      { indexed: true, name: 'recipient', type: 'address' },
    ],
    name: 'DisasterAidTriggered',
    type: 'event',
  },
  {
    inputs: [{ name: '', type: 'address' }],
    name: 'roles',
    outputs: [{ type: 'string' }],
    type: 'function',
    stateMutability: 'view',
  },
];

let web3 = null;
let signer = null;
let contract = null;
let contractRegistry = null;

const CHAIN_ID = parseInt(import.meta.env.VITE_CHAIN_ID || '80001', 10);
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const REGISTRY_ADDRESS = import.meta.env.VITE_CONTRACT_REGISTRY_ADDRESS;

export const initializeWeb3 = async () => {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask not installed');
    }

    web3 = new Web3(window.ethereum);
    const accounts = await web3.eth.getAccounts();
    signer = accounts[0];
    
    if (CONTRACT_ADDRESS) {
      contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
    }
    
    if (REGISTRY_ADDRESS) {
      contractRegistry = new web3.eth.Contract(CONTRACT_ABI, REGISTRY_ADDRESS);
    }

    return { provider: web3.currentProvider, signer };
  } catch (error) {
    console.error('Web3 initialization failed:', error);
    throw error;
  }
};

export const connectWallet = async () => {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed. Please install it to continue.');
    }

    // Request accounts
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    });

    if (!accounts.length) {
      throw new Error('No accounts returned from MetaMask');
    }

    // Check network
    const chainId = await window.ethereum.request({
      method: 'eth_chainId',
    });

    const currentChainId = parseInt(chainId, 16);
    if (currentChainId !== CHAIN_ID) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x' + CHAIN_ID.toString(16) }],
        });
      } catch (err) {
        if (err.code === 4902) {
          // Chain not added, ignore for now
          console.warn(`Please add chain ${CHAIN_ID} to MetaMask`);
        }
      }
    }

    // Initialize Web3
    await initializeWeb3();

    const account = accounts[0];
    const role = await getUserRole(account);

    return {
      account,
      role: role || 'Citizen',
      chainId: currentChainId,
    };
  } catch (error) {
    console.error('Wallet connection failed:', error);
    throw error;
  }
};

export const getUserRole = async (address) => {
  try {
    if (!contractRegistry || !address) {
      return 'Citizen';
    }

    const role = await contractRegistry.methods.roles(address).call();
    const roleMap = {
      Citizen: 'Citizen',
      Officer: 'Disaster Management Officer',
      NGO: 'NGO Administrator',
      Admin: 'System Administrator',
    };

    return roleMap[role] || 'Citizen';
  } catch (error) {
    console.error('Error fetching user role:', error);
    return 'Citizen';
  }
};

export const triggerAid = async (region, disasterType, riskScore, severity, fundAmount, recipient) => {
  try {
    if (!contract) {
      throw new Error('Contract not initialized');
    }

    const receipt = await contract.methods.triggerAid(
      region, disasterType, riskScore, severity, fundAmount.toString(), recipient
    ).send({ from: signer });
    return {
      transactionHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      status: receipt.status ? 'success' : 'failed',
    };
  } catch (error) {
    console.error('Aid trigger failed:', error);
    throw error;
  }
};

export const listenToAidEvents = (callback) => {
  try {
    if (!contract) {
      console.warn('Contract not initialized for event listening');
      return null;
    }

    const listener = (error, event) => {
      if (error) return;
      const values = event.returnValues;
      callback({
        region: values.region,
        disasterType: values.disasterType,
        riskScore: values.riskScore,
        severity: values.severity,
        fundAmount: values.fundAmount,
        recipient: values.recipient,
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber,
      });
    };

    contract.events.DisasterAidTriggered({}).on('data', (event) => listener(null, event));

    // Return unsubscribe function
    return () => {
      contract.events.DisasterAidTriggered({}).removeAllListeners();
    };
  } catch (error) {
    console.error('Event listener setup failed:', error);
    return null;
  }
};

export const getCurrentAccount = async () => {
  try {
    if (!signer) return null;
    return signer;
  } catch (error) {
    console.error('Error getting current account:', error);
    return null;
  }
};

export const getBalance = async (address) => {
  try {
    if (!web3) return null;
    const balance = await web3.eth.getBalance(address);
    return web3.utils.fromWei(balance, 'ether');
  } catch (error) {
    console.error('Error getting balance:', error);
    return null;
  }
};
