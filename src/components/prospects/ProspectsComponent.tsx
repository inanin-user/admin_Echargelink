"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { toast } from "@/hooks/use-toast";
import { SkeletonTable } from "./SkeletonTable";
import { Prospect } from "../../../types/prospects";
import EditProspectDialog from "./EditProspectDialog";
import AddProspectDialog from "./AddProspectDialog";

const ProspectsComponent = () => {
  const [data, setData] = useState<Prospect[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(
    null
  ); // State for selected customer
  const [isEditDialogOpen, setEditDialogOpen] = useState(false); // State for edit dialog

  const fetchProspects = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/prospects");
      if (!response.ok) {
        throw new Error("Failed to fetch prospects");
      }
      const result = await response.json();
      setData(result.prospects);
    } catch (error) {
      console.error("Error fetching prospects:", error);
      toast({
        title: "Error fetching prospects",
        description: "Failed to load prospects. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProspects();
  }, []);

  const multiColumnFilterFn: FilterFn<Prospect> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.name.english} ${row.original.email} ${row.original.phoneNumber} ${row.original.address}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Prospect>[] = [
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

  const handleRowClick = (prospect: Prospect) => {
    setSelectedProspect(prospect); // Set the selected customer
    setEditDialogOpen(true); // Open the edit dialog
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Prospects <span className="text-gray-500">{data.length}</span>
        </h1>
        <AddProspectDialog fetchProspects={fetchProspects} />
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
      {selectedProspect && (
        <EditProspectDialog
          prospectInfo={selectedProspect}
          setProspectInfo={setSelectedProspect}
          open={isEditDialogOpen}
          setOpen={setEditDialogOpen}
          fetchProspects={fetchProspects}
        />
      )}
    </div>
  );
};

export default ProspectsComponent;
