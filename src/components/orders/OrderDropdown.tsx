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
import { TbShoppingBagX, TbTruckDelivery } from "react-icons/tb";
import { Input } from "../ui/input";
import { LiaFileInvoiceDollarSolid } from "react-icons/lia";

const VoidAlertDialog = ({
  isOpen,
  handleAlertClose,
  id,
  orderNumber,
  fetchProducts,
}: {
  isOpen: boolean;
  handleAlertClose: (
    setVoidRemark: React.Dispatch<React.SetStateAction<string>>
  ) => void;
  id: string;
  orderNumber: number;
  fetchProducts: () => Promise<void>;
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
        fetchProducts();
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
      const response = await fetch(`api/orders/convert/invoice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        toast({
          title: "Order converted",
          description: "The order has been converted successfully.",
          duration: 3000,
        });
        fetchProducts();
      }
    } catch (error) {
      toast({
        title: "Failed to convert order",
        description: `Failed to convert the order. Please try again. (${error})`,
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

const ConvertDeliveryAlertDialog = ({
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
      const response = await fetch(`api/orders/convert/delivery-note`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        toast({
          title: "Order converted",
          description: "The order has been converted successfully.",
          duration: 3000,
        });
        fetchProducts();
      }
    } catch (error) {
      toast({
        title: "Failed to convert order",
        description: `Failed to convert the order. Please try again. (${error})`,
        duration: 3000,
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Convert order to delivery note</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to convert this order to delivery note?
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

const OrderDropdown = ({
  id,
  orderNumber,
  fetchProducts,
}: {
  id: string;
  orderNumber: number;
  fetchProducts: () => Promise<void>;
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isConvertAlertOpen, setIsConvertAlertOpen] = useState(false);
  const [isConvertDeliveryAlertOpen, setIsConvertDeliveryAlertOpen] =
    useState(false);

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
            className="flex gap-2 cursor-pointer"
            onClick={() => setIsConvertAlertOpen(true)}
          >
            <LiaFileInvoiceDollarSolid className="text-lg" />
            Convert to invoice
          </DropdownMenuItem>
          <DropdownMenuItem
            className="flex gap-2 cursor-pointer"
            onClick={() => setIsConvertDeliveryAlertOpen(true)}
          >
            <TbTruckDelivery className="text-lg" />
            Convert to delivery note
          </DropdownMenuItem>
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
        fetchProducts={fetchProducts}
      />
      <ConvertAlertDialog
        isOpen={isConvertAlertOpen}
        handleConvertClose={() => setIsConvertAlertOpen(false)}
        id={id}
        fetchProducts={fetchProducts}
      />
      <ConvertDeliveryAlertDialog
        isOpen={isConvertDeliveryAlertOpen}
        handleConvertClose={() => setIsConvertDeliveryAlertOpen(false)}
        id={id}
        fetchProducts={fetchProducts}
      />
    </>
  );
};

export default OrderDropdown;
