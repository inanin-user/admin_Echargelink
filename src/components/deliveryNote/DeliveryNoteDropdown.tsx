"use client";
import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BsThreeDots } from "react-icons/bs";
import { useToast } from "@/hooks/use-toast";
import { LiaFileInvoiceDollarSolid } from "react-icons/lia";

const ConvertAlertDialog = ({
  isOpen,
  handleConvertClose,
  id,
  fetchProducts,
}: {
  isOpen: boolean;
  handleConvertClose: () => void;
  id: string;
  fetchProducts: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const handleConvertButton = async () => {
    console.log(id);
    try {
      const response = await fetch(`api/delivery-note/convert/invoice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        toast({
          title: "Delivery note converted",
          description: "The delivery note has been converted successfully.",
          duration: 3000,
        });
        fetchProducts();
      }
    } catch (error) {
      toast({
        title: "Failed to convert delivery note",
        description: `Failed to convert the delivery note. Please try again. (${error})`,
        duration: 3000,
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Convert order to invoice</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to convert this order to invoice?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleConvertClose}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              handleConvertClose();
              handleConvertButton();
            }}
          >
            Convert
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const DeliveryNoteDropdown = ({
  id,
  deliveryNumber,
  fetchProducts,
}: {
  id: string;
  deliveryNumber: number;
  fetchProducts: () => Promise<void>;
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isConvertAlertOpen, setIsConvertAlertOpen] = useState(false);

  return (
    <>
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger
          className={`border text-blue-500 rounded-full p-2 opacity-80 hover:bg-blue-500 hover:text-white`}
        >
          <BsThreeDots />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            className="flex gap-2 cursor-pointer"
            onClick={() => setIsConvertAlertOpen(true)}
          >
            <LiaFileInvoiceDollarSolid className="text-lg" />
            Convert to invoice
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConvertAlertDialog
        isOpen={isConvertAlertOpen}
        handleConvertClose={() => setIsConvertAlertOpen(false)}
        id={id}
        fetchProducts={fetchProducts}
      />
    </>
  );
};

export default DeliveryNoteDropdown;
