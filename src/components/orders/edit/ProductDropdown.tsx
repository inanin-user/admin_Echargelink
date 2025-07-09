"use client";
import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BsThreeDots, BsTrash3 } from "react-icons/bs";
import { MdOutlineModeEdit } from "react-icons/md";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductOrCustomItem } from "../../../../types/orders";

const ProductDropdown = ({
  onRemove,
  product,
  onPriceChange,
  originalPrice,
}: {
  onRemove: () => void;
  product: ProductOrCustomItem;
  originalPrice: number;
  onPriceChange: (newPrice: number) => void;
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPrice, setNewPrice] = useState(product.price); // State for new price

  const handlePriceChange = () => {
    onPriceChange(newPrice); // Call the onPriceChange function with the new price
    setIsDialogOpen(false); // Close the dialog
  };

  return (
    <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
      <DropdownMenuTrigger
        className={`border text-blue-500 rounded-full p-2 opacity-80 hover:bg-blue-500 hover:text-white`}
      >
        <BsThreeDots />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          className="flex gap-2 cursor-pointer"
          onClick={() => setIsDialogOpen(true)} // Open dialog on click
        >
          <MdOutlineModeEdit className="text-lg" />
          Edit price
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex gap-2 cursor-pointer"
          onClick={onRemove} // Call the onRemove function
        >
          <BsTrash3 className="text-lg" />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>

      {/* Dialog for editing price */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Price</DialogTitle>
            <DialogDescription>
              Enter the new price for {product.title}:
            </DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Input
              className="pl-6"
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(parseFloat(e.target.value))}
            />
            <p className="absolute top-2 ml-3">$</p>
          </div>
          <p className="text-gray-400 text-sm">
            Original price: ${originalPrice}
          </p>
          <DialogFooter>
            <Button onClick={handlePriceChange}>OK</Button>
            <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DropdownMenu>
  );
};

export default ProductDropdown;
