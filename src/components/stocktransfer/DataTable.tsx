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
import * as XLSX from "xlsx";
import { format } from "date-fns";
import { StockTake } from "../../../types/stockTake";
import { StockTransfer } from "../../../types/stockTransfer";
import SearchBar from "../SearchBar";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  setSelectedStockTransfer: React.Dispatch<React.SetStateAction<StockTransfer | null>>
  setUpdateStockTransferDialogOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export function DataTable<TData extends StockTransfer, TValue>({
  columns,
  data,
  setSelectedStockTransfer,
  setUpdateStockTransferDialogOpen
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
      ["Stock Transfer"],
      [`Generated on: ${format(new Date(), "dd MMMM yyyy")}`],
      [],
      [
        "Date",
        "User",
        "SKU",
        "Product Name",
        "Variant",
        "Transfer From",
        "Transfer To",
      ],
    ]);

    XLSX.utils.sheet_add_json(
      ws,
      filteredRows.map((row) => {
        const item = row.original as TData;
        return {
          Date: format(new Date(item.createdAt), "MMM dd, yyyy, h:mm a"),
          User: item.username,
          SKU: item.sku,
          "Product Name": item.title,
          Variant: item.variant,
          "Transfer From": `${item.transferFrom.warehouseCode}: ${item.transferFrom.quantity}`,
          "Transfer To": item.transferTo
            .filter((warehouse) => warehouse.quantity > 0)
            .map(
              (warehouse) => `${warehouse.warehouseCode}: ${warehouse.quantity}`
            )
            .join(", "),
        };
      }),
      { origin: "A4" }
    );
    const columnWidths = [
      { wch: 30 },
      { wch: 15 },
      { wch: 15 },
      { wch: 50 },
      { wch: 30 },
      { wch: 30 },
      { wch: 50 },
    ];
    ws["!cols"] = columnWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stock Transfer");

    XLSX.writeFile(
      wb,
      `stock_transfer_${format(new Date(), "dd-MM-yyyy")}.xlsx`
    );
  };

  return (
    <div>
      <div className="flex justify-between py-4">
        <SearchBar
          placeholder="Filter Stock Transfer..."
          onChange={(event) => {
            const value = event.target.value.toLowerCase();
            setColumnFilters([
              { id: "username", value: value },
              { id: "page", value: value },
              { id: "title", value: value },
            ]);
          }}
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
                  onClick={() => {
                    if (!row.original.confirmed) {
                    setSelectedStockTransfer(row.original as StockTransfer);
                    setUpdateStockTransferDialogOpen(true);
                    }
                  }}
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
