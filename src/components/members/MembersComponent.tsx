"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { toast } from "@/hooks/use-toast";
import { BackendUser } from "../../../types/accounts";
import { SkeletonTable } from "../SkeletonTable";
import { User } from "../../../types/frontendUsers";

const MembersComponent = ({ currentUser }: { currentUser: BackendUser }) => {
  const [data, setData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isEditDialogOpen, setEditDialogOpen] = useState(false); // State for edit dialog

  const fetchMembers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/members");
      if (!response.ok) {
        throw new Error("Failed to fetch members");
      }
      const result = await response.json();
      setData(result.users);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error fetching users",
        description: "Failed to load users. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const multiColumnFilterFn: FilterFn<User> = (row, columnId, filterValue) => {
    const searchableRowContent = `${row.original.email} ${row.original.phoneNumber} ${row.original.name}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: "Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const name: string = row.getValue("name");
        return <div>{name}</div>;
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
      accessorKey: "points",
      header: "Points",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const points: number = row.getValue("points");
        return points;
      },
    },
  ];

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Members <span className="text-gray-500">{data.length}</span>
        </h1>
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
            // onRowClick={handleRowClick}
          />{" "}
          {/* Pass the row click handler */}
        </div>
      )}
    </div>
  );
};

export default MembersComponent;
