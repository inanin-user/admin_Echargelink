import { connectMongoDB } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import React from "react";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Client from "@/models/client";
import DeliveryNote from "@/models/deliveryNote";
import { DeliveryNote as DeliveryNoteType } from "../../../../../types/deliveryNote";
import DeliveryDetailComponent from "@/components/deliveryNote/deliveryNoteDetail/DeliveryDetailComponent";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

interface Params {
  deliveryId: string;
}

const page = async ({ params }: { params: Params }) => {
  await connectMongoDB();

  if (!mongoose.isValidObjectId(params.deliveryId)) {
    redirect("/deliverynote");
  }

  const deliveryNote = (await DeliveryNote.findById(
    params.deliveryId
  ).lean()) as DeliveryNoteType;

  if (!deliveryNote) {
    redirect("/deliverynote");
  }
  const currentUser = await getCurrentUser();
  const client = await Client.findOne({ name: currentUser.client });

  // console.log(order);
  return (
    <DeliveryDetailComponent
      deliveryNote={deliveryNote}
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;
