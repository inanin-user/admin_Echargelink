"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import AddItemComponent from "./AddItemComponent";
import AddCustomItem from "./AddCustomItem";
import { CustomItem, Item } from "../../../../types/orders";
import { Stakeholder } from "../../../../types/stakeholders";
import ItemsComponent from "../add/ItemsComponent";

import { StakeholderInfoComponent } from "@/components/stakeholders/StakeholderInfoComponent";
import DiscountAndDeliveryComponent from "../add/DiscountAndDeliveryComponent";
import { useToast } from "@/hooks/use-toast";
import AdditionalInfoComponent from "../add/AdditionalInfoComponent";
import { DeliveryNote } from "../../../../types/deliveryNote";

const EditDeliveryNoteComponent = ({
  deliveryNote,
  useWarehouseInventory,
}: {
  deliveryNote: DeliveryNote;
  useWarehouseInventory: boolean;
}) => {
  const { toast } = useToast();
  const router = useRouter();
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

  const [deliveryName, setDeliveryName] = useState("");
  const [deliveryRate, setDeliveryRate] = useState(0);
  const [appliedDelivery, setAppliedDelivery] = useState<{
    name: string;
    rate: number;
  } | null>(null);

  const [appendix, setAppendix] = useState("");

  useEffect(() => {
    setItemList(deliveryNote.products);
    
    // Convert customerInfo to stakeholderInfo format
    const customerInfo = deliveryNote.customerInfo;
    setStakeholderInfo({
      email: customerInfo.email,
      name: customerInfo.name,
      phoneNumber: customerInfo.phoneNumber,
      address: customerInfo.address,
      additionalContact: customerInfo.additionalContact || [],
      type: "customer", // Set as customer by default
    });
    
    setDeliveryName(deliveryNote.delivery.name);
    setDeliveryRate(deliveryNote.delivery.rate);
    setAppendix(deliveryNote.appendix || "");
    setDiscountReason(deliveryNote.discount.reason);
    setDiscountValue(deliveryNote.discount.value);
  }, []);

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
        return total + item.price * (item.quantity || 0);
      }, 0)
      .toFixed(2);
  };

  const subtotal = calculateSubtotal();
  let total = parseFloat(subtotal);
  if (appliedDiscount) {
    total -= appliedDiscount.value;
  }
  if (appliedDelivery) {
    total += appliedDelivery.rate;
  }

  const handleUpdateDeliveryButton = async () => {
    try {
      // Prepare items with updateInventory flag
      const productsWithUpdateFlag = itemList.map(item => ({
        ...item,
        updateInventory: true // Make sure inventory is updated
      }));

      const response = await fetch("/api/delivery-note", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          deliveryId: deliveryNote._id,
          customerInfo: {
            email: stakeholderInfo.email,
            phoneNumber: stakeholderInfo.phoneNumber,
            name: {
              english: stakeholderInfo.name.english,
              chinese: stakeholderInfo.name.chinese,
            },
            address: {
              english: stakeholderInfo.address.english,
              chinese: stakeholderInfo.address.chinese,
            },
          },
          products: productsWithUpdateFlag,  // Use the modified products array
          discount: appliedDiscount
            ? {
                value: appliedDiscount.value,
                reason: appliedDiscount.reason,
              }
            : {
                value: 0,
                reason: "",
              },
          delivery: appliedDelivery
            ? {
                name: appliedDelivery.name,
                rate: appliedDelivery.rate,
              }
            : {
                name: "",
                rate: 0,
              },
          total,
          appendix,
        }),
      });
      if (response.ok) {
        toast({
          title: "Delivery note updated successfully",
        });
        router.push(`/deliverynote`);
      }
    } catch (error) {
      console.error("Error updating delivery note:", error);
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/deliverynote"}
        rootTitle="Delivery Note"
        pageTitle="Edit Delivery Note"
      />
      <div className="flex justify-between gap-2">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
          Edit Delivery Note
        </h1>
        <div className="flex gap-2">
          <Button
            variant={"outline"}
            onClick={() => router.push("/deliverynote")}
          >
            Cancel
          </Button>
          <Button
            disabled={
              itemList.length === 0 ||
              stakeholderInfo.email === "" ||
              itemList.some((item) => isNaN(item.quantity))
            }
            onClick={() => {
              handleUpdateDeliveryButton();
            }}
          >
            Update Delivery Note
          </Button>
        </div>
      </div>
      <div className="bg-white rounded-md mt-8">
        <h3 className="py-4 px-8 font-medium text-lg">Delivery note summary</h3>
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
            {appliedDelivery && (
              <div className="flex justify-between">
                <p>Shipping</p>
                <p>${appliedDelivery.rate.toFixed(2)}</p>
              </div>
            )}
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
              editProducts={itemList}
              setItemList={setItemList}
              useWarehouseInventory={useWarehouseInventory}
            />
          </div>
        </div>
        <hr />
        {itemList.length === 0 ? (
          <div className="py-16">
            <p className="text-center font-medium">Add items to order</p>
            <p className="text-center px-24">
              You can create a delivery note with multiple items or add custom
              items.
            </p>
          </div>
        ) : (
          <ItemsComponent
            itemList={itemList}
            setItemList={setItemList}
            setAppliedDiscount={setAppliedDiscount}
            setAppliedDelivery={setAppliedDelivery}
            useWarehouseInventory={useWarehouseInventory}
            disableSerialKeyQuantityChange={true}
          />
        )}
      </div>
      <StakeholderInfoComponent
        stakeholderInfo={stakeholderInfo}
        setStakeholderInfo={setStakeholderInfo}
      />
      <DiscountAndDeliveryComponent
        haveItem={itemList.length > 0}
        discountValue={discountValue}
        setDiscountValue={setDiscountValue}
        discountReason={discountReason}
        setDiscountReason={setDiscountReason}
        setAppliedDiscount={setAppliedDiscount}
        appliedDiscount={appliedDiscount}
        deliveryName={deliveryName}
        setDeliveryName={setDeliveryName}
        deliveryRate={deliveryRate}
        setDeliveryRate={setDeliveryRate}
        setAppliedDelivery={setAppliedDelivery}
        appliedDelivery={appliedDelivery}
      />
      <AdditionalInfoComponent appendix={appendix} setAppendix={setAppendix} />
    </div>
  );
};

export default EditDeliveryNoteComponent;
