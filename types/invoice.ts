import { Customer } from "./customers";
import { CustomItem, Item } from "./orders";

export interface Installment {
  installmentNumber: string;
  dueDate: Date;
  amount: number;
  status: "draft" | "paid" | "void";
}

export interface InvoiceType {
  quotationNumber?: string;
  createdAt: string;
  invoiceNumber: string;
  _id: string;
  title: string;
  customerInfo: Customer;
  products: (CustomItem | Item)[];
  subtotal: number;
  total: number;
  paymentType: "balance" | "deposit" | "installment";
  status: "draft" | "pending" | "paid";
  appendix?: string;
  discount: {
    value: number;
    reason: string;
  };

  // For balance payment
  dueDate?: Date;

  // For deposit payment
  depositDetails?: {
    depositPercentage: number;
    depositAmount: number;
    balanceAmount: number;
    depositDueDate: Date;
    balanceDueDate: Date;
    depositStatus: "draft" | "pending" | "paid";
    balanceStatus: "draft" | "pending" | "paid";
  };

  // For installment payment
  installmentDetails?: {
    numberOfInstallments: number;
    frequency: "weekly" | "monthly" | "quarterly";
    startDate: Date;
    installments: Installment[];
  };
}
