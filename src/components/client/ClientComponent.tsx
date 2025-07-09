"use client";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "./SkeletonTable";
import { DataTable } from "./DataTable";
import { useToast } from "@/hooks/use-toast";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import AddWarehouseDialog from "./AddClientDialog";
import { Client } from "../../../types/client";
import AddClientDialog from "./AddClientDialog";

const ClientComponent = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { toast } = useToast();

  const multiColumnFilterFn: FilterFn<Client> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.name}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Client>[] = [
    {
      accessorKey: "name",
      header: "Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const name: string = row.getValue("name");
        return name;
      },
    },
  ];

  const handleRowClick = (client: Client) => {
    setSelectedClient(client);
    setEditDialogOpen(true);
  };

  const fetchClients = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/client");
      if (!response.ok) {
        throw new Error("Failed to fetch clients");
      }
      const result = await response.json();
      setData(result.clients);
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast({
        title: "Error fetching clients",
        description: "Failed to load clients. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Client <span className="text-gray-500">{data.length}</span>
        </h1>
        <AddClientDialog fetchClients={fetchClients} />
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
          />
        </div>
      )}
    </div>
  );
};

export default ClientComponent;
