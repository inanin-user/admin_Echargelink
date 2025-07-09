"use client";
import { useToast } from "@/hooks/use-toast";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "../SkeletonTable";
import { DataTable } from "./DataTable";
import {
  StockTransfer,
  StockTransferProduct,
} from "../../../types/stockTransfer";
import AddStockTransfer from "./AddStockTransfer";
import UpdateStockTransfer from "./UpdateStockTransfer";

const StockTransferComponent = ({
  useWarehouseInventory,
}: {
  useWarehouseInventory: boolean;
}) => {
  const [data, setData] = useState<StockTransfer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [selectedStockTransfer, setSelectedStockTransfer] =
    useState<StockTransfer | null>(null);
  const [updateStockTransferDialogOpen, setUpdateStockTransferDialogOpen] =
    useState(false);

  const multiColumnFilterFn: FilterFn<StockTransfer> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.username} ${row.original.title} ${row.original.sku} ${row.original.variant} ${`${row.original.transferFrom.warehouseCode}: ${row.original.transferFrom.quantity}`} ${row.original.transferTo
      .filter((warehouse) => warehouse.quantity > 0)
      .map((warehouse) => `${warehouse.warehouseCode}: ${warehouse.quantity}`)
      .join(", ")}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };
  const columns: ColumnDef<StockTransfer>[] = [
    {
      accessorKey: "createdAt",
      header: "Date",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const date: string = row.getValue("createdAt");
        return format(date, "MMM dd, yyyy, h:mm a");
      },
    },
    {
      accessorKey: "username",
      header: "User",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const username: string = row.getValue("username");
        return username;
      },
    },
    {
      accessorKey: "sku",
      header: "SKU",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const sku: string = row.getValue("sku");
        return sku;
      },
    },
    {
      accessorKey: "title",
      header: "Product Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const title: string = row.getValue("title");
        return title;
      },
    },
    {
      accessorKey: "variant",
      header: "Variant",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const variant: string = row.getValue("variant");
        return variant;
      },
    },
    {
      accessorKey: "transferFrom",
      header: "Transfer From",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        return `${row.original.transferFrom.warehouseCode}: ${row.original.transferFrom.quantity}`;
      },
    },
    {
      accessorKey: "transferTo",
      header: "Transfer To",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        return row.original.transferTo
          .filter((warehouse) => warehouse.quantity > 0)
          .map(
            (warehouse) => `${warehouse.warehouseCode}: ${warehouse.quantity}`
          )
          .join(", ");
      },
    },
    {
      accessorKey: "confirmed",
      header: "Confirmed",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        return row.original.confirmed ? "Confirmed" : "Draft";
      },
    },
  ];

  const fetchStockTransfer = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/stock-transfer");
      if (!response.ok) {
        throw new Error("Failed to fetch stock transfer");
      }
      const result = await response.json();
      setData(result.stockTransfer);
    } catch (error) {
      console.error("Error fetching stock transfer:", error);
      toast({
        title: "Error fetching stock transfer",
        description: "Failed to load stock transfer. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStockTransfer();
  }, []);

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Stock Transfer
          <span className="text-gray-500"> {data.length}</span>
        </h1>
        <AddStockTransfer
          useWarehouseInventory={useWarehouseInventory}
          fetchStockTransfer={fetchStockTransfer}
        />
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
            setSelectedStockTransfer={setSelectedStockTransfer}
            setUpdateStockTransferDialogOpen={setUpdateStockTransferDialogOpen}
          />
        </div>
      )}
      <UpdateStockTransfer
        selectedStockTransfer={selectedStockTransfer}
        updateStockTransferDialogOpen={updateStockTransferDialogOpen}
        setUpdateStockTransferDialogOpen={setUpdateStockTransferDialogOpen}
        fetchStockTransfer={fetchStockTransfer}
      />
    </div>
  );
};

export default StockTransferComponent;
