"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { SkeletonTable } from "./SkeletonTable";
import { IProduct } from "../../../types/orders";
import { format } from "date-fns";
import AddDeliveryNoteButton from "./AddDeliveryNoteButton";
import { Customer } from "../../../types/customers";
import { DeliveryNote } from "../../../types/deliveryNote";
import DeliveryNoteDropdown from "./DeliveryNoteDropdown";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "../ui/button";
import { HiOutlineTrash } from "react-icons/hi";

const DeliveryNoteList = () => {
  const [data, setData] = useState<DeliveryNote[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  console.log(data);
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/delivery-note");
      if (!response.ok) {
        throw new Error("Failed to fetch delivery notes");
      }
      const result = await response.json();
      setData(result.deliveryNotes);
    } catch (error) {
      console.error("Error fetching delivery notes:", error);
      toast({
        title: "Error fetching delivery notes",
        description: "Failed to load delivery notes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);

    // Check if the date is valid
    if (isNaN(date.getTime())) {
      console.error("Invalid date:", dateString);
      return "Invalid date"; // Return a fallback string or handle the error as needed
    }

    return format(date, "MMM dd, yyyy, h:mm a");
  };

  const multiColumnFilterFn: FilterFn<DeliveryNote> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.customerInfo.name.english} ${row.original.customerInfo.phoneNumber} ${row.original.total} ${row.original.deliveryNumber}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<DeliveryNote>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },

    {
      accessorKey: "deliveryNumber",
      filterFn: multiColumnFilterFn,
      header: "Delivery",
      cell: ({ row }) => {
        const deliveryNumber: number = row.getValue("deliveryNumber");

        return <div>#{deliveryNumber}</div>;
      },
    },

    {
      accessorKey: "createdAt",
      header: "Date created",
      cell: ({ row }) => {
        const createdAt: string = row.getValue("createdAt");
        return formatDate(createdAt);
      },
    },
    {
      accessorKey: "customerInfo",
      filterFn: multiColumnFilterFn,
      header: "Customer",
      cell: ({ row }) => {
        const customerInfo: Customer = row.getValue("customerInfo");
        return (
          <div>
            {customerInfo.name.english && customerInfo.name.chinese
              ? `${customerInfo.name.english} (${customerInfo.name.chinese})`
              : customerInfo.name.english || customerInfo.name.chinese}
          </div>
        );
      },
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => {
        const total: number = row.getValue("total");
        return `$${total.toFixed(2)}`;
      },
    },
    {
      accessorKey: "products",
      header: "Items",
      cell: ({ row }) => {
        const items: IProduct[] = row.getValue("products");
        return items.length;
      },
    },
    {
      accessorKey: "option",
      header: "",
      cell: ({ row }) => {
        return (
          <div className="flex justify-end">
            <DeliveryNoteDropdown
              id={row.original._id}
              deliveryNumber={row.original.deliveryNumber}
              fetchProducts={fetchProducts}
            />
          </div>
        );
      },
    },
    // {
    //   id: "actions",
    //   cell: ({ row }) => (
    //     <div className="flex gap-2 justify-end">
    // <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
    //   <AlertDialogTrigger asChild>
    //     <Button
    //       variant="outline"
    //       className="p-3 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
    //       onClick={() => setSelectedIds([row.original._id])}
    //     >
    //       <HiOutlineTrash />
    //     </Button>
    //   </AlertDialogTrigger>
    //   <AlertDialogContent>
    //     <AlertDialogHeader>
    //       <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
    //       <AlertDialogDescription>
    //         This action cannot be undone. This will permanently delete{" "}
    //         {selectedIds.length === 1
    //           ? "the selected product"
    //           : `${selectedIds.length} selected products`}
    //         .
    //       </AlertDialogDescription>
    //     </AlertDialogHeader>
    //     <AlertDialogFooter>
    //       <AlertDialogCancel>Cancel</AlertDialogCancel>
    //       <AlertDialogAction onClick={() => handleDelete(selectedIds)}>
    //         Continue
    //       </AlertDialogAction>
    //     </AlertDialogFooter>
    //   </AlertDialogContent>
    // </AlertDialog>
    //     </div>
    //   ),
    // },
  ];

  const handleDelete = async (ids: string[]) => {
    try {
      const response = await fetch("/api/delivery-note", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      });
      const result = await response.json();
      if (response.ok) {
        toast({
          title: result.message,
        });
        fetchProducts();
      } else {
        toast({
          title: "Failed to delete delivery note",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting products:", error);
      toast({
        title: "Error deleting products",
        variant: "destructive",
      });
    } finally {
      setIsAlertOpen(false);
      setSelectedIds([]);
    }
  };

  return (
    <>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Delivery Note <span className="text-gray-500">{data.length}</span>
        </h1>
        <AddDeliveryNoteButton />
      </div>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-8 bg-white rounded-lg mt-8">
          <DataTable
            columns={columns}
            data={data}
            onDelete={(ids) => {
              setSelectedIds(ids);
              setIsAlertOpen(true);
            }}
          />
        </div>
      )}
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete{" "}
              {selectedIds.length === 1
                ? "the selected product"
                : `${selectedIds.length} selected products`}
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDelete(selectedIds)}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default DeliveryNoteList;
