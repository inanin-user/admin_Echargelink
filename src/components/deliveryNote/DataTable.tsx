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
import Link from "next/link";
import { IoIosSearch } from "react-icons/io";
import SearchBar from "../SearchBar";
import { SiMicrosoftexcel } from "react-icons/si";
import { format } from "date-fns";
import * as XLSX from "xlsx";
import { DeliveryNote } from "../../../types/deliveryNote";
import { HiOutlineTrash } from "react-icons/hi";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  onDelete: (ids: string[]) => void;
}

export function DataTable<TData extends DeliveryNote, TValue>({
  columns,
  data,
  onDelete,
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
      ["Delivery Notes"],
      [`Generated on: ${format(new Date(), "dd MMMM yyyy")}`],
      [],
      ["Delivery Note", "Date Created", "Customer", "Total", "Items"],
    ]);

    XLSX.utils.sheet_add_json(
      ws,
      filteredRows.map((row) => {
        const item = row.original as TData;
        return {
          Delivery: item.deliveryNumber,
          "Date Created": format(
            new Date(item.createdAt),
            "MMM dd, yyyy, h:mm a"
          ),
          Customer: item.customerInfo.name.english,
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
    ];
    ws["!cols"] = columnWidths;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Delivery Notes");

    XLSX.writeFile(
      wb,
      `Delivery_Notes_${format(new Date(), "dd-MM-yyyy")}.xlsx`
    );
  };

  return (
    <div>
      <div className="flex justify-between py-4">
        <div className="relative w-full">
          <SearchBar
            placeholder="Filter Delivery Notes..."
            onChange={(event) => {
              const value = event.target.value.toLowerCase();
              setColumnFilters([
                { id: "name.english", value: value },
                { id: "phoneNumber", value: value },
                { id: "total", value: value },
                { id: "deliveryNumber", value: value },
              ]);
            }}
          />
        </div>
        <div className="flex gap-3">
          <Button
            variant="destructive"
            size="sm"
            className="flex gap-2"
            onClick={() => {
              const selectedIds = table
                .getSelectedRowModel()
                .rows.map((row) => (row.original as TData)._id);
              onDelete(selectedIds);
            }}
            disabled={Object.keys(rowSelection).length === 0}
          >
            <HiOutlineTrash />
            Delete Selected
          </Button>
          <Button
            onClick={downloadExcel}
            variant="outline"
            className=" bg-opacity-0"
          >
            <SiMicrosoftexcel className="text-lg" />
            <p className="ml-2">Export</p>
          </Button>
        </div>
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
                      {cell.column.id !== "select" &&
                      cell.column.id !== "option" ? (
                        <Link
                          className="block w-full h-full"
                          href={`/deliverynote/${row.original._id}`}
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
