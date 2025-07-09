import WarehouseComponent from "@/components/warehouse/WarehouseComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";
import { BackendUser } from "../../../../types/accounts";

const page = async () => {
  const currentUser: BackendUser = await getCurrentUser();
  await connectMongoDB();
  const client: {
    name: string;
    useWarehouseInventory: boolean;
   } | null = await Client.findOne({ name: "Alalba" });

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <WarehouseComponent useWarehouseInventory={client?.useWarehouseInventory}/>
    </div>
  );
};

export default page;
