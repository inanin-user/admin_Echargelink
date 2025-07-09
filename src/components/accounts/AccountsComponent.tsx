"use client";
import React, { useEffect, useState } from "react";
import { Checkbox } from "../ui/checkbox";
import { ResetPassword } from "./ResetPassword";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";
import { PromoteUserLevel } from "./PromoteUserLevel";
import { DemoteUserLevel } from "./DemoteUserLevel";
import { DataTable } from "./DataTable";
import { BackendUser } from "../../../types/accounts";
import { ColumnDef, FilterFn, Table } from "@tanstack/react-table";
import { RestrictionModal } from "./RestrictionModal";
import { Client } from "../../../types/client";

const AccountsComponent = ({ currentUser }: { currentUser: BackendUser }) => {
  const [data, setData] = useState<BackendUser[]>([]);
  const [clientData, setClientData] = useState<Client[]>([]);

  const multiColumnFilterFn: FilterFn<BackendUser> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.username} ${row.original.level} ${row.original.client}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<BackendUser>[] = [
    {
      id: "select",
      // header: ({ table }) => {
      //   return (
      //     <Checkbox
      //       checked={table.getIsAllPageRowsSelected()}
      //       onCheckedChange={(value) =>
      //         table.toggleAllPageRowsSelected(!!value)
      //       }
      //       aria-label="Select all"
      //     />
      //   );
      // },
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "username",
      header: "Username",
      filterFn: multiColumnFilterFn,
    },
    {
      accessorKey: "level",
      header: "Level",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const level = row.original.level;
        let role = "";
        if (level === 3) {
          role = "User";
        } else if (level === 2) {
          role = "Admin";
        } else if (level === 1) {
          role = "Super Admin";
        }
        return `${row.original.level}\xa0\xa0\xa0(${role})`;
      },
    },
    ...(!currentUser.client
      ? [
          {
            accessorKey: "client",
            header: "Client",
            filterFn: multiColumnFilterFn,
          },
        ]
      : []),
    {
      id: "actions",
      cell: ({ row }) => {
        console.log(currentUser, row.original.username);
        if (currentUser && row.original.username === currentUser.username) {
          return null;
        }
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex justify-end">
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PromoteUserLevel
                id={row.original._id}
                username={row.original.username}
                userLevel={row.original.level}
                fetchData={fetchData}
                currentUserLevel={currentUser ? currentUser.level : 0}
              />
              <DemoteUserLevel
                id={row.original._id}
                username={row.original.username}
                userLevel={row.original.level}
                fetchData={fetchData}
                currentUserLevel={currentUser ? currentUser.level : 0}
              />
              <RestrictionModal
                id={row.original._id}
                username={row.original.username}
                restriction={row.original.restriction}
                fetchData={fetchData}
                userLevel={row.original.level}
              />
              <ResetPassword
                id={row.original._id}
                username={row.original.username}
                // level={row.original.level}
                fetchData={fetchData}
              />
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const fetchData = async () => {
    try {
      const response = await fetch("/api/admin");
      const result = await response.json();

      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const response = await fetch("/api/client");
        const result = await response.json();
        setClientData(result.clients);
      } catch (error) {
        console.error("Error fetching client data:", error);
      }
    };
    fetchClient();
  }, []);

  useEffect(() => {
    const initialFetchData = async () => {
      try {
        const response = await fetch(`/api/admin`);
        const initialData = await response.json();

        setData(initialData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    initialFetchData();
  }, []);

  return (
    <div>
      <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
        Manage Accounts
      </h1>
      <DataTable
        columns={columns}
        data={data}
        fetchData={fetchData}
        currentUser={currentUser}
        clientData={clientData}
      />
    </div>
  );
};

export default AccountsComponent;
