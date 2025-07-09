"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { toast } from "@/hooks/use-toast";
import { SkeletonTable } from "./SkeletonTable";
import { Customer } from "../../../types/customers";
import AddCustomerDialog from "./AddCustomerDialog";
import EditCustomerDialog from "./EditCustomerDialog"; // Import the EditCustomerDialog
import { BackendUser } from "../../../types/accounts";

const CustomersComponent = ({ currentUser }: { currentUser: BackendUser }) => {
  const [data, setData] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  ); // State for selected customer
  const [isEditDialogOpen, setEditDialogOpen] = useState(false); // State for edit dialog

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/customers");
      if (!response.ok) {
        throw new Error("Failed to fetch customers");
      }
      const result = await response.json();
      setData(result.customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast({
        title: "Error fetching customers",
        description: "Failed to load customers. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const multiColumnFilterFn: FilterFn<Customer> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.name.english} ${row.original.email} ${row.original.phoneNumber} ${row.original.address}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Customer>[] = [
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

  const handleRowClick = (customer: Customer) => {
    setSelectedCustomer(customer); // Set the selected customer
    setEditDialogOpen(true); // Open the edit dialog
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Customers <span className="text-gray-500">{data.length}</span>
        </h1>
        <AddCustomerDialog fetchCustomers={fetchCustomers} />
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
      {selectedCustomer && (
        <EditCustomerDialog
          customerInfo={selectedCustomer}
          setCustomerInfo={setSelectedCustomer}
          open={isEditDialogOpen}
          setOpen={setEditDialogOpen}
          fetchCustomers={fetchCustomers}
        />
      )}
    </div>
  );
};

export default CustomersComponent;
