import OrderDetailComponent from "@/components/orders/orderDetail/OrderDetailComponent";
import { connectMongoDB } from "@/lib/mongodb";
import Orders from "@/models/orders";
import { redirect } from "next/navigation";
import React from "react";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Client from "@/models/client";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

interface Params {
  orderId: string;
}

const page = async ({ params }: { params: Params }) => {
  await connectMongoDB();

  if (!mongoose.isValidObjectId(params.orderId)) {
    redirect("/orders");
  }

  const order = await Orders.findById(params.orderId);

  if (!order) {
    redirect("/orders");
  }
  const currentUser = await getCurrentUser();
  const client = await Client.findOne({ name: currentUser.client });

  // console.log(order);
  return (
    <OrderDetailComponent
      order={order}
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;
