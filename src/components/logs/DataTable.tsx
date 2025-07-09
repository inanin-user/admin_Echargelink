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
import { HiOutlineTrash } from "react-icons/hi";
import { SiMicrosoftexcel } from "react-icons/si";
import * as XLSX from 'xlsx'
import { format } from "date-fns";
import { Log } from "../../../types/logs";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  onDelete: (ids: string[]) => void;
}

export function DataTable<TData extends Log, TValue>({
  columns,
  data,
  onDelete,
}: DataTableProps<TData, TValue>) {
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
      ["Logs"], 
      [`Generated on: ${format(new Date(), "dd MMMM yyyy")}`],
      [],
      ['Date', 'User', 'Function', 'Message']
    ])
  
    XLSX.utils.sheet_add_json(
      ws, 
      filteredRows.map(row => {
        const item = row.original as TData;
        return {
          Date: format(new Date(item.createdAt), "MMM dd, yyyy, h:mm a"),
          User: item.username,
          Function: item.page,
          Message: item.title
        };
      }),
      { origin: "A4" }
    )
    const columnWidths = [
      { wch: 30 },
      { wch: 15 },
      { wch: 15 },
      { wch: 50 },
    ];
    ws["!cols"] = columnWidths;
  
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Logs");
  
    XLSX.writeFile(wb, `logs_${format(new Date(), "dd-MM-yyyy")}.xlsx`);
  }

  return (
    <div>
      <div className="flex justify-between py-4">
        <Input
          placeholder="Filter logs..."
          onChange={(event) => {
            const value = event.target.value.toLowerCase();
            setColumnFilters([
              { id: "username", value: value },
              { id: "page", value: value },
              { id: "title", value: value },
            ]);
          }}
          className="max-w-sm"
        />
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
