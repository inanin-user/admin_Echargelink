export interface InventoryLog {
  _id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  oldQuantity: number;
  newQuantity: number;
  date: string;
  type: string;
  description: string;
  createdAt: string;
} 