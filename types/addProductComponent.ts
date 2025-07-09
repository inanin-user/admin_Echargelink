import { warehouseInventory } from "./product";

export interface AdditionalInfoItem {
    title: string;
    description: string;
  }

  export interface ProductOptionsItem {
    optionName: string;
    choices: string[];
  }

  export interface ProductVariantsItem {
    id: string;
    variantOptions: string[];
    price: number;
    inStock: boolean;
    inventory: number;
    visibility: boolean;
    cost: number;
    sku: string;
    warehouseInventory: warehouseInventory[]
  }
  