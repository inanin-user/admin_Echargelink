import StockTakeComponent from "@/components/stocktake/StockTakeComponent";

const page = async () => {
  return <StockTakeComponent useWarehouseInventory={false} />;
};

export default page;
