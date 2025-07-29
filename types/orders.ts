// order.ts

import { warehouseInventory } from "./product";

export interface CustomItem {
  id?: string;
  price: number;
  title: string;
  itemInfo: string;
  itemType: "custom item"; // Specify the itemType for CustomItem
  quantity: number;
  addDuringEdit?: boolean; // Optional property
  updateInventory?: boolean; // Optional property
  options: any[];
  sku?: string;
  image: string;
  warehouseInventory?: warehouseInventory[];
  selectedWarehouse?: string;
  originalWarehouse?: string;
  inventory?: number;
  warehouseQuantity?: {
    warehouseCode: string;
    quantity: number;
  }[];
  requiresSerialKeys?: boolean;
  serialKey?: {
    _id: string;
    key: string;
  };
}

export interface Item {
  id: string;
  price: number;
  title: string;
  options: any[]; // Adjust the type of options as needed
  itemType: string; // This can be a string or a specific type if you have defined it
  quantity: number;
  itemInfo: string; // Add itemInfo to match Product
  addDuringEdit?: boolean; // Optional property
  updateInventory?: boolean; // Optional property
  sku?: string;
  image: string;
  warehouseInventory?: warehouseInventory[];
  selectedWarehouse?: string;
  originalWarehouse?: string;
  inventory?: number;
  warehouseQuantity?: {
    warehouseCode: string;
    quantity: number;
  }[];
  requiresSerialKeys?: boolean;
  serialKey?: {
    _id: string;
    key: string;
  };
}

export interface User {
  name: string;
  address: string;
  email: string;
  phoneNumber: string;
}

// export interface Customer {
//   name: {
//     english: string;
//     chinese: string;
//   };
//   address: {
//     english: string;
//     chinese: string;
//   };
//   phoneNumber: string;
//   email: string;
// }

export interface IProduct {
  id: string;
  price: number;
  title: string;
  itemType: string;
  quantity: number;
  options: any[];
  itemInfo: string; // Ensure itemInfo is included
  addDuringEdit?: boolean; // Optional property
  updateInventory?: boolean; // Optional property
  image: string;
  warehouseInventory?: warehouseInventory[];
  selectedWarehouse?: string;
  originalWarehouse?: string;
  inventory?: number;
  warehouseQuantity?: {
    warehouseCode: string;
    quantity: number;
  }[];
  sku: string;
  requiresSerialKeys?: boolean;
  serialKey?: {
    _id: string;
    key: string;
  };
}

// Union type for items that can be either Product or CustomItem
export type ProductOrCustomItem = IProduct | CustomItem | Item;

interface SerialKey {
  productId: string;
  productName: string;
  key: string;
  variant: boolean;
  variantOptions?: { optionName: string; optionValue: string }[];
}

export interface Order {
  name: {
    english: string;
    chinese: string;
  };
  email: string;
  products: ProductOrCustomItem[]; // Use the union type here
  orderNumber: number;
  _id: string;
  tax: number;
  delivery: {
    rate: number;
    name: string;
  };
  discount: {
    value: number;
    reason: string;
  };
  total: number;
  createdAt: string;
  phoneNumber: string;
  paid: boolean;
  fulfillment: boolean;
  paymentMethod: string;
  orderActivity: {
    title: string;
    status: "create" | "edit" | "fulfillment" | "payment";
    description: {
      title: string;
      description: string;
    }[];
    createdAt: string;
  }[];
  appendix?: string;
  void?: boolean;
  voidRemark?: string;
  transactionId?: string;
  serialKeys?: SerialKey[];
}
