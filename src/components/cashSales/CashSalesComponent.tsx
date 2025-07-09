"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { SkeletonTable } from "../SkeletonTable";
import { Order, IProduct } from "../../../types/orders";
import { format } from "date-fns";
import OrderDropdown from "./OrderDropdown";

const CashSalesComponent = () => {
  const [data, setData] = useState<Order[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  console.log(data);
  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/cash-sales");
      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }
      const result = await response.json();
      setData(result.orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Error fetching orders",
        description: "Failed to load orders. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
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

  const multiColumnFilterFn: FilterFn<Order> = (row, columnId, filterValue) => {
    const searchableRowContent = `${row.original.name.english} ${row.original.phoneNumber} ${row.original.total} ${row.original.orderNumber}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Order>[] = [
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
      accessorKey: "orderNumber",
      filterFn: multiColumnFilterFn,
      header: "Order",
      cell: ({ row }) => {
        const orderNumber: number = row.getValue("orderNumber");

        return <div>#{orderNumber}</div>;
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
      accessorKey: "name",
      filterFn: multiColumnFilterFn,
      header: "Customer",
      cell: ({ row }) => {
        const name: {
          english: string;
          chinese: string;
        } = row.getValue("name");
        return (
          <div>
            {name.english && name.chinese
              ? `${name.english} (${name.chinese})`
              : name.english || name.chinese}
          </div>
        );
      },
    },
    {
      accessorKey: "paid",
      header: "Payment",
      cell: ({ row }) => {
        const paid: boolean = row.getValue("paid");
        if (row.original.void) {
          return (
            <div className="w-20 bg-gray-500 text-white text-center py-1 text-xs">
              Void
            </div>
          );
        }
        return paid ? (
          <div className="w-20 bg-green-200 text-center py-1 text-xs">Paid</div>
        ) : (
          <div className="w-20 bg-red-200 text-center py-1 text-xs">Unpaid</div>
        );
      },
    },
    {
      accessorKey: "fulfillment",
      header: "Fulfillment",
      cell: ({ row }) => {
        const fulfillment: boolean = row.getValue("fulfillment");
        if (row.original.void) {
          return (
            <div className="w-20 bg-gray-500 text-white text-center py-1 text-xs">
              Void
            </div>
          );
        }
        return fulfillment ? (
          <div className="w-20 bg-green-200 text-center py-1 text-xs">
            Fulfilled
          </div>
        ) : (
          <div className="w-20 bg-red-200 text-center py-1 text-xs">
            Unfulfilled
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
        if (!row.original.void) {
          return (
            <OrderDropdown
              id={row.original._id}
              // fetchQuotations={fetchQuotations}
              orderNumber={row.original.orderNumber}
              fetchOrders={fetchOrders}
            />
          );
        }
      },
    },
  ];

  return (
    <>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Cash Sales <span className="text-gray-500">{data.length}</span>
        </h1>
      </div>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-8 bg-white rounded-lg mt-8">
          <DataTable columns={columns} data={data} />
        </div>
      )}
    </>
  );
};

export default CashSalesComponent;
