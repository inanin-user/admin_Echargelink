import NodeRSA from 'node-rsa';

/**
 * Generates RSA key pair for Entrust API integration
 * @returns Object containing private and public keys in PEM format
 */
export function generateEntrustKeyPair() {
  // Create a new RSA key with 2048 bits as required by Entrust
  const key = new NodeRSA({b: 2048});
  
  // Export keys in PEM format
  const privateKey = key.exportKey('private');
  const publicKey = key.exportKey('public');
  
  return {
    privateKey,
    publicKey
  };
}

/**
 * Usage example:
 * 
 * import { generateEntrustKeyPair } from './lib/entrust/key-generator';
 * 
 * const { privateKey, publicKey } = generateEntrustKeyPair();
 * console.log('Private Key:', privateKey);
 * console.log('Public Key:', publicKey);
 * 
 * // Save the private key securely, and provide the public key to Entrust
 * // Also, get the Entrust public key for verifying their responses
 */ 