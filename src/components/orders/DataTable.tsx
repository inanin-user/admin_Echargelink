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
import {
  format,
  subDays,
  subMonths,
  subWeeks,
  isWithinInterval,
} from "date-fns";
import * as XLSX from "xlsx";
import { Order } from "../../../types/orders";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [dateRange, setDateRange] = useState<string>("all");

  // Filter data based on date range
  const filteredData = React.useMemo(() => {
    if (!dateFrom && !dateTo) return data;

    return data.filter((item) => {
      const orderDate = new Date(item.createdAt);

      if (dateFrom && dateTo) {
        return isWithinInterval(orderDate, { start: dateFrom, end: dateTo });
      }

      if (dateFrom && !dateTo) {
        return orderDate >= dateFrom;
      }

      if (!dateFrom && dateTo) {
        return orderDate <= dateTo;
      }

      return true;
    });
  }, [data, dateFrom, dateTo]);

  const table = useReactTable({
    data: filteredData,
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

  const handleDateRangeChange = (range: string) => {
    setDateRange(range);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    switch (range) {
      case "day":
        const yesterday = new Date();
        yesterday.setHours(0, 0, 0, 0);
        setDateFrom(yesterday);
        setDateTo(today);
        break;
      case "week":
        setDateFrom(subDays(today, 6));
        setDateTo(today);
        break;
      case "month":
        setDateFrom(subDays(today, 29));
        setDateTo(today);
        break;
      case "custom":
        // Don't change dates, just allow user to select custom range
        break;
      case "all":
      default:
        setDateFrom(undefined);
        setDateTo(undefined);
        break;
    }
  };

  const downloadExcel = () => {
    const filteredRows = table.getFilteredRowModel().rows;

    // Create header rows
    const ws = XLSX.utils.aoa_to_sheet([
      ["Orders"],
      [
        dateFrom && dateTo
          ? `Period: ${format(dateFrom, "dd MMM yyyy")} - ${format(dateTo, "dd MMM yyyy")}`
          : dateFrom
            ? `From: ${format(dateFrom, "dd MMM yyyy")}`
            : dateTo
              ? `To: ${format(dateTo, "dd MMM yyyy")}`
              : `All dates (Generated on: ${format(new Date(), "dd MMMM yyyy")})`,
      ],
      [],
      [
        "Order #",
        "Date Created",
        "Customer",
        "Payment",
        "Fulfillment",
        "Total",
        "Product Name",
        "SKU",
        "Quantity",
        "Unit Price",
        "Item Total",
      ],
    ]);

    // Prepare data rows
    interface ExcelRow {
      "Order #"?: string;
      "Date Created"?: string;
      Customer?: string;
      Payment?: string;
      Fulfillment?: string;
      Total?: string;
      "Product Name"?: string;
      SKU?: string;
      Quantity?: number;
      "Unit Price"?: string;
      "Item Total"?: string;
      [key: string]: string | number | undefined;
    }

    const excelData: ExcelRow[] = [];

    filteredRows.forEach((row) => {
      const item = row.original as TData;
      const products = item.products;

      // For each product in the order, create a separate row
      products.forEach((product, index) => {
        excelData.push({
          "Order #": index === 0 ? String(item.orderNumber) : "",
          "Date Created":
            index === 0
              ? format(new Date(item.createdAt), "MMM dd, yyyy, h:mm a")
              : "",
          Customer: index === 0 ? item.name.english : "",
          Payment: index === 0 ? (item.paid ? "Paid" : "Unpaid") : "",
          Fulfillment:
            index === 0 ? (item.fulfillment ? "Fulfilled" : "Unfulfilled") : "",
          Total: index === 0 ? item.total.toFixed(2) : "",
          "Product Name": product.title || "",
          SKU: product.sku || "",
          Quantity: product.quantity || 1,
          "Unit Price": product.price ? product.price.toFixed(2) : "0.00",
          "Item Total":
            product.price && product.quantity
              ? (product.price * product.quantity).toFixed(2)
              : "0.00",
        });
      });
      
      // Remove these lines to eliminate the gap between orders
      // if (products.length > 0) {
      //   excelData.push({});
      // }
    });

    // Add data to worksheet
    XLSX.utils.sheet_add_json(ws, excelData, { origin: "A4" });

    // Set column widths
    const columnWidths = [
      { wch: 10 }, // Order
      { wch: 20 }, // Date Created
      { wch: 20 }, // Customer
      { wch: 10 }, // Payment
      { wch: 12 }, // Fulfillment
      { wch: 10 }, // Total
      { wch: 30 }, // Product Name
      { wch: 15 }, // SKU
      { wch: 10 }, // Quantity
      { wch: 12 }, // Unit Price
      { wch: 12 }, // Item Total
    ];

    ws["!cols"] = columnWidths;

    // Create workbook and add worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");

    // Generate filename and export
    XLSX.writeFile(wb, `Orders_${format(new Date(), "dd-MM-yyyy")}.xlsx`);
  };

  return (
    <div>
      <div className="flex justify-between py-4">
        <div className="relative w-full">
          <IoIosSearch className="text-2xl absolute mt-2 ml-2 text-gray-700" />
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
      </div>

      {/* Date Filter Section */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center">
          <Select value={dateRange} onValueChange={handleDateRangeChange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All dates</SelectItem>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">Last week</SelectItem>
              <SelectItem value="month">Last month</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {dateRange === "custom" && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm">From:</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-[180px] justify-start text-left font-normal",
                      !dateFrom && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? (
                      format(dateFrom, "dd MMM yyyy")
                    ) : (
                      <span>Start date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateFrom}
                    onSelect={setDateFrom}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm">To:</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-[180px] justify-start text-left font-normal",
                      !dateTo && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? (
                      format(dateTo, "dd MMM yyyy")
                    ) : (
                      <span>End date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateTo}
                    onSelect={setDateTo}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        )}

        <Button onClick={downloadExcel} variant="outline" className="ml-auto">
          <SiMicrosoftexcel className="text-lg mr-2" />
          Export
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
                      {cell.column.id !== "select" &&
                      cell.column.id !== "option" ? (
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
