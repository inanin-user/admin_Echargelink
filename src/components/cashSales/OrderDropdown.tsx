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
import { BsTrash3 } from "react-icons/bs";
import { cn } from "@/lib/utils";
import { buttonVariants } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { PiCopy } from "react-icons/pi";
import { TbShoppingBagX } from "react-icons/tb";
import { Input } from "../ui/input";

const VoidAlertDialog = ({
  isOpen,
  handleAlertClose,
  id,
  orderNumber,
  fetchOrders,
}: {
  isOpen: boolean;
  handleAlertClose: (
    setVoidRemark: React.Dispatch<React.SetStateAction<string>>
  ) => void;
  id: string;
  orderNumber: number;
  fetchOrders: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [voidRemark, setVoidRemark] = useState("");
  const handleVoidButton = async () => {
    console.log(id);
    try {
      const response = await fetch(`api/orders/void`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId: id, voidRemark }),
      });

      if (response.ok) {
        toast({
          title: "Order void",
          description: "The order has been void successfully.",
          duration: 3000,
        });
        fetchOrders();
      }
    } catch (error) {
      toast({
        title: "Failed to void order",
        description: `Failed to void the order. Please try again. (${error})`,
        duration: 3000,
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Void order (#{orderNumber})</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to void this order? You cannot undo this
            action.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div>
          <p>Void Remark</p>
          <Input
            value={voidRemark}
            onChange={(e) => setVoidRemark(e.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => handleAlertClose(setVoidRemark)}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className={cn(buttonVariants({ variant: "destructive" }), "")}
            onClick={() => {
              handleVoidButton();
              handleAlertClose(setVoidRemark);
            }}
          >
            Void
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const OrderDropdown = ({
  id,
  orderNumber,
  fetchOrders,
}: {
  id: string;
  orderNumber: number;
  fetchOrders: () => Promise<void>;
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const handleAlertClose = (
    setVoidRemark: React.Dispatch<React.SetStateAction<string>>
  ) => {
    setIsAlertOpen(false);
    setVoidRemark("");
  };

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
            className="flex gap-2 text-red-500 focus:text-red-500 cursor-pointer"
            onClick={() => setIsAlertOpen(true)}
          >
            <TbShoppingBagX className="text-lg" />
            Void Order
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <VoidAlertDialog
        isOpen={isAlertOpen}
        handleAlertClose={handleAlertClose}
        id={id}
        orderNumber={orderNumber}
        fetchOrders={fetchOrders}
      />
    </>
  );
};

export default OrderDropdown;
