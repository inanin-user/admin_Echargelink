import React, { useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  SortingState,
  getSortedRowModel,
  ColumnFiltersState,
  getFilteredRowModel,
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
import Link from "next/link";
import { IoIosSearch } from "react-icons/io";
import SearchBar from "../SearchBar";
import { SiMicrosoftexcel } from "react-icons/si";
import { format } from "date-fns";
import * as XLSX from "xlsx";
import { Order } from "../../../types/orders";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  // onDelete: (ids: string[]) => void;
}

export function DataTable<TData extends Order, TValue>({
  columns, 
  data,
}: // onDelete,
DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      rowSelection,
      columnFilters,
    },
  });

  const downloadExcel = () => {
    const filteredRows = table.getFilteredRowModel().rows;
    const ws = XLSX.utils.aoa_to_sheet([
      ["Orders"],
      [`Generated on: ${format(new Date(), "dd MMMM yyyy")}`],
      [],
      [
        "Order",
        "Date Created",
        "Customer",
        "Payment",
        "Fulfillment",
        "Total",
        "Items",
      ],
    ]);

    XLSX.utils.sheet_add_json(
      ws,
      filteredRows.map((row) => {
        const item = row.original as TData;
        return {
          Order: item.orderNumber,
          "Date Created": format(
            new Date(item.createdAt),
            "MMM dd, yyyy, h:mm a"
          ),
          Customer: item.name.english,
          Payment: item.paid ? "Paid" : "Unpaid",
          Fulfillment: item.fulfillment ? "Fulfilled" : "Unfulfilled",
          Total: item.total.toFixed(2),
          Items: item.products.length,
        };
      }),
      { origin: "A4" }
    );
    const columnWidths = [
      { wch: 15 },
      { wch: 30 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
    ];
    ws["!cols"] = columnWidths;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");

    XLSX.writeFile(wb, `Orders_${format(new Date(), "dd-MM-yyyy")}.xlsx`);
  };

  return (
    <div>
      <div className="flex justify-between py-4">
        <div className="relative w-full">
          <IoIosSearch className="text-2xl absolute mt-2 ml-2 text-gray-700" />
          {/* <Input
            placeholder="Filter orders..."
            value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            className="max-w-sm pl-10"
          /> */}
          <SearchBar
            placeholder="Filter orders..."
            onChange={(event) => {
              const value = event.target.value.toLowerCase();
              setColumnFilters([
                { id: "name.english", value: value },
                { id: "phoneNumber", value: value },
                { id: "total", value: value },
                { id: "orderNumber", value: value },
              ]);
            }}
          />
        </div>
        <Button
          onClick={downloadExcel}
          variant="outline"
          className=" bg-opacity-0"
        >
          <SiMicrosoftexcel className="text-lg" />
          <p className="ml-2">Export</p>
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="cursor-pointer"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {cell.column.id !== "select" && cell.column.id !== 'option' ? (
                        <Link
                          className="block w-full h-full"
                          href={`/orders/${row.original._id}`}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </Link>
                      ) : (
                        flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )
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
