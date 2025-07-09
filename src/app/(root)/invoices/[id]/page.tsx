import InvoiceDetailComponent from '@/components/invoices/invoiceDetail/InvoiceDetailComponent';
import { getCurrentUser } from '@/lib/getCurrentUser';
import { connectMongoDB } from '@/lib/mongodb';
import Invoice from '@/models/invoice';
import mongoose from 'mongoose';
import { redirect } from 'next/navigation';
import React from 'react'
import { InvoiceType } from '../../../../../types/invoice';

export const dynamic = "force-dynamic";

const page = async ({
  params
}: {
  params: {
    id: string
  }
}) => {
  await connectMongoDB()

  if (!mongoose.isValidObjectId(params.id)) {
    redirect("/invoices");
  }

  const invoice = await Invoice.findById(params.id).lean() as InvoiceType;

  if (!invoice) {
    redirect("/invoices");
  }

  const currentUser = await getCurrentUser()

  return (
    <InvoiceDetailComponent invoice={invoice} client={currentUser.client}/>
  )
}

export default page