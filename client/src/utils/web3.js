import { ethers } from 'ethers';
import detectEthereumProvider from '@metamask/detect-provider';
import { CONFIG } from '../config';

export async function connectWallet() {
  const provider = await detectEthereumProvider();
  if (!provider) {
    throw new Error('MetaMask not installed');
  }

  const ethersProvider = new ethers.BrowserProvider(window.ethereum);
  await ethersProvider.send('eth_requestAccounts', []);
  const signer = await ethersProvider.getSigner();
  const address = await signer.getAddress();

  return { provider: ethersProvider, signer, address };
}

export async function switchNetwork() {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: ethers.toQuantity(CONFIG.NETWORK_ID) }]
    });
  } catch (error) {
    if (error.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: ethers.toQuantity(CONFIG.NETWORK_ID),
          chainName: CONFIG.NETWORK_NAME,
          rpcUrls: [CONFIG.RPC_URL],
          nativeCurrency: {
            name: 'MATIC',
            symbol: 'MATIC',
            decimals: 18
          }
        }]
      });
    }
  }
}

export function generateEncryptionKey() {
  const array = new Uint8Array(32);
  window.crypto.getRandomValues(array);
  return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
}