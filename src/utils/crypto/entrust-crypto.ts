import NodeRSA from 'node-rsa';
import CryptoJS from 'crypto-js';

/**
 * Generates signature for Entrust API requests using SHA256withRSA algorithm
 * @param payload - JSON payload to sign
 * @param privateKey - RSA private key (PEM format)
 * @returns The Base64 encoded signature
 */
export function generateSignature(payload: string, privateKey: string): string {
  try {
    // Remove the placeholder key check
    // if (privateKey === 'your_private_key') {
    //   console.warn('Using placeholder private key - signature will not be valid');
    //   return 'TEST_SIGNATURE_PLACEHOLDER';
    // }
    
    // Real implementation for actual keys
    const key = new NodeRSA();
    key.importKey(privateKey, 'private');
    key.setOptions({ signingScheme: 'pkcs1-sha256' });
    
    const signature = key.sign(Buffer.from(payload));
    return signature.toString('base64');
  } catch (error) {
    console.error('Error generating signature:', error);
    throw new Error('Failed to generate signature');
  }
}

/**
 * Verifies signature for Entrust API responses
 * @param payload - JSON payload that was signed
 * @param signature - Base64 encoded signature
 * @param publicKey - Entrust public key (PEM format)
 * @returns boolean indicating signature validity
 */
export function verifySignature(payload: string, signature: string, publicKey: string): boolean {
  try {
    const key = new NodeRSA(publicKey, 'pkcs8');
    key.setOptions({ signingScheme: 'pkcs1-sha256' });
    
    return key.verify(
      Buffer.from(payload),
      Buffer.from(signature, 'base64')
    );
  } catch (error) {
    console.error('Error verifying signature:', error);
    return false;
  }
}

/**
 * Encrypt sensitive data using RSA (used for passwords, etc.)
 * If isPassword is true, applies MD5 hash before encrypting
 * @param data - Data to encrypt
 * @param publicKey - Public key to encrypt with (PEM format)
 * @param isPassword - If true, applies MD5 hash before encrypting
 * @returns Base64 encoded encrypted data
 */
export function encryptData(data: string, publicKey: string, isPassword: boolean = false): string {
  try {
    const key = new NodeRSA(publicKey, 'pkcs8');
    key.setOptions({
      encryptionScheme: 'pkcs1' // Use PKCS1 padding
    });
    
    // Apply MD5 for passwords
    let processedData = data;
    if (isPassword) {
      processedData = CryptoJS.MD5(data).toString();
    }
    
    // Encrypt the data
    const encrypted = key.encrypt(processedData, 'base64');
    return encrypted;
  } catch (error) {
    console.error('Error encrypting data:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt data received from Entrust
 * @param encryptedData - Base64 encoded encrypted data
 * @param privateKey - Private key to decrypt with (PEM format)
 * @returns Decrypted data
 */
export function decryptData(encryptedData: string, privateKey: string): string {
  try {
    const key = new NodeRSA();
    key.importKey(privateKey, 'private');
    key.setOptions({
      encryptionScheme: 'pkcs1' // Use PKCS1 padding
    });
    
    // Decrypt the data
    return key.decrypt(Buffer.from(encryptedData, 'base64'), 'utf8');
  } catch (error) {
    console.error('Error decrypting data:', error);
    throw new Error('Failed to decrypt data');
  }
} 