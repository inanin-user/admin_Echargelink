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
import { LiaFileInvoiceDollarSolid } from "react-icons/lia";

const DeleteAlertDialog = ({
  isOpen,
  handleAlertClose,
  id,
  fetchQuotations,
}: {
  isOpen: boolean;
  handleAlertClose: () => void;
  id: string;
  fetchQuotations: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const handleDeleteButton = async () => {
    console.log(id);
    try {
      const response = await fetch(`api/quotations/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        toast({
          title: "Quotation deleted",
          description: "The quotation has been deleted successfully.",
          duration: 3000,
        });
      }
      fetchQuotations();
    } catch (error) {
      toast({
        title: "Failed to delete quotation",
        description: `Failed to delete the quotation. Please try again. (${error})`,
        duration: 3000,
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete quotation</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this quotation? You cannot undo this
            action.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleAlertClose}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className={cn(buttonVariants({ variant: "destructive" }), "")}
            onClick={() => {
              handleAlertClose();
              handleDeleteButton();
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const CopyAlertDialog = ({
  isOpen,
  handleCopyClose,
  id,
  fetchQuotations,
}: {
  isOpen: boolean;
  handleCopyClose: () => void;
  id: string;
  fetchQuotations: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const handleCopyButton = async () => {
    console.log(id);
    try {
      const response = await fetch(`api/quotations/copy/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        toast({
          title: "Quotation copied",
          description: "The quotation has been copied successfully.",
          duration: 3000,
        });
      }
      fetchQuotations();
    } catch (error) {
      toast({
        title: "Failed to copy quotation",
        description: `Failed to copy the quotation. Please try again. (${error})`,
        duration: 3000,
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Copy quotation</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to make a copy of this quotation?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCopyClose}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            // className={cn(buttonVariants({ variant: "destructive" }), "")}
            onClick={() => {
              handleCopyClose();
              handleCopyButton();
            }}
          >
            Copy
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
  fetchQuotations,
}: {
  isOpen: boolean;
  handleConvertClose: () => void;
  id: string;
  fetchQuotations: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const handleConvertButton = async () => {
    console.log(id);
    try {
      const response = await fetch(`api/quotations/convert/invoice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        toast({
          title: "Quotation converted",
          description: "The quotation has been converted successfully.",
          duration: 3000,
        });
        fetchQuotations();
      }
    } catch (error) {
      toast({
        title: "Failed to convert quotation",
        description: `Failed to convert the quotation. Please try again. (${error})`,
        duration: 3000,
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Convert quotation to invoice</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to convert this quotation to invoice?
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

const QuotationDropdown = ({
  id,
  fetchQuotations,
  status,
}: {
  id: string;
  fetchQuotations: () => Promise<void>;
  status: string;
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const [isCopyAlertOpen, setIsCopyAlertOpen] = useState(false);

  const [isConvertAlertOpen, setIsConvertAlertOpen] = useState(false);

  const handleAlertClose = () => {
    setIsAlertOpen(false);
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
          {status !== "accepted" && (
            <DropdownMenuItem
              className="flex gap-2 cursor-pointer"
              onClick={() => setIsConvertAlertOpen(true)}
            >
              <LiaFileInvoiceDollarSolid className="text-lg" />
              Convert to invoice
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className="flex gap-2 cursor-pointer"
            onClick={() => setIsCopyAlertOpen(true)}
          >
            <PiCopy className="text-lg" />
            Create a copy
          </DropdownMenuItem>
          <DropdownMenuItem
            className="flex gap-2 text-red-500 focus:text-red-500 cursor-pointer"
            onClick={() => setIsAlertOpen(true)}
          >
            <BsTrash3 className="text-lg" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteAlertDialog
        isOpen={isAlertOpen}
        handleAlertClose={handleAlertClose}
        id={id}
        fetchQuotations={fetchQuotations}
      />
      <CopyAlertDialog
        isOpen={isCopyAlertOpen}
        handleCopyClose={() => setIsCopyAlertOpen(false)}
        id={id}
        fetchQuotations={fetchQuotations}
      />
      <ConvertAlertDialog
        isOpen={isConvertAlertOpen}
        handleConvertClose={() => setIsConvertAlertOpen(false)}
        id={id}
        fetchQuotations={fetchQuotations}
      />
    </>
  );
};

export default QuotationDropdown;
