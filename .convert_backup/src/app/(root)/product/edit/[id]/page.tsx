import EditProductComponent from "@/components/Product/editProduct/EditProductComponent";
import { createFormattedWarehouse } from "@/lib/createFormattedWarehouse";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";
import React from "react";

interface EditProductPageProps {
  params: { id: string };
}

const page = async ({ params }: EditProductPageProps) => {
  const currentUser = await getCurrentUser();
  await connectMongoDB();

  const client = await Client.findOne({ name: "Alalba" });
  const formattedWarehouses = await createFormattedWarehouse();
  return (
    <EditProductComponent
      productId={params.id}
      useWarehouseInventory={client.useWarehouseInventory}
      formattedWarehouses={formattedWarehouses}
    />
  );
};

export default page;
