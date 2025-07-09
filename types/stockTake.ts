import { warehouseInventory } from "./product";

export interface StockTake {
  _id: string;
  username: string;
  description?: string;
  title: string;
  sku: string;
  productId: string;
  createdAt: string;
  client: string;
  variant: string;
  initialQuantity?: number
  quantity?: number;
  initialWarehouseQuantity?: {
    warehouseCode: string
    quantity: number
  }[],
  warehouseQuantity?: {
    warehouseCode: string
    quantity: number
  }[],

  useWarehouseInventory: boolean
}

export interface StockTakeProduct {
  id: string;
  price: number;
  title: string;
  quantity: number;
  image: string;
  warehouseQuantity: {
    warehouseCode: string;
    quantity: number;
  }[];
  options: {
    optionName: string;
    optionValue: string;
  }[];
  warehouseInventory: warehouseInventory[] | undefined;
  manageVariants: boolean;
  trackInventory: boolean;
  inventory: number;
  variantTrackInventory: boolean;
  sku: string;
}
