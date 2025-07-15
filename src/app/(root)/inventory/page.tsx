import InventoryComponent from "@/components/inventory/InventoryComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";
import React from "react";

const page = async () => {
  // const currentUser = await getCurrentUser();
  await connectMongoDB();

  return <InventoryComponent useWarehouseInventory={false} />;
};

export default page;
