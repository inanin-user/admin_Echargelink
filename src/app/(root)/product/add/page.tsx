import AddProductComponent from "@/components/Product/addProduct/AddProductComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";
import { createFormattedWarehouse } from "../../../../lib/createFormattedWarehouse";

const page = async () => {
  const currentUser = await getCurrentUser();
  await connectMongoDB();

  const client = await Client.findOne({ name: currentUser.client });
  const formattedWarehouses = await createFormattedWarehouse();

  return (
    <AddProductComponent
      useWarehouseInventory={client.useWarehouseInventory}
      formattedWarehouses={formattedWarehouses}
    />
  );
};

export default page;
