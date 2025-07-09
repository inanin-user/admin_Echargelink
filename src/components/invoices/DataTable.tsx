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
import SearchBar from "../SearchBar";
import * as XLSX from "xlsx";
import { format } from "date-fns";
import { Quotation } from "../../../types/quotations";
import { SiMicrosoftexcel } from "react-icons/si";
import { InvoiceType } from "../../../types/invoice";
import { HiOutlineTrash } from "react-icons/hi";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  onDelete: (ids: string[]) => void;
}

export function DataTable<TData extends InvoiceType, TValue>({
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
      ["Invoices"],
      [`Generated on: ${format(new Date(), "dd MMMM yyyy")}`],
      [],
      [
        "Invoice Number",
        "Date",
        "Title",
        "Customer",
        "Total",
        "Payment Type",
        "Due Date",
        "Status",
      ],
    ]);

    XLSX.utils.sheet_add_json(
      ws,
      filteredRows.map((row) => {
        const item = row.original as TData;
        let dueDate = "";

        if (item.paymentType === "balance") {
          dueDate = item.dueDate ? format(item.dueDate, "dd/MM/yyyy") : "";
        } else if (item.paymentType === "deposit") {
          dueDate = item.depositDetails?.depositDueDate
            ? `Deposit: ${(item.depositDetails.depositDueDate, "dd/MM/yyyy")}, \n
          Balance: ${(item.depositDetails.balanceDueDate, "dd/MM/yyyy")}
          `
            : "";
        } else {
          dueDate = item.installmentDetails?.installments
            ? `First: ${format(
                item.installmentDetails.installments[0].dueDate,
                "dd/MM/yyyy"
              )}, \n
          Last: ${format(
            item.installmentDetails.installments[
              item.installmentDetails.installments.length - 1
            ].dueDate,
            "dd/MM/yyyy"
          )}, \n
          Installments: ${item.installmentDetails.numberOfInstallments}
          `
            : "";
        }

        return {
          "Invoice Number": item.invoiceNumber,
          Date: format(new Date(item.createdAt), "dd/MM/yyyy hh:mm:ss"),
          Title: item.title,
          Customer: item.customerInfo.name.english,
          Total: item.total,
          "Payment Type": item.paymentType,
          "Due Date": dueDate,
          Status: item.status,
        };
      }),
      { origin: "A4" }
    );
    const columnWidths = [
      { wch: 20 },
      { wch: 30 },
      { wch: 30 },
      { wch: 30 },
      { wch: 15 },
      { wch: 15 },
      { wch: 40 },
      { wch: 15 },
    ];
    ws["!cols"] = columnWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Invoices");

    XLSX.writeFile(wb, `invoices_${format(new Date(), "dd-MM-yyyy")}.xlsx`);
  };

  return (
    <div>
      <div className="flex justify-between py-4">
        <SearchBar
          placeholder="Filter invoices..."
          onChange={(event) => {
            const value = event.target.value.toLowerCase();
            setColumnFilters([
              { id: "invoiceNumber", value: value },
              { id: "title", value: value },
              { id: "name.english", value: value },
              { id: "status", value: value },
            ]);
          }}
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
                          href={`/invoices/${row.original._id}`}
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
