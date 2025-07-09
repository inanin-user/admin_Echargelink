import QuotationDetailComponent from "@/components/quotations/quotationDetail/QuotationDetailComponent";
import { connectMongoDB } from "@/lib/mongodb";
import Quotations from "@/models/quotations";
import { redirect } from "next/navigation";
import React from "react";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Client from "@/models/client";

// export const revalidate = 0;
export const dynamic = "force-dynamic";
// export const fetchCache = "force-no-store";

const page = async ({
  params,
}: {
  params: {
    quotationId: string;
  };
}) => {
  await connectMongoDB();

  if (!mongoose.isValidObjectId(params.quotationId)) {
    redirect("/quotations");
  }

  const quotation = await Quotations.findById(params.quotationId);

  if (!quotation) {
    redirect("/quotations");
  }

  const currentUser = await getCurrentUser();
  const client = await Client.findOne({ name: currentUser.client });

  return (
    <QuotationDetailComponent
      quotation={quotation}
      client={currentUser.client}
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;
