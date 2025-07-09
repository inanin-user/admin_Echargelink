"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import AddItemComponent from "./AddItemComponent";
import AddCustomItem from "./AddCustomItem";
import { CustomItem, Item } from "../../../../types/orders";
import { Customer } from "../../../../types/customers";
import { Product } from "../../../../types/quotations";
import ItemsComponent from "./ItemsComponent";

import { QuoteInfoComponent } from "./QuoteInfoComponent";
import { useToast } from "@/hooks/use-toast";
import DiscountComponent from "./DiscountComponent";
import AdditionalInfoComponent from "./AdditionalInfoComponent";
import { Quotation } from "../../../../types/quotations";

const EditQuotationComponent = ({
  quotation,
  useWarehouseInventory,
}: {
  quotation: Quotation;
  useWarehouseInventory: boolean;
}) => {
  const { toast } = useToast();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [itemList, setItemList] = useState<(CustomItem | Item | Product)[]>([]);
  const [customerInfo, setCustomerInfo] = useState<Customer>({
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
    additionalContact:[]
  });

  const [discountValue, setDiscountValue] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    value: number;
    reason: string;
  } | null>(null);

  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");
  const [appendix, setAppendix] = useState("");
  const [validDate, setValidDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    if (quotation) {
      setTitle(quotation.title);
      setItemList(quotation.products);
      setCustomerInfo({
        email: quotation.email,
        name: quotation.name,
        phoneNumber: quotation.phoneNumber,
        address: quotation.address,
        additionalContact: quotation.additionalContact
      });
      setDiscountValue(quotation.discount.value);
      setDiscountReason(quotation.discount.reason);

      if (quotation.discount.value > 0) {
        setAppliedDiscount({
          value: quotation.discount.value,
          reason: quotation.discount.reason,
        });
      }
      setNotes(quotation.notes);
      setTerms(quotation.terms);
      setAppendix(quotation.appendix);
      setValidDate(quotation.validDate);
    }
  }, [quotation]);

  const calculateSubtotal = () => {
    return itemList
      .reduce((total, item) => {
        const { warehouseQuantity } = item;
        if (useWarehouseInventory && warehouseQuantity) {
          return (
            total +
            item.price *
              warehouseQuantity.reduce(
                (acc, warehouse) => acc + warehouse.quantity,
                0
              )
          );
        }
        return total + item.price * item.quantity;
      }, 0)
      .toFixed(2);
  };

  const subtotal = calculateSubtotal();
  let total = parseFloat(subtotal);
  if (appliedDiscount) {
    total -= appliedDiscount.value;
  }

  console.log(itemList);

  const handleEditQuotationButton = async () => {
    try {
      const response = await fetch("/api/quotations", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          _id: quotation._id,
          title,
          name: customerInfo.name,
          email: customerInfo.email,
          phoneNumber: customerInfo.phoneNumber,
          products: itemList,
          discount: appliedDiscount
            ? {
                value: appliedDiscount.value,
                reason: appliedDiscount.reason,
              }
            : {
                value: 0,
                reason: "",
              },
          total,
          status: "draft",
          notes,
          terms,
          appendix,
          validDate,
        }),
      });
      if (response.ok) {
        toast({
          title: "Quotation edited successfully",
        });
        router.push(`/quotations`);
      }
    } catch (error) {
      console.error("Error editing quotation:", error);
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/quotations"}
        rootTitle="Quotations"
        pageTitle="Edit Quotation"
      />
      <div className="flex justify-between gap-2">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
          {title === "" ? "New Quotation" : title}
        </h1>
        <div className="flex gap-2">
          <Button
            variant={"outline"}
            onClick={() => router.push("/quotations")}
          >
            Cancel
          </Button>
          <Button
            disabled={
              itemList.length === 0 ||
              customerInfo.email === "" ||
              title === "" ||
              !validDate
            }
            onClick={() => {
              handleEditQuotationButton();
            }}
          >
            Save Quotation
          </Button>
        </div>
      </div>
      <QuoteInfoComponent
        title={title}
        setTitle={setTitle}
        customerInfo={customerInfo}
        setCustomerInfo={setCustomerInfo}
        validDate={validDate}
        setValidDate={setValidDate}
      />
      <div className="bg-white rounded-md mt-8">
        <h3 className="py-4 px-8 font-medium text-lg">Quotation Details</h3>
        <hr />
        {itemList.length > 0 ? (
          <div className="px-8 py-6">
            <div className="flex justify-between">
              <p>Subtotal</p>
              <p>${subtotal}</p>
            </div>
            <div className="flex justify-between">
              <p>Discount</p>
              <p>
                -${appliedDiscount ? appliedDiscount.value.toFixed(2) : "0.00"}
              </p>
            </div>
            <div className="flex justify-between mb-4">
              <p>Tax</p>
              <p>$0.00</p>
            </div>
            <hr />
            <div className="font-semibold mt-4 flex justify-between">
              <p>Total</p>
              <p>${total.toFixed(2)}</p>
            </div>
          </div>
        ) : (
          <div className="px-8 py-6">No items have been added yet.</div>
        )}
      </div>
      <div className="bg-white rounded-md mt-8">
        <div className="flex justify-between py-6 px-8">
          <h3 className="font-medium text-lg">Items</h3>
          <div className="flex gap-5">
            <AddCustomItem setItemList={setItemList} />
            <AddItemComponent
            itemList={itemList}
              setItemList={setItemList}
              useWarehouseInventory={useWarehouseInventory}
            />
          </div>
        </div>
        <hr />
        {itemList.length === 0 ? (
          <div className="py-16">
            <p className="text-center font-medium">Add items to quotation</p>
            <p className="text-center px-24">
              You can create a quotation with multiple items or add custom items
              (e.g., A haircut appointment with a $10 tip and a bottle of
              shampoo).
            </p>
          </div>
        ) : (
          <ItemsComponent
            itemList={itemList}
            setItemList={setItemList}
            setAppliedDiscount={setAppliedDiscount}
            useWarehouseInventory={useWarehouseInventory}
          />
        )}
      </div>

      <DiscountComponent
        haveItem={itemList.length > 0}
        discountValue={discountValue}
        setDiscountValue={setDiscountValue}
        discountReason={discountReason}
        setDiscountReason={setDiscountReason}
        setAppliedDiscount={setAppliedDiscount}
        appliedDiscount={appliedDiscount}
      />
      <AdditionalInfoComponent
        terms={terms}
        setTerms={setTerms}
        notes={notes}
        setNotes={setNotes}
        appendix={appendix}
        setAppendix={setAppendix}
      />
    </div>
  );
};

export default EditQuotationComponent;
