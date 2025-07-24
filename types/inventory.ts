import {
  AdditionalInfoItem,
  ProductOptionsItem,
  ProductVariantsItem,
} from "./addProductComponent";
import { warehouseInventory } from "./product";

export interface SerialKey {
  key: string;
  isAssigned: boolean;
  assignedAt: Date | null;
  assignedTo: string | null;
}

export interface Product {
  id: string;
  _id: string;
  showInStore: boolean;
  images: string[];
  title: string;
  description: string;
  additionalInfo: AdditionalInfoItem[];
  price: number;
  onSale: boolean;
  onSalePrice: number;
  costOfGood: number;
  productOptions: ProductOptionsItem[];
  productVariants: ProductVariantsItem[];
  manageVariants: boolean;
  variantTrackInventory: boolean;
  inStock: boolean;
  inventory: number;
  trackInventory: boolean;
  sku: string;
  variantOptions?: string[];
  warehouseInventory: warehouseInventory[];
  requiresSerialKeys?: boolean;
  serialKeys?: SerialKey[];
}
