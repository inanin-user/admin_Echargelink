"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { toast } from "@/hooks/use-toast";
import { SkeletonTable } from "./SkeletonTable";
import { Supplier } from "../../../types/suppliers";
import AddSupplierDialog from "./AddSupplierDialog";
import { EditSupplierDialog } from "./EditSupplierDialog"; // Import the EditCustomerDialog

const SuppliersComponent = () => {
  const [data, setData] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null
  ); // State for selected customer
  const [isEditDialogOpen, setEditDialogOpen] = useState(false); // State for edit dialog

  const fetchSuppliers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/suppliers");
      if (!response.ok) {
        throw new Error("Failed to fetch suppliers");
      }
      const result = await response.json();
      setData(result.suppliers);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      toast({
        title: "Error fetching suppliers",
        description: "Failed to load suppliers. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const multiColumnFilterFn: FilterFn<Supplier> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.name.english} ${row.original.email} ${row.original.phoneNumber} ${row.original.address}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Supplier>[] = [
    {
      accessorKey: "name",
      header: "Name",
      filterFn: multiColumnFilterFn,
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
      accessorKey: "phoneNumber",
      header: "Phone Number",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const phoneNumber: string = row.getValue("phoneNumber");
        return phoneNumber;
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const email: string = row.getValue("email");
        return email;
      },
    },
    {
      accessorKey: "address",
      header: "Address",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const address: {
          english: string;
          chinese: string;
        } = row.getValue("address");
        return (
          <div>
            {address.english && address.chinese
              ? `${address.english} (${address.chinese})`
              : address.english || address.chinese}
          </div>
        );
      },
    },
  ];

  const handleRowClick = (supplier: Supplier) => {
    setSelectedSupplier(supplier); // Set the selected customer
    setEditDialogOpen(true); // Open the edit dialog
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Suppliers <span className="text-gray-500">{data.length}</span>
        </h1>
        <AddSupplierDialog fetchSuppliers={fetchSuppliers} />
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
            onRowClick={handleRowClick}
          />{" "}
          {/* Pass the row click handler */}
        </div>
      )}
      {selectedSupplier && (
        <EditSupplierDialog
          supplierInfo={selectedSupplier}
          setSupplierInfo={setSelectedSupplier}
          open={isEditDialogOpen}
          setOpen={setEditDialogOpen}
          fetchSuppliers={fetchSuppliers}
        />
      )}
    </div>
  );
};

export default SuppliersComponent;
