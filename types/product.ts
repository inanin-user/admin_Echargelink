import {
  AdditionalInfoItem,
  ProductOptionsItem,
  ProductVariantsItem,
} from "./addProductComponent";

export interface warehouseInventory {
  warehouseCode: string;
  inventory: number;
  inStock: boolean;
}

export interface SerialKey {
  key: string;
  isAssigned: boolean;
  assignedAt: Date | null;
  assignedTo: string | null;
}

export interface Product {
  _id: string;
  showInStore: boolean;
  images: string[];
  title: string;
  chineseTitle: string;
  description: string;
  chineseDescription: string;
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
  itemInfo?: string; // Make itemInfo optional if not all products have it
  addDuringEdit?: boolean; // Optional property
  updateInventory?: boolean; // Optional property
  warehouseInventory?: warehouseInventory[];
  purchasedQuantity?: number;
  requiresSerialKeys?: boolean;
  serialKeys?: SerialKey[];
  storeDisplayOrder?: number | null;
  sortOrder?: number | null;
}
