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
import { BsClock, BsThreeDots } from "react-icons/bs";
import { BsTrash3 } from "react-icons/bs";
import { cn } from "@/lib/utils";
import { buttonVariants } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { PiCopy } from "react-icons/pi";
import { MdOutlinePaid } from "react-icons/md";
import { RiDraftLine } from "react-icons/ri";

const InvoiceDropdown = ({
  id,
  status,
  fetchInvoices,
}: {
  id: string;
  status: "draft" | "pending" | "paid";
  fetchInvoices: () => Promise<void>;
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { toast } = useToast();

  const handleChangeStatus = async (status: string) => {
    try {
      const response = await fetch(`/api/invoices/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status, id }),
      });
      if (response.ok) {
        fetchInvoices();
        toast({
          title: "Status updated successfully!",
        });
      } else {
        toast({
          title: "Failed to update status. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to update status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDropdownOpen(false);
    }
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
          {(status === "draft" || status === "paid") && (
            <div
              onClick={() => {
                handleChangeStatus("pending");
              }}
            >
              <DropdownMenuItem className="flex gap-2 cursor-pointer">
                <BsClock className="text-lg" />
                Change status to pending
              </DropdownMenuItem>
            </div>
          )}
          {status === "pending" && (
            <>
              <div
                onClick={() => {
                  handleChangeStatus("draft");
                }}
              >
                <DropdownMenuItem className="flex gap-2 cursor-pointer">
                  <RiDraftLine className="text-lg" />
                  Change status to draft
                </DropdownMenuItem>
              </div>
              <div
                onClick={() => {
                  handleChangeStatus("paid");
                }}
              >
                <DropdownMenuItem className="flex gap-2 cursor-pointer">
                  <MdOutlinePaid className="text-lg" />
                  Change status to paid
                </DropdownMenuItem>
              </div>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export default InvoiceDropdown;
