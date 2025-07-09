"use client";
import React, { useEffect, useState } from "react";
import { StockTake } from "../../../types/stockTake";
import { useToast } from "@/hooks/use-toast";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { format } from "date-fns";
import { SkeletonTable } from "../SkeletonTable";
import { DataTable } from "./DataTable";
import AddDefectiveProductComponent from "./AddDefectiveProductComponent";

const StockTakeComponent = ({
  useWarehouseInventory,
}: {
  useWarehouseInventory: boolean;
}) => {
  const [data, setData] = useState<StockTake[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const multiColumnFilterFn: FilterFn<StockTake> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.username} ${row.original.title} ${row.original.description} ${
      row.original.warehouseQuantity &&
      row.original.warehouseQuantity
        .filter((warehouse) => warehouse.quantity > 0)
        .map((warehouse) => `${warehouse.warehouseCode}: ${warehouse.quantity}`)
        .join(", ")
    } ${row.original.sku} ${row.original.variant}  ${
      row.original.initialWarehouseQuantity &&
      row.original.initialWarehouseQuantity
        .filter((warehouse) => warehouse.quantity > 0)
        .map((warehouse) => `${warehouse.warehouseCode}: ${warehouse.quantity}`)
        .join(", ")
    } ${row.original.quantity} ${row.original.initialQuantity}`;

    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<StockTake>[] = [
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
      accessorKey: "initialQuantity",
      header: "Initial Quantity",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        if (
          row.original.useWarehouseInventory &&
          row.original.initialWarehouseQuantity &&
          row.original.warehouseQuantity
        ) {
          return row.original.initialWarehouseQuantity
            .filter((initialWarehouse) =>
              row.original.warehouseQuantity?.some(
                (warehouseQuantity) =>
                  warehouseQuantity.warehouseCode ===
                    initialWarehouse.warehouseCode &&
                  warehouseQuantity.quantity > 0
              )
            )
            .map(
              (warehouse) => `${warehouse.warehouseCode}: ${warehouse.quantity}`
            )
            .join(", ");
        } else {
          return row.original.initialQuantity;
        }
      },
    },
    {
      accessorKey: "quantity",
      header: "Quantity",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        if (
          row.original.useWarehouseInventory &&
          row.original.warehouseQuantity
        ) {
          return row.original.warehouseQuantity
            .filter((warehouse) => warehouse.quantity > 0)
            .map(
              (warehouse) => `${warehouse.warehouseCode}: ${warehouse.quantity}`
            )
            .join(", ");
        } else {
          return row.original.quantity;
        }
      },
    },
    {
      accessorKey: "description",
      header: "Description",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const description: string = row.getValue("description");
        return description;
      },
    },
  ];

  const fetchStockTake = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/stock-take");
      if (!response.ok) {
        throw new Error("Failed to fetch stock take");
      }
      const result = await response.json();
      setData(result.stockTake);
    } catch (error) {
      console.error("Error fetching stock take:", error);
      toast({
        title: "Error fetching stock take",
        description: "Failed to load stock take. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStockTake();
  }, []);

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Stock Take
          <span className="text-gray-500"> {data.length}</span>
        </h1>
        <AddDefectiveProductComponent
          useWarehouseInventory={useWarehouseInventory}
          fetchStockTake={fetchStockTake}
        />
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
    </div>
  );
};

export default StockTakeComponent;
