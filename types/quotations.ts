export interface Product {
  price: number;
  title: string;
  itemType: string;
  quantity: number;
  options: any[];
  itemInfo: string; // Ensure itemInfo is included
  image: string;
  id: string;
  warehouseQuantity: {
    warehouseCode: string;
    quantity: number;
  }[];
  sku: string;
}
export interface Quotation {
  _id: string;
  name: {
    english: string;
    chinese: string;
  };
  quotationNumber: number;
  email: string;
  products: Product[];
  tax: number;
  discount: {
    value: number;
    reason: string;
  };
  total: number;
  title: string;
  terms: string;
  notes: string;
  appendix: string;
  createdAt: Date;
  status: string;
  phoneNumber: string;
  address: {
    english: string;
    chinese: string;
  };
  validDate: Date | undefined;
  additionalContact: {
    name: string;
    phoneNumber: string;
  }[];
}
