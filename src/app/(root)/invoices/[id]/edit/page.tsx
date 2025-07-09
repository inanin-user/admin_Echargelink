import EditInvoiceComponent from "@/components/invoices/edit/EditInvoiceComponent";
import { connectMongoDB } from "@/lib/mongodb";
import Invoice from "@/models/invoice";
import mongoose from "mongoose";
import { redirect } from "next/navigation";
import React from "react";
import { InvoiceType } from "../../../../../../types/invoice";
import Client from "@/models/client";
import { getCurrentUser } from "@/lib/getCurrentUser";

const page = async ({
  params,
}: {
  params: {
    id: string;
  };
}) => {
  await connectMongoDB();

  if (!mongoose.isValidObjectId(params.id)) {
    redirect("/invoices");
  }

  const invoice = (await Invoice.findById(params.id).lean()) as InvoiceType;

  if (!invoice) {
    redirect("/invoices");
  }

  const currentUser = await getCurrentUser();
  await connectMongoDB();

  const client = await Client.findOne({ name: currentUser.client });

  return (
    <EditInvoiceComponent
      invoice={invoice}
      useWarehouseInventory={client.useWarewhouseInventory}
    />
  );
};

export default page;
