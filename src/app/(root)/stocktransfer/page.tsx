import StockTransferComponent from "@/components/stocktransfer/StockTransferComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";
import React from "react";
import { IoWarningOutline } from "react-icons/io5";

const page = async () => {
  const currentUser = await getCurrentUser();
  await connectMongoDB();

  const client = await Client.findOne({ name: currentUser.client });
  return client.useWarehouseInventory ? (
    <StockTransferComponent
      useWarehouseInventory={client.useWarehouseInventory}
    />
  ) : (
    <div className="flex items-center flex-col justify-center h-[calc(100vh)] gap-10">
      <IoWarningOutline className="text-[200px]" />
      <p className="text-3xl">To use stock transfer function, please enable warehouse inventory</p>
    </div>
  );
};

export default page;
