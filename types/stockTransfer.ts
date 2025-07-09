import { warehouseInventory } from "./product";

export interface StockTransfer {
  _id: string;
  username: string;
  title: string;
  sku: string;
  productId: string;
  createdAt: string;
  client: string;
  variant: string;
  transferFrom: {
    warehouseCode: string;
    quantity: number;
  };
  transferTo: {
    warehouseCode: string;
    quantity: number;
  }[];
  manageVariants: boolean;
  confirmed: boolean;
}

export interface StockTransferProduct {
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

export interface WarehouseQuantity {
  warehouseCode: string;
  quantity: number;
}
