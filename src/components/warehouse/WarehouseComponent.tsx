"use client";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "./SkeletonTable";
import { DataTable } from "./DataTable";
import { useToast } from "@/hooks/use-toast";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import AddWarehouseDialog from "./AddWarehouseDialog";
import { Warehouse } from "../../../types/warehouse";
import { Switch } from "../ui/switch";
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
import EditWarehouseDialog from "./EditWarehouseDialog";

const WarehouseComponent = ({
  useWarehouseInventory,
}: {
  useWarehouseInventory: boolean | undefined;
}) => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse>({
    code: "",
    name: "",
    location: "",
  });
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { toast } = useToast();
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);

  const multiColumnFilterFn: FilterFn<Warehouse> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.name} ${row.original.code} ${row.original.location}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Warehouse>[] = [
    {
      accessorKey: "code",
      header: "Code",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const code = row.getValue("code");
        return code;
      },
    },
    {
      accessorKey: "name",
      header: "Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const name: string = row.getValue("name");
        return name;
      },
    },
    {
      accessorKey: "location",
      header: "Location",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const location: string = row.getValue("location");
        return location;
      },
    },
  ];

  const handleRowClick = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setEditDialogOpen(true);
  };

  const fetchWarehouses = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/warehouse");
      if (!response.ok) {
        throw new Error("Failed to fetch warehouses");
      }
      const result = await response.json();
      setData(result.warehouses);
    } catch (error) {
      console.error("Error fetching warehouses:", error);
      toast({
        title: "Error fetching warehouses",
        description: "Failed to load warehouses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const handleWarehouseSwitch = async () => {
    try {
      const response = await fetch("/api/warehouse/enable", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ useWarehouseInventory: !useWarehouseInventory }),
      });

      if (!response.ok) {
        throw new Error("Failed to update warehouse inventory setting");
      }

      // Update local state or perform any necessary actions after success
      window.location.reload(); // Reload page if needed
    } catch (error) {
      console.error("Error updating warehouse inventory:", error);
      toast({
        title: "Update Error",
        description: "Failed to update warehouse inventory. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAlertDialogOpen(false); // Close the dialog after completion
    }
  };

  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Warehouse
          {useWarehouseInventory && (
            <span className="text-gray-500"> {data.length}</span>
          )}
          <AlertDialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
            <AlertDialogTrigger asChild>
              <div className="inline-block">
                <Switch className="ml-4" checked={useWarehouseInventory} />
              </div>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {useWarehouseInventory
                    ? "Turn off warehouse inventory?"
                    : "Turn on warehouse inventory?"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone.{" "}
                  {useWarehouseInventory
                    ? "This will combine all the warehouse inventory."
                    : "This will create a default warehouse and store all the current inventory of the product."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setAlertDialogOpen(false)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction onClick={() => handleWarehouseSwitch()}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </h1>
        {useWarehouseInventory && (
          <AddWarehouseDialog fetchWarehouses={fetchWarehouses} />
        )}
      </div>
      {useWarehouseInventory &&
        (isLoading ? (
          <div className="p-8 bg-white rounded-lg mt-8">
            <SkeletonTable />
          </div>
        ) : (
          <div className="p-8 bg-white rounded-lg mt-8">
            <DataTable
              columns={columns}
              data={data}
              onRowClick={handleRowClick}
            />
          </div>
        ))}
      {
        <EditWarehouseDialog
          fetchWarehouses={fetchWarehouses}
          isOpen={editDialogOpen}
          setIsOpen={setEditDialogOpen}
          selectedWarehouse={selectedWarehouse}
        />
      }
    </div>
  );
};

export default WarehouseComponent;
