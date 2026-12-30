import AddProductComponent from "@/components/Product/addProduct/AddProductComponent";
import { connectMongoDB } from "@/lib/mongodb";
import { createFormattedWarehouse } from "../../../../lib/createFormattedWarehouse";

const page = async () => {
  // const currentUser = await getCurrentUser();
  await connectMongoDB();

  // const client = await Client.findOne({ name: currentUser.client });
  const formattedWarehouses = await createFormattedWarehouse();

  return (
    <AddProductComponent
      useWarehouseInventory={false}
      formattedWarehouses={formattedWarehouses}
    />
  );
};

export default page;
