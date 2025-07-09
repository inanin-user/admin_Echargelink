"use client";
import React, { useState, useEffect } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  ColumnDef,
  ColumnFiltersState,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddModal } from "./AddModal";
import { DeleteAlert } from "./DeleteAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { BackendUser } from "../../../types/accounts";
import { Client } from "../../../types/client";

const SkeletonTable = () => (
  <div className="rounded-md border">
    <Table>
      <TableHeader>
        <TableRow>
          {Array(5)
            .fill(0)
            .map((_, index) => (
              <TableHead key={index}>
                <Skeleton className="h-8 w-full" />
              </TableHead>
            ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array(5)
          .fill(0)
          .map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {Array(5)
                .fill(0)
                .map((_, cellIndex) => (
                  <TableCell key={cellIndex}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                ))}
            </TableRow>
          ))}
      </TableBody>
    </Table>
  </div>
);

export function DataTable({
  columns,
  data,
  fetchData,
  currentUser,
  clientData
}: {
  columns: ColumnDef<BackendUser>[];
  data: BackendUser[];
  fetchData: () => Promise<void>;
  currentUser: BackendUser;
  clientData: Client[]
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});

  useEffect(() => {
    if (data.length > 0) {
      setIsLoading(false);
    }
  }, [data]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    // onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    // onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  const handleDelete = async () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const idsToDelete = selectedRows
      .map((row) => row.original._id)
      .filter((id) => id !== currentUser._id); // Prevent deleting current user

    try {
      const response = await fetch("/api/admin/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: idsToDelete }),
      });

      if (response.ok) {
        console.log("Accounts deleted successfully");
        fetchData(); // Refresh the data
      } else {
        console.error("Failed to delete accounts:", response.statusText);
      }
    } catch (error) {
      console.error("Error deleting accounts:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 bg-white rounded-lg mt-8">
        <div className="flex flex-row justify-between items-start sm:items-center py-4 gap-4">
          <Skeleton className="h-10 w-full sm:max-w-sm" />
          <div className="flex gap-3">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <SkeletonTable />
        <div className="flex items-center justify-end space-x-2 py-4">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-white rounded-lg mt-8">
      <div className="flex flex-row justify-between items-start sm:items-center py-4 gap-4">
        <Input
          placeholder={`Filter Users...`}
          value={String(table.getColumn("username")?.getFilterValue() ?? "")} // Ensure it's a string
          onChange={(event) => {
            const value = event.target.value.toLowerCase();
            // table.getColumn("username")?.setFilterValue(event.target.value);
            setColumnFilters([
              {id: 'username', value: value},
              {id: "level", value: value}
            ])
          }}
          className="w-full sm:max-w-sm"
        />
        <div className="flex gap-3">
          <DeleteAlert
            selectedRows={table
              .getFilteredSelectedRowModel()
              .rows.map((row) => row.original._id)}
            onDelete={handleDelete}
          />
          <AddModal fetchData={fetchData} clientData={clientData} currentUser={currentUser}/>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {cell.column.id === "select" &&
                      row.original.username === currentUser.username
                        ? null // Don't render checkbox for current user
                        : flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
