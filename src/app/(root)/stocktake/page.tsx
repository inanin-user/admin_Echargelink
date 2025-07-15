import StockTakeComponent from "@/components/stocktake/StockTakeComponent";
import { connectMongoDB } from "@/lib/mongodb";
import React from "react";

const page = async () => {
  await connectMongoDB();

  return <StockTakeComponent useWarehouseInventory={false} />;
};

export default page;
