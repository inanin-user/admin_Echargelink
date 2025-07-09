"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import { ProductOrCustomItem } from "../../../../types/orders";

const AddCustomItem = ({
  setItemList,
}: {
  setItemList: React.Dispatch<React.SetStateAction<ProductOrCustomItem[]>>;
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [price, setPrice] = useState(""); // Change initial state to an empty string
  const [title, setTitle] = useState("");
  const [itemInfo, setItemInfo] = useState("");

  function generateRandomId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  const handleAddButton = () => {
    setItemList((prev) => {
      return [
        ...prev,
        {
          id: generateRandomId(),
          price: Number(price),
          title,
          itemInfo,
          itemType: "custom item",
          quantity: 1,
          updateInventory: false,
          addDuringEdit: true,
          options: [],
          image: "",
        },
      ];
    });
    setTitle("");
    setPrice("");
    setIsDialogOpen(false);
  };

  // Check if title and price are valid
  const isAddButtonDisabled =
    title.trim() === "" || (price.trim() !== "" && Number(price) <= 0);

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-10">
          Add Custom Item
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a custom item or fee</DialogTitle>
          <DialogDescription>
            Create an item with your customer’s specific requirements or add
            additional fees you want to charge.
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-4">
          <div className="w-9/12">
            <label className="text-sm">
              Title <span className="text-pink-500">*</span>
            </label>
            <Input
              placeholder="e.g., Service tip or custom gold ring"
              value={title}
              onChange={(e) => setTitle(e.target.value)} // Update title state
            />
          </div>
          <div className="w-3/12">
            <label className="text-sm">
              Price <span className="text-pink-500">*</span>
            </label>
            <div className="relative">
              <p className="absolute text-gray-500 ml-3 mt-[7.5px]">$</p>
              <Input
                type="number"
                placeholder="0"
                className="pl-6"
                value={price}
                onChange={(e) => setPrice(e.target.value)} // Update price state
              />
            </div>
          </div>
        </div>
        <div>
          <label className="text-sm">
            Item info (optional) <span className="text-pink-500">*</span>
          </label>
          <Input
            placeholder="e.g., ring size 5.5 US"
            value={itemInfo}
            onChange={(e) => setItemInfo(e.target.value)} // Update itemInfo state
          />
        </div>
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setTitle("");
              setPrice("");
              setIsDialogOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleAddButton} disabled={isAddButtonDisabled}>
            {/* Disable button based on condition */}
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddCustomItem;
