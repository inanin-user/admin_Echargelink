import {
    AdditionalInfoItem,
    ProductOptionsItem,
    ProductVariantsItem,
  } from "./addProductComponent";
import { warehouseInventory } from "./product";
  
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
    variantOptions?: string[] 
    warehouseInventory: warehouseInventory[]
  }
  