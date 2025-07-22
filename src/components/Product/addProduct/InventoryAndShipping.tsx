import { Switch } from "@/components/ui/switch";
import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { warehouseInventory } from "../../../../types/product";

interface InventoryAndShippingProps {
  trackInventory: boolean;
  setTrackInventory: React.Dispatch<React.SetStateAction<boolean>>;
  inStock: boolean;
  setInStock: React.Dispatch<React.SetStateAction<boolean>>;
  inventory: number;
  setInventory: React.Dispatch<React.SetStateAction<number>>;
  sku: string;
  setSku: React.Dispatch<React.SetStateAction<string>>;
  useWarehouseInventory: boolean;
  warehousesInventory: warehouseInventory[];
  setWarehousesInventory: React.Dispatch<
    React.SetStateAction<warehouseInventory[]>
  >;
}

const WarehouseInventoryComponent = ({
  warehousesInventory,
  setWarehousesInventory,
  sku,
  setSku,
  trackInventory,
}: {
  warehousesInventory: warehouseInventory[];
  setWarehousesInventory: React.Dispatch<
    React.SetStateAction<warehouseInventory[]>
  >;
  sku: string;
  setSku: React.Dispatch<React.SetStateAction<string>>;
  trackInventory: boolean;
}) => {
  const handleInventoryChange = (
    warehouseCode: string,
    newInventory: number
  ) => {
    setWarehousesInventory((prev) =>
      prev.map((warehouse) =>
        warehouse.warehouseCode === warehouseCode
          ? { ...warehouse, inventory: newInventory }
          : warehouse
      )
    );
  };

  const handleStockChange = (warehouseCode: string, status: boolean) => {
    setWarehousesInventory((prev) =>
      prev.map((warehouse) =>
        warehouse.warehouseCode === warehouseCode
          ? { ...warehouse, inStock: status }
          : warehouse
      )
    );
  };

  return (
    <div className="flex gap-16">
      <div>
        <h3 className="mt-10 mb-4">Warehouse Inventory</h3>
        <div className="flex flex-col gap-3">
          {warehousesInventory.map((warehouse) => (
            <div className="flex item-center" key={warehouse.warehouseCode}>
              <h4 className="mt-2 w-[100px]">{warehouse.warehouseCode}</h4>
              {trackInventory ? (
                <Input
                  value={warehouse.inventory}
                  className="w-[180px]"
                  type="number"
                  min={0}
                  onChange={(e) =>
                    handleInventoryChange(
                      warehouse.warehouseCode,
                      parseInt(e.target.value)
                    )
                  }
                />
              ) : (
                <Select
                  onValueChange={(value) =>
                    handleStockChange(
                      warehouse.warehouseCode,
                      value === "in_stock"
                    )
                  }
                  value={warehouse.inStock ? "in_stock" : "out_of_stock"}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select stock status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_stock">In stock</SelectItem>
                    <SelectItem value="out_of_stock">Out of stock</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mt-10 mb-4">SKU</h3>
        <Input value={sku} onChange={(e) => setSku(e.target.value)} />
      </div>
    </div>
  );
};

const InventoryAndShipping: React.FC<InventoryAndShippingProps> = ({
  trackInventory,
  setTrackInventory,
  inStock,
  setInStock,
  inventory,
  setInventory,
  sku,
  setSku,
  useWarehouseInventory,
  warehousesInventory,
  setWarehousesInventory,
}) => {
  const handleStockChange = (value: string) => {
    setInStock(value === "in_stock");
  };

  return (
    <div className="mt-10 bg-white rounded-lg py-8">
      <h2 className="text-xl font-semibold px-8 pb-5">
        Inventory and shipping
      </h2>
      <div className="px-8 flex gap-2 pb-5">
        <Switch
          checked={trackInventory}
          onCheckedChange={() => setTrackInventory((prev) => !prev)}
        />
        <label>Track Inventory</label>
      </div>
      <hr />
      {!trackInventory && (
        <div className="px-8 flex gap-8">
          {useWarehouseInventory ? (
            <WarehouseInventoryComponent
              sku={sku}
              setSku={setSku}
              warehousesInventory={warehousesInventory}
              setWarehousesInventory={setWarehousesInventory}
              trackInventory={trackInventory}
            />
          ) : (
            <>
              <div>
                <h3 className="mt-10 mb-4">Stock Status</h3>

                <Select
                  onValueChange={handleStockChange}
                  value={inStock ? "in_stock" : "out_of_stock"}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select stock status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_stock">In stock</SelectItem>
                    <SelectItem value="out_of_stock">Out of stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <h3 className="mt-10 mb-4">SKU</h3>
                <Input value={sku} onChange={(e) => setSku(e.target.value)} />
              </div>
            </>
          )}
        </div>
      )}
      {trackInventory && (
        <div className="px-8 flex gap-8">
          {useWarehouseInventory ? (
            <WarehouseInventoryComponent
              sku={sku}
              setSku={setSku}
              warehousesInventory={warehousesInventory}
              setWarehousesInventory={setWarehousesInventory}
              trackInventory={trackInventory}
            />
          ) : (
            <>
              <div>
                <h3 className="mt-10 mb-4">Inventory</h3>
                <Input
                  value={inventory}
                  className="w-[180px]"
                  type="number"
                  min={0}
                  onChange={(e) => setInventory(parseInt(e.target.value))}
                />
              </div>
              <div>
                <h3 className="mt-10 mb-4">SKU</h3>
                <Input value={sku} onChange={(e) => setSku(e.target.value)} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default InventoryAndShipping;
