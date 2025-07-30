"use client";
import React, { useEffect, useState } from "react";
import { Installment, InvoiceType } from "../../../../types/invoice";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Stakeholder } from "../../../../types/stakeholders";
import { CustomItem, Item } from "../../../../types/orders";
import AdditionalInfoComponent from "../add/AdditionalInfoComponent";
import PaymentDetailComponent from "../add/PaymentDetailComponent";
import ItemsComponent from "../add/ItemsComponent";
import AddCustomItem from "../add/AddCustomItem";
import AddItemComponent from "../add/AddItemComponent";
import { InvoiceInfoComponent } from "../add/InvoiceInfoComponent";
import { Button } from "@/components/ui/button";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import DiscountComponent from "../add/DiscountComponent";

const EditInvoiceComponent = ({
  invoice,
  useWarehouseInventory,
}: {
  invoice: InvoiceType;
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
  const [appendix, setAppendix] = useState("");
  const [paymentType, setPaymentType] = useState<
    "" | "balance" | "deposit" | "installment"
  >("");

  const [discountValue, setDiscountValue] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    value: number;
    reason: string;
  } | null>(null);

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

  useEffect(() => {
    if (invoice) {
      setTitle(invoice.title);
      setItemList(invoice.products);
      // Convert customerInfo to stakeholderInfo
      setStakeholderInfo({
        ...invoice.customerInfo,
        type: "customer", // Default type
        additionalContact: invoice.customerInfo.additionalContact || []
      });
      setPaymentType(invoice.paymentType);
      setAppliedDiscount(invoice.discount);
      if (invoice.appendix) {
        setAppendix(invoice.appendix);
      }
      if (invoice.quotationNumber) {
        setQuotationNumber(invoice.quotationNumber);
      }
      if (invoice.paymentType === "balance") {
        setDueDate(invoice.dueDate);
      } else if (invoice.paymentType === "deposit") {
        setBalanceDueDate(invoice.depositDetails?.balanceDueDate);
        setDepositDueDate(invoice.depositDetails?.depositDueDate);
        setDepositPercentage(`${invoice.depositDetails?.depositPercentage}`);
      } else if (invoice.installmentDetails) {
        setNumberOfInstallments(
          invoice.installmentDetails?.numberOfInstallments
        );
        setInstallmentStartDate(
          invoice.installmentDetails.installments[0].dueDate
        );
        setInstallmentPaymentFrequency(invoice.installmentDetails?.frequency);
      }
    }
  }, [invoice]);

  const handleSaveInvoiceButton = async () => {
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
      _id: invoice._id,
      title,
      customerInfo: {  // Keep customerInfo structure for API compatibility
        name: stakeholderInfo.name,
        email: stakeholderInfo.email,
        phoneNumber: stakeholderInfo.phoneNumber,
        address: stakeholderInfo.address,
        additionalContact: stakeholderInfo.additionalContact
      },
      products: itemList,
      subtotal,
      total,
      paymentType,
      appendix,
      discount: appliedDiscount || undefined,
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
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(invoiceData),
      });

      if (response.ok) {
        toast({
          title: "Invoice saved successfully",
        });
        router.push("/invoices");
      } else {
        throw new Error("Failed to save invoice");
      }
    } catch (error) {
      console.error("Error saving invoice:", error);
      toast({
        title: "Error",
        description: "Failed to save invoice",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/invoices"}
        rootTitle="Invoices"
        pageTitle="Edit Invoice"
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
              handleSaveInvoiceButton();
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
    </div>
  );
};

export default EditInvoiceComponent;
