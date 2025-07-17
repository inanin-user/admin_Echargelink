import { NextResponse } from 'next/server';
import { EntrustClient } from '@/lib/entrust/client';
import { entrustConfig } from '@/lib/entrust/config';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      amount,
      currency = 'HKD',
      orderNo, // Current refund order number
      originalTransOrderNo, // Original payment transaction order number
      subMerchantNo, // Optional for sub-merchant transactions
      remark
    } = body;

    // Validate required fields
    if (!amount || !orderNo || !originalTransOrderNo) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Initialize Entrust client
    const client = new EntrustClient(entrustConfig);

    // Format the request payload according to Entrust API requirements
    const payload = {
      mer_order_no: orderNo,
      org_trans_order_no: originalTransOrderNo,
      trans_amount: amount.toString(), // Convert to string as required by Entrust
      trans_currency: currency,
      remark,
      // Include sub-merchant number if provided
      ...(subMerchantNo && { st_merchant_no: subMerchantNo })
    };

    // Send the refund request to Entrust API
    const response = await client.refund(payload);

    // Check if request was successful
    if (response.resp_code !== 'SUCCESS') {
      return NextResponse.json(
        { error: response.resp_msg || 'Refund request failed' },
        { status: 400 }
      );
    }

    // Return the successful response
    return NextResponse.json({
      success: true,
      transactionId: response.response_detail?.trans_order_no
    });
  } catch (error) {
    console.error('Error processing refund request:', error);
    return NextResponse.json(
      { error: 'Failed to process refund request' },
      { status: 500 }
    );
  }
} 