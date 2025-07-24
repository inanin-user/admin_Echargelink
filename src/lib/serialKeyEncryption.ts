// src/lib/serialKeyEncryption.ts
import crypto from 'crypto';

// Get the encryption key from environment variables
const ENCRYPTION_KEY_HEX = process.env.SERIAL_KEY_ENCRYPTION_KEY || '';
// Convert hex string to Buffer
const ENCRYPTION_KEY = Buffer.from(ENCRYPTION_KEY_HEX, 'hex');
const ALGORITHM = 'aes-256-cbc';

// Encrypt a serial key
export function encryptSerialKey(serialKey: string): string {
  try {
    // Generate a random initialization vector
    const iv = crypto.randomBytes(16);
    
    // Create a cipher using the encryption key (now as Buffer) and iv
    const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    
    // Encrypt the serial key
    let encrypted = cipher.update(serialKey, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Return iv + encrypted data, both in hex format
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error('Error encrypting serial key:', error);
    // Return the original key if encryption fails
    return serialKey;
  }
}

// Decrypt a serial key
export function decryptSerialKey(encryptedKey: string): string {
  try {
    // Skip decryption if it doesn't look encrypted
    if (!encryptedKey.includes(':')) {
      return encryptedKey;
    }
    
    // Split the iv and encrypted data
    const [ivHex, encryptedText] = encryptedKey.split(':');
    
    // Check if the format is valid
    if (!ivHex || !encryptedText) {
      return encryptedKey; // Not in expected format, return as is
    }
    
    // Convert hex to buffers
    const iv = Buffer.from(ivHex, 'hex');
    
    // Create a decipher with the Buffer key
    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    
    // Decrypt the data
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Error decrypting serial key:', error);
    // Return the encrypted key if decryption fails
    return encryptedKey;
  }
}