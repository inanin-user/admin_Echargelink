import { 
  EntrustBaseRequest,
  EntrustConfig,
  EntrustScanPayRequest, 
  EntrustScanPayResponse,
  EntrustRefundRequest, 
  EntrustRefundResponse,
  EntrustQueryRequest, 
  EntrustQueryResponse
} from './types';
import { generateSignature, verifySignature } from '../../utils/crypto/entrust-crypto';

export class EntrustClient {
  private config: EntrustConfig;

  constructor(config: EntrustConfig) {
    this.config = config;
  }

  /**
   * Prepare common request parameters
   */
  private prepareBaseRequest(apiName: string): EntrustBaseRequest {
    return {
      api_name: apiName,
      ver: '1.0',
      format: 'json',
      app_id: this.config.appId,
      terminal_no: this.config.terminalNo,
      timestamp: this.formatTimestamp(new Date())
    };
  }

  /**
   * Format timestamp as required by Entrust API
   */
  private formatTimestamp(date: Date): string {
    return date.toISOString().replace('T', ' ').substring(0, 19);
  }

  /**
   * Send request to Entrust API with proper signature
   */
  private async sendRequest<T>(payload: any): Promise<T> {
    const payloadString = JSON.stringify(payload);
    const signature = generateSignature(payloadString, this.config.privateKey);
    
    // Remove the mock response code
    // if (this.config.privateKey === 'your_private_key') {
    //   console.log('Development mode: Returning mock response');
    //   return this.getMockResponse(payload.api_name) as T;
    // }

    const headers = {
      'Content-Type': 'application/json;charset=UTF-8',
      'Authorization': `Signature=${signature}`
    };

    try {
      console.log('Sending request to Entrust API:', {
        url: this.config.apiUrl,
        apiName: payload.api_name,
        timestamp: payload.timestamp
      });
      console.log('Request payload:', JSON.stringify(payload, null, 2));
      
      const response = await fetch(this.config.apiUrl, {
        method: 'POST',
        headers,
        body: payloadString
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API request failed with status', response.status, errorText);
        throw new Error(`API request failed with status ${response.status}: ${errorText}`);
      }

      const responseData = await response.json();
      console.log('Received response from Entrust API:', {
        apiName: payload.api_name,
        respCode: responseData.resp_code,
        respMsg: responseData.resp_msg
      });
      
      // TODO: Implement signature verification for responses if Entrust provides signatures
      
      return responseData as T;
    } catch (error) {
      console.error('Error sending request to Entrust API:', error);
      throw error;
    }
  }

  /**
   * Initiate a scan payment
   */
  async scanPay(params: Omit<EntrustScanPayRequest, keyof EntrustBaseRequest>): Promise<EntrustScanPayResponse> {
    const baseRequest = this.prepareBaseRequest('scan_pay');
    const request: EntrustScanPayRequest = {
      ...baseRequest,
      ...params,
      api_name: 'scan_pay'
    };

    return this.sendRequest<EntrustScanPayResponse>(request);
  }

  /**
   * Initiate a refund
   */
  async refund(params: Omit<EntrustRefundRequest, keyof EntrustBaseRequest>): Promise<EntrustRefundResponse> {
    const baseRequest = this.prepareBaseRequest('refund');
    const request: EntrustRefundRequest = {
      ...baseRequest,
      ...params,
      api_name: 'refund'
    };

    return this.sendRequest<EntrustRefundResponse>(request);
  }

  /**
   * Query transaction status
   */
  async queryTransaction(params: Omit<EntrustQueryRequest, keyof EntrustBaseRequest>): Promise<EntrustQueryResponse> {
    const baseRequest = this.prepareBaseRequest('trans_query');
    const request: EntrustQueryRequest = {
      ...baseRequest,
      ...params,
      api_name: 'trans_query'
    };

    return this.sendRequest<EntrustQueryResponse>(request);
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    return verifySignature(payload, signature, this.config.entrustPublicKey);
  }
} 