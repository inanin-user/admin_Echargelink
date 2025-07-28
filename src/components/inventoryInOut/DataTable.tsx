"use client";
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
import { FaAngleUp, FaAngleDown } from "react-icons/fa6";
import { SiMicrosoftexcel } from "react-icons/si";
import * as XLSX from 'xlsx';
import { format } from "date-fns";
import { InventoryLog } from "../../../types/inventoryInOut";

interface DataTableProps {
  data: InventoryLog[];
}

export function DataTable({ data }: DataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const columns: ColumnDef<InventoryLog>[] = [
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => {
        const date = new Date(row.getValue("date"));
        return format(date, "MMM dd, yyyy, h:mm a");
      },
    },
    {
      accessorKey: "productName",
      header: "Product Name",
      cell: ({ row }) => <div>{row.getValue("productName")}</div>,
    },
    {
      accessorKey: "productId",
      header: "Product ID",
      cell: ({ row }) => <div className="text-gray-500 text-sm">{row.getValue("productId")}</div>,
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.getValue("type") as string;
        return (
          <div className={`${type === "IN" ? "text-green-600" : "text-red-600"} font-medium`}>
            {type}
          </div>
        );
      },
    },
    {
      accessorKey: "quantity",
      header: "Quantity Changed",
      cell: ({ row }) => {
        const quantity = parseFloat(row.getValue("quantity"));
        const formatted = Math.abs(quantity).toString();
        return (
          <div className={`font-medium ${quantity > 0 ? "text-green-600" : "text-red-600"}`}>
            {quantity > 0 ? "+" : "-"}{formatted}
          </div>
        );
      },
    },
    {
      accessorKey: "oldQuantity",
      header: "Previous Qty",
    },
    {
      accessorKey: "newQuantity",
      header: "New Qty",
    },
    {
      accessorKey: "description",
      header: "Description",
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  const downloadExcel = () => {
    const filteredRows = table.getFilteredRowModel().rows;
    
    const ws = XLSX.utils.aoa_to_sheet([
      ["Inventory In/Out Records"], 
      [`Generated on: ${format(new Date(), "dd MMMM yyyy")}`],
      [],
      ['Date', 'Product Name', 'Product ID', 'Type', 'Quantity Changed', 'Previous Qty', 'New Qty', 'Description']
    ]);
  
    XLSX.utils.sheet_add_json(
      ws, 
      filteredRows.map(row => {
        const item = row.original;
        return {
          Date: format(new Date(item.date), "MMM dd, yyyy, h:mm a"),
          'Product Name': item.productName,
          'Product ID': item.productId,
          Type: item.type,
          'Quantity Changed': item.quantity > 0 ? `+${item.quantity}` : item.quantity,
          'Previous Qty': item.oldQuantity,
          'New Qty': item.newQuantity,
          Description: item.description
        };
      }),
      { origin: "A4" }
    );
    
    const columnWidths = [
      { wch: 30 }, // Date
      { wch: 30 }, // Product Name
      { wch: 15 }, // Product ID
      { wch: 10 }, // Type
      { wch: 15 }, // Quantity Changed
      { wch: 15 }, // Previous Qty
      { wch: 15 }, // New Qty
      { wch: 50 }, // Description
    ];
    ws["!cols"] = columnWidths;
  
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventory Records");
  
    XLSX.writeFile(wb, `inventory_records_${format(new Date(), "dd-MM-yyyy")}.xlsx`);
  };

  return (
    <div>
      <div className="flex justify-between py-4">
        <Input
          placeholder="Filter records..."
          onChange={(event) => {
            const value = event.target.value;
            setColumnFilters([
              { id: "productName", value: value },
              { id: "productId", value: value },
              { id: "description", value: value },
              { id: "type", value: value },
            ]);
          }}
          className="max-w-sm"
        />
        <div className="flex gap-3">
          <Button
            onClick={downloadExcel}
            variant="outline"
            className="w-full bg-opacity-0"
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
                    <TableHead
                      key={header.id}
                      className="cursor-pointer"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {header.isPlaceholder ? null : (
                        <div className="flex items-center">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {{
                            asc: <FaAngleUp className="ml-1" />,
                            desc: <FaAngleDown className="ml-1" />,
                          }[header.column.getIsSorted() as string] ?? null}
                        </div>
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
                      {flexRender(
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