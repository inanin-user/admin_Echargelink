import Warehouses from "../models/warehouse";
import { connectMongoDB } from "./mongodb";
import { getCurrentUser } from "./getCurrentUser";
export async function createFormattedWarehouse() {
  const currentUser = await getCurrentUser();
  await connectMongoDB();
  const warehouses = await Warehouses.find({ client: currentUser.client });

  const formattedWarehouses = warehouses.map((warehouse) => ({
    warehouseCode: warehouse.code,
    inventory: 0,
    inStock: true,
  }));

  return formattedWarehouses;
}
