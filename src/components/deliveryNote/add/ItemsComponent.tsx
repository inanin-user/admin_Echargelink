import React, { useEffect, useState } from "react";
import { CustomItem, Item } from "../../../../types/orders";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { LuTrash } from "react-icons/lu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const ItemsComponent = ({
  itemList,
  setItemList,
  setAppliedDiscount,
  setAppliedDelivery,
  useWarehouseInventory,
}: {
  itemList: (CustomItem | Item)[];
  setItemList: React.Dispatch<React.SetStateAction<(Item | CustomItem)[]>>;
  setAppliedDiscount: React.Dispatch<
    React.SetStateAction<{ value: number; reason: string } | null>
  >;
  setAppliedDelivery: React.Dispatch<
    React.SetStateAction<{ name: string; rate: number } | null>
  >;
  useWarehouseInventory: boolean;
}) => {
  console.log(itemList);

  const { toast } = useToast();

  // useEffect(() => {
  //   setItemList((prev) =>
  //     prev.map((item) => {
  //       if (!item.selectedWarehouse && item.warehouseInventory) {
  //         // Find first warehouse with non-zero inventory
  //         const defaultWarehouse = item.warehouseInventory.find(
  //           (wh) => wh.inventory > 0
  //         );
  //         if (defaultWarehouse) {
  //           return {
  //             ...item,
  //             selectedWarehouse: defaultWarehouse.warehouseCode,
  //           };
  //         }
  //       }
  //       return item;
  //     })
  //   );
  // }, []);
  const updateIndividualQuantity = (index: number, newQuantity: number) => {
    setItemList((prev) => {
      const updatedItems = [...prev];
      updatedItems[index].quantity = newQuantity; // Update the quantity
      return updatedItems;
    });
  };

  const updateWarehouseQuantity = (
    itemIndex: number,
    index: number,
    newQuantity: number
  ) => {
    setItemList((prev) => {
      const updatedItems = [...prev];
      if (useWarehouseInventory) {
        if (!updatedItems[itemIndex].warehouseQuantity) {
          updatedItems[itemIndex].warehouseQuantity =
            updatedItems[itemIndex].warehouseInventory?.map((wh) => ({
              warehouseCode: wh.warehouseCode,
              quantity: 0,
            })) || [];
        }

        // Safely update the quantity
        if (updatedItems[itemIndex].warehouseQuantity?.[index]) {
          updatedItems[itemIndex].warehouseQuantity[index].quantity =
            newQuantity;
        }
      } else {
        updatedItems[itemIndex].quantity = newQuantity;
      }

      return updatedItems;
    });
  };

  const deleteItem = (index: number) => {
    setItemList((prev) => {
      const updatedList = prev.filter((_, i) => i !== index); // Remove the item at the specified index
      // Reset appliedDiscount and appliedDelivery if the list is empty
      if (updatedList.length === 0) {
        setAppliedDiscount(null);
        setAppliedDelivery(null);
      }
      return updatedList;
    });
  };

  return (
    <div>
      {itemList.map((item, itemIndex) => {
        const {
          title,
          price,
          itemType,
          image,
          warehouseInventory,
          warehouseQuantity,
        } = item;

        return (
          <div
            key={itemIndex}
            className="p-4 border-b rounded text-sm flex gap-3 justify-between"
          >
            <div className="flex gap-4 w-7/12">
              <div className="flex items-center">
                <Image
                  src={`${image ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${image}` : "/product.png"}`}
                  alt="product"
                  height={40}
                  width={40}
                  className="rounded-full"
                />
              </div>
              <div className="max-w-xs overflow-hidden flex flex-col justify-center">
                <p className="font-semibold truncate">{title}</p>
                <p>Price: ${price}</p>
                {itemType === "custom item" &&
                  (item as CustomItem).itemInfo && (
                    <p>
                      Item info: &nbsp;
                      <span className="text-gray-400">
                        {(item as CustomItem).itemInfo}
                      </span>
                    </p>
                  )}
                {itemType !== "custom item" &&
                  (item as Item).options &&
                  (item as Item).options.length > 0 && (
                    <ul className="text-gray-400">
                      {(item as Item).options.map((option, optionIndex) => (
                        <li key={optionIndex}>
                          {option.optionName}: {option.optionValue}
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            </div>
            {/* <div className="flex flex-col lg:flex-row lg:items-center w-3/12 gap-2"> */}
            <div className="flex flex-col gap-3 w-3/12">
              {useWarehouseInventory &&
                warehouseInventory?.map((warehouse, index) => {
                  console.log(warehouse.inventory);
                  return (
                    <div
                      className="flex items-center"
                      key={warehouse.warehouseCode}
                    >
                      <h4 className="w-[100px]">
                        {warehouse.warehouseCode} ({warehouse.inventory})
                      </h4>
                      <Input
                        value={
                          warehouseQuantity && warehouseQuantity[index].quantity
                        }
                        className="w-[180px]"
                        type="number"
                        min={0}
                        max={warehouse.inventory}
                        onChange={(e) => {
                          const newQuantity = parseInt(e.target.value);
                          if (newQuantity > warehouse.inventory) {
                            toast({
                              title: "Cannot exceed available inventory",
                              description: `Maximum available quantity: ${warehouse.inventory}`,
                              variant: "destructive",
                            });
                            return;
                          }
                          updateWarehouseQuantity(
                            itemIndex,
                            index,
                            newQuantity
                          );
                        }}
                      />
                    </div>
                  );
                })}
            </div>
            {!useWarehouseInventory && (
              <div className="flex items-center w-2/12">
                <div className="flex flex-col w-full">
                  <Input
                    className="h-8 rounded-sm"
                    type="number"
                    min={1}
                    max={item.inventory}
                    value={item.quantity}
                    onChange={(e) => {
                      const newQuantity = Number(e.target.value);
                      if (item.inventory && newQuantity > item.inventory) {
                        toast({
                          title: "Cannot exceed available inventory",
                          description: `Maximum available quantity: ${item.inventory}`,
                          variant: "destructive",
                        });
                        return;
                      }
                      updateIndividualQuantity(itemIndex, newQuantity);
                    }}
                  />
                  <p className="mt-1 text-xs text-gray-600">
                    Available qty: {item.inventory}
                  </p>
                </div>
              </div>
            )}
            <div className="flex items-center w-1/12 justify-center">
              <p className="font-semibold">
                ${((item.quantity || 0) * price).toFixed(2)}
              </p>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <div>
                    <div
                      className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                      onClick={() => deleteItem(itemIndex)}
                    >
                      <LuTrash />
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Remove item</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      })}
    </div>
  );
};

export default ItemsComponent;
