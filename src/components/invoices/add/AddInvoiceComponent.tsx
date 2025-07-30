"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import AddItemComponent from "./AddItemComponent";
import AddCustomItem from "./AddCustomItem";
import { CustomItem, Item } from "../../../../types/orders";
import { Stakeholder } from "../../../../types/stakeholders";
import ItemsComponent from "./ItemsComponent";
import { InvoiceInfoComponent } from "./InvoiceInfoComponent";
import { useToast } from "@/hooks/use-toast";
import AdditionalInfoComponent from "./AdditionalInfoComponent";
import PaymentDetailComponent from "./PaymentDetailComponent";
import { Installment } from "../../../../types/invoice";
import DiscountComponent from "./DiscountComponent";
import BarcodeScan from "./BarcodeScan";

const AddInvoiceComponent = ({
  useWarehouseInventory,
}: {
  useWarehouseInventory: boolean;
}) => {
  const { toast } = useToast();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [itemList, setItemList] = useState<(CustomItem | Item)[]>([]);
  const [stakeholderInfo, setStakeholderInfo] = useState<Stakeholder>({
    email: "",
    name: {
      english: "",
      chinese: "",
    },
    phoneNumber: "",
    address: {
      english: "",
      chinese: "",
    },
    additionalContact: [],
    type: "customer", // Set default type
  });

  const [discountValue, setDiscountValue] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    value: number;
    reason: string;
  } | null>(null);

  const [appendix, setAppendix] = useState("");
  const [paymentType, setPaymentType] = useState<
    "" | "balance" | "deposit" | "installment"
  >("");

  const calculateSubtotal = () => {
    return parseFloat(
      itemList
        .reduce((total, item) => {
          return total + item.price * item.quantity;
        }, 0)
        .toFixed(2)
    );
  };

  const subtotal = calculateSubtotal();
  let total = subtotal;
  if (appliedDiscount) {
    total -= appliedDiscount.value;
  }

  // full
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);

  // deposit + balance
  const [depositPercentage, setDepositPercentage] = useState("");
  const depositAmount = Math.round(
    depositPercentage ? (total * parseInt(depositPercentage)) / 100 : 0
  );
  const balanceAmount = total - depositAmount;
  const [depositDueDate, setDepositDueDate] = useState<Date | undefined>(
    undefined
  );
  const [balanceDueDate, setBalanceDueDate] = useState<Date | undefined>(
    undefined
  );

  // installments
  const [numberOfInstallments, setNumberOfInstallments] = useState(2);
  const [installmentStartDate, setInstallmentStartDate] = useState<
    undefined | Date
  >(undefined);
  const [installmentPaymentFrequency, setInstallmentPaymentFrequency] =
    useState<"weekly" | "monthly" | "quarterly">("weekly");

  const [installments, setInstallments] = useState<Installment[]>([]);

  const [quotationNumber, setQuotationNumber] = useState<string>("");

  const handleAddInvoiceButton = async () => {
    // Validate required fields based on payment type
    if (
      !paymentType ||
      itemList.length === 0 ||
      !stakeholderInfo.email ||
      !title
    ) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Construct base invoice data
    const baseInvoiceData = {
      title,
      customerInfo: { // Keep customerInfo structure for API compatibility
        name: stakeholderInfo.name,
        email: stakeholderInfo.email,
        phoneNumber: stakeholderInfo.phoneNumber,
        address: stakeholderInfo.address
      },
      products: itemList,
      discount: appliedDiscount || undefined,
      subtotal,
      total,
      paymentType,
      status: paymentType === "balance" ? "paid" : "draft",
      appendix,
      quotationNumber,
    };

    // Add payment-specific details
    let invoiceData;
    switch (paymentType) {
      case "balance":
        if (!dueDate) {
          toast({
            title: "Error",
            description: "Please select a due date",
            variant: "destructive",
          });
          return;
        }
        invoiceData = {
          ...baseInvoiceData,
          dueDate,
        };
        break;

      case "deposit":
        if (!depositDueDate || !balanceDueDate || !depositPercentage) {
          toast({
            title: "Error",
            description: "Please fill in all deposit payment details",
            variant: "destructive",
          });
          return;
        }
        invoiceData = {
          ...baseInvoiceData,
          depositDetails: {
            depositPercentage: parseInt(depositPercentage),
            depositAmount,
            balanceAmount,
            depositDueDate,
            balanceDueDate,
            depositStatus: "draft",
            balanceStatus: "draft",
            quotationNumber,
          },
        };
        break;

      case "installment":
        if (!installmentStartDate || installments.length === 0) {
          toast({
            title: "Error",
            description: "Please fill in all installment details",
            variant: "destructive",
          });
          return;
        }
        invoiceData = {
          ...baseInvoiceData,
          installmentDetails: {
            numberOfInstallments,
            frequency: installmentPaymentFrequency,
            startDate: installmentStartDate,
            installments,
          },
        };
        break;

      default:
        toast({
          title: "Error",
          description: "Invalid payment type",
          variant: "destructive",
        });
        return;
    }

    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(invoiceData),
      });

      if (response.ok) {
        toast({
          title: "Invoice created successfully",
        });
        router.push("/invoices");
      } else {
        throw new Error("Failed to create invoice");
      }
    } catch (error) {
      console.error("Error creating invoice:", error);
      toast({
        title: "Error",
        description: "Failed to create invoice",
        variant: "destructive",
      });
    }
  };

  console.log(discountValue);

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/invoices"}
        rootTitle="Invoices"
        pageTitle="Add Invoice"
      />
      <div className="flex justify-between gap-2">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
          {title === "" ? "New Invoice" : title}
        </h1>
        <div className="flex gap-2">
          <Button variant={"outline"} onClick={() => router.push("/invoices")}>
            Cancel
          </Button>
          <Button
            disabled={
              itemList.length === 0 ||
              stakeholderInfo.email === "" ||
              title === "" ||
              paymentType === "" ||
              (paymentType === "balance" && !dueDate) ||
              (paymentType === "deposit" &&
                (!depositDueDate || !balanceDueDate || !depositPercentage)) ||
              (paymentType === "installment" &&
                !(installmentPaymentFrequency || !installmentStartDate))
            }
            onClick={() => {
              handleAddInvoiceButton();
            }}
          >
            Save Invoice
          </Button>
        </div>
      </div>
      <InvoiceInfoComponent
        title={title}
        setTitle={setTitle}
        stakeholderInfo={stakeholderInfo}  // Changed from customerInfo
        setStakeholderInfo={setStakeholderInfo}  // Changed from setCustomerInfo
        setPaymentType={setPaymentType}
        quotationNumber={quotationNumber}
        setQuotationNumber={setQuotationNumber}
        paymentType={paymentType}
      />
      <div className="bg-white rounded-md mt-8">
        <div className="flex justify-between py-6 px-8">
          <h3 className="font-medium text-lg">Items</h3>
          <div className="flex gap-5">
            <AddCustomItem setItemList={setItemList} />
            <AddItemComponent
              setItemList={setItemList}
              itemList={itemList}
              useWarehouseInventory={useWarehouseInventory}
            />
          </div>
        </div>
        <hr />
        {itemList.length === 0 ? (
          <div className="py-16">
            <p className="text-center font-medium">Add items to invoice</p>
            <p className="text-center px-24">
              You can generate an invoice that includes multiple items or add
              custom entries, such as a haircut appointment with a $10 tip and a
              bottle of shampoo.
            </p>
          </div>
        ) : (
          <ItemsComponent
            itemList={itemList}
            setItemList={setItemList}
            disableSerialKeyQuantityChange={true}
          />
        )}
      </div>
      <PaymentDetailComponent
        paymentType={paymentType}
        itemList={itemList}
        subtotal={subtotal}
        total={total}
        numberOfInstallments={numberOfInstallments}
        setNumberOfInstallments={setNumberOfInstallments}
        depositPercentage={depositPercentage}
        setDepositPercentage={setDepositPercentage}
        depositAmount={depositAmount}
        balanceAmount={balanceAmount}
        installmentStartDate={installmentStartDate}
        setInstallmentStartDate={setInstallmentStartDate}
        installmentPaymentFrequency={installmentPaymentFrequency}
        setInstallmentPaymentFrequency={setInstallmentPaymentFrequency}
        installments={installments}
        setInstallments={setInstallments}
        dueDate={dueDate}
        setDueDate={setDueDate}
        depositDueDate={depositDueDate}
        setDepositDueDate={setDepositDueDate}
        balanceDueDate={balanceDueDate}
        setBalanceDueDate={setBalanceDueDate}
        appliedDiscount={appliedDiscount}
      />
      <DiscountComponent
        haveItem={itemList.length > 0}
        discountValue={discountValue}
        setDiscountValue={setDiscountValue}
        discountReason={discountReason}
        setDiscountReason={setDiscountReason}
        setAppliedDiscount={setAppliedDiscount}
        appliedDiscount={appliedDiscount}
      />
      <AdditionalInfoComponent appendix={appendix} setAppendix={setAppendix} />
      <BarcodeScan itemList={itemList} setItemList={setItemList} />
    </div>
  );
};

export default AddInvoiceComponent;
