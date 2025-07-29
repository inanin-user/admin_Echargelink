"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import AddItemComponent from "./AddItemComponent";
import AddCustomItem from "./AddCustomItem";
import { CustomItem, Item } from "../../../../types/orders";
import { Stakeholder } from "../../../../types/stakeholders";
import ItemsComponent from "./ItemsComponent";
import { StakeholderInfoComponent } from "@/components/stakeholders/StakeholderInfoComponent";
import DiscountAndDeliveryComponent from "./DiscountAndDeliveryComponent";
import { useToast } from "@/hooks/use-toast";
import PaymentMethodComponent from "./PaymentMethodComponent";
import AdditionalInfoComponent from "./AdditionalInfoComponent";

const AddOrderComponent = ({
  useWarehouseInventory,
}: {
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
    type: "customer", // Set appropriate default type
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

  const [paymentMethod, setPaymentMethod] = useState("");

  const [appendix, setAppendix] = useState("");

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

  const handleAddOrderButton = async () => {
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: {
            english: stakeholderInfo.name.english,
            chinese: stakeholderInfo.name.chinese,
          },
          email: stakeholderInfo.email,
          phoneNumber: stakeholderInfo.phoneNumber,
          products: itemList.map(item => {
            // Keep the original item properties but convert serial key to the format API expects
            const itemData = { ...item };
            
            // Include serial key information if available
            if (item.requiresSerialKeys && item.serialKey) {
              itemData.serialKey = {
                _id: item.serialKey._id,
                key: item.serialKey.key
              };
            }
            
            return itemData;
          }),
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
          paymentMethod,
          appendix,
        }),
      });
      if (response.ok) {
        toast({
          title: "Order added successfully",
        });
        router.push(`/orders`);
      }
    } catch (error) {
      console.error("Error adding order:", error);
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/orders"}
        rootTitle="Orders"
        pageTitle="Add Order"
      />
      <div className="flex justify-between gap-2">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
          New Order
        </h1>
        <div className="flex gap-2">
          <Button variant={"outline"} onClick={() => router.push("/orders")}>
            Cancel
          </Button>
          <Button
            disabled={
              itemList.length === 0 ||
              stakeholderInfo.email === "" ||
              itemList.some((item) => isNaN(item.quantity))
            }
            onClick={() => {
              handleAddOrderButton();
            }}
          >
            Create Order
          </Button>
        </div>
      </div>
      <p>Take orders manually over the phone or in person.</p>
      <div className="bg-white rounded-md mt-8">
        <h3 className="py-4 px-8 font-medium text-lg">Order summary</h3>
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
              itemList={itemList}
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
              You can create an order with multiple items or add custom items
              (e.g., A haircut appointment with a $10 tip and a bottle of
              shampoo).
            </p>
          </div>
        ) : (
          <ItemsComponent
            itemList={itemList}
            setItemList={setItemList}
            setAppliedDiscount={setAppliedDiscount}
            setAppliedDelivery={setAppliedDelivery}
            useWarehouseInventory={useWarehouseInventory}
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
      <PaymentMethodComponent
        // paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
      />
      <AdditionalInfoComponent appendix={appendix} setAppendix={setAppendix} />
    </div>
  );
};

export default AddOrderComponent;
