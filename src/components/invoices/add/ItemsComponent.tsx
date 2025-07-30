import React from "react";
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

const ItemsComponent = ({
  itemList,
  setItemList,
  disableSerialKeyQuantityChange,
}: {
  itemList: (CustomItem | Item)[];
  setItemList: React.Dispatch<React.SetStateAction<(CustomItem | Item)[]>>;
  disableSerialKeyQuantityChange?: boolean;
}) => {
  const updateQuantity = (index: number, newQuantity: number) => {
    // Check if this item has a serial key and quantity change is disabled
    if (disableSerialKeyQuantityChange && itemList[index].requiresSerialKeys && itemList[index].serialKey) {
      // Maybe add a toast or alert here
      return;
    }
    
    setItemList((prev) => {
      const updatedItems = [...prev];
      updatedItems[index].quantity = newQuantity;
      return updatedItems;
    });
  };

  const deleteItem = (index: number) => {
    setItemList((prev) => {
      const updatedList = prev.filter((_, i) => i !== index); // Remove the item at the specified index
      // Reset appliedDiscount and appliedDelivery if the list is empty
      // if (updatedList.length === 0) {
      //   setAppliedDiscount(null);
      // }
      return updatedList;
    });
  };

  return (
    <div>
      {itemList.map((item, index) => {
        const { title, price, itemType, image } = item;

        return (
          <div
            key={index}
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
              <div className="max-w-xs overflow-hidden">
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
            <div className="flex items-center w-2/12">
              <Input
                className="h-8 rounded-sm"
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => {
                  const newQuantity = Number(e.target.value);
                  updateQuantity(index, newQuantity);
                }}
              />
            </div>
            <div className="flex items-center w-1/12">
              <p className="font-semibold">
                ${(item.quantity * price).toFixed(2)}
              </p>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <div>
                    <div
                      className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                      onClick={() => deleteItem(index)}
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
