import { NextResponse } from 'next/server';
import { connectMongoDB } from '../../../../../lib/mongodb'
import Attachment from '../../../../../models/attachment';

export async function GET(request, { params }) {
  const { employeeId } = params;

  try {
    console.log('Connecting to database...');
    await connectMongoDB();
    console.log('Connected to database');

    console.log('Fetching attachments for employeeId:', employeeId);
    const attachments = await Attachment.find({ employeeId });
    console.log('Fetched attachments:', attachments);

    return NextResponse.json(attachments);
  } catch (error) {
    console.error('Error fetching attachments:', error);
    return NextResponse.json({ error: 'Error fetching attachments', details: error.message }, { status: 500 });
  }
}