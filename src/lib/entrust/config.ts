import { EntrustConfig } from './types';

// In production, these would be loaded from environment variables
export const entrustConfig: EntrustConfig = {
  // Replace with values provided by Entrust
  appId: process.env.ENTRUST_APP_ID || 'your_app_id',
  terminalNo: process.env.ENTRUST_TERMINAL_NO || 'your_terminal_no',
  merchantNo: process.env.ENTRUST_MERCHANT_NO || 'your_merchant_no',
  privateKey: process.env.ENTRUST_PRIVATE_KEY || 'your_private_key',
  entrustPublicKey: process.env.ENTRUST_PUBLIC_KEY || 'your_entrust_public_key',
  // apiUrl: process.env.NODE_ENV === 'production'
  //   ? 'https://acq.entrust.hk/openapi/acq/service'
  //   : 'https://uat-acq.entrust.hk/openapi/acq/service',
  apiUrl: 'https://uat-acq.entrust.hk/openapi/acq/service',
  webhookUrl: process.env.ENTRUST_WEBHOOK_URL || 'https://your-domain.com/api/entrust/webhook'
}; 