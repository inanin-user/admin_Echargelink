import InventoryComponent from "@/components/inventory/InventoryComponent";
import React from "react";

const page = async () => {
  return <InventoryComponent useWarehouseInventory={false} />;
};

export default page;
