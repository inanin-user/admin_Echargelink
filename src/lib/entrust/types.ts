export type EntrustPaymentType = 
  | 'YSF_QR' // UnionPay QR
  | 'ALI_QR' // Alipay QR
  | 'WX_QR'  // WeChat QR
  | 'UP_OP'  // UnionPay online payment
  | 'ALI_H5' // Alipay H5
  | 'WX_H5';  // WeChat H5

export type EntrustCurrency = 'HKD' | 'CNY' | 'USD' | string;

export type EntrustDeviceType = 'web' | 'wap' | 'mobile';

export type EntrustLanguage = 'en' | 'zh-CN' | 'zh-HK';

export type EntrustTransactionStatus = 'SUCC' | 'FAIL' | 'PROCESS';

export interface EntrustBaseRequest {
  api_name: string;
  ver: string;
  format: 'json';
  app_id: string;
  terminal_no: string;
  device_type?: EntrustDeviceType;
  device_info?: string;
  lang?: EntrustLanguage;
  timestamp: string;
}

export interface EntrustScanPayRequest extends EntrustBaseRequest {
  api_name: 'scan_pay';
  st_merchant_no?: string;
  mer_order_no: string;
  trans_amount: string;
  trans_currency: EntrustCurrency;
  pay_type: EntrustPaymentType;
  return_url?: string;
  goods_name: string;
  goods_desc: string;
  remark?: string;
}

export interface EntrustRefundRequest extends EntrustBaseRequest {
  api_name: 'refund';
  st_merchant_no?: string;
  mer_order_no: string;
  org_trans_order_no: string;
  trans_amount: string;
  trans_currency: EntrustCurrency;
  remark?: string;
}

export interface EntrustQueryRequest extends EntrustBaseRequest {
  api_name: 'trans_query';
  trans_order_no?: string;
  mer_order_no?: string;
  st_merchant_no?: string;
}

export interface EntrustBaseResponse {
  api_name: string;
  resp_code: string;
  resp_msg?: string;
  response_detail?: any;
}

export interface EntrustScanPayResponseDetail {
  trans_order_no: string;
  pay_type: EntrustPaymentType;
  code_url: string; // QR code URL or payment page URL
}

export interface EntrustScanPayResponse extends EntrustBaseResponse {
  response_detail?: EntrustScanPayResponseDetail;
}

export interface EntrustRefundResponseDetail {
  trans_order_no: string;
}

export interface EntrustRefundResponse extends EntrustBaseResponse {
  response_detail?: EntrustRefundResponseDetail;
}

export interface EntrustQueryResponseDetail {
  trans_order_no: string;
  org_trans_order_no?: string;
  mer_order_no: string;
  trans_type: string;
  trans_time: string;
  busi_date?: string;
  trans_status: EntrustTransactionStatus;
  return_code: string;
  return_desc?: string;
  trans_amount: string;
  trans_currency: EntrustCurrency;
  pay_type?: EntrustPaymentType;
  goods_name?: string;
  goods_desc?: string;
  remark?: string;
}

export interface EntrustQueryResponse extends EntrustBaseResponse {
  response_detail?: EntrustQueryResponseDetail;
}

export interface EntrustWebhookRequest {
  api_name: 'transaction_advice';
  push_dest_term_no?: string;
  ver: string;
  timestamp: string;
  trans_order_no: string;
  org_trans_order_no?: string;
  merchant_no: string;
  mer_order_no: string;
  trans_type: string;
  trans_time: string;
  busi_date: string;
  trans_status: EntrustTransactionStatus;
  return_code: string;
  return_desc?: string;
  trans_amount: string;
  trans_currency: EntrustCurrency;
  pay_type?: EntrustPaymentType;
  goods_name?: string;
  goods_desc?: string;
  remark?: string;
}

export interface EntrustConfig {
  appId: string;
  terminalNo: string;
  merchantNo?: string;
  privateKey: string;
  entrustPublicKey: string;
  apiUrl: string;
  webhookUrl?: string;
} 