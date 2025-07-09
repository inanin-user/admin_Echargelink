import ProductList from "@/components/Product/ProductList";
import SectionComponent from "@/components/SectionComponent";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";

const Page = async () => {
  // const currentUser = await getCurrentUser();
  await connectMongoDB();

  const client = await Client.findOne({ name: "Alalba" });

  return (
    <SectionComponent>
      <ProductList useWarehouseInventory={client.useWarehouseInventory} />
    </SectionComponent>
  );
};

export default Page;
