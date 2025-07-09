import AddDeliveryNoteComponent from "@/components/deliveryNote/add/AddDeliveryNoteComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";
import React from "react";

const page = async () => {
  const currentUser = await getCurrentUser();
  await connectMongoDB();

  const client = await Client.findOne({ name: currentUser.client });
  return (
    <AddDeliveryNoteComponent
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;
