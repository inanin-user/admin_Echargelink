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
import { useRouter } from "next/navigation";
import { FileList } from "../../../types/fileSystem";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import UploadComponent from "./UploadComponent";
import CreateFolderComponent from "./CreateFolderComponent";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  filePath: string;
  setFilePath: React.Dispatch<React.SetStateAction<string>>;
  fetchFiles: () => Promise<void>
}

export function DataTable<TData extends FileList, TValue>({
  columns,
  data,
  filePath,
  setFilePath,
  fetchFiles
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const router = useRouter();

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

  const generateBreadcrumbs = (filePath: string) => {
    // Remove leading and trailing slashes and split
    const cleanPath = filePath.replace(/^\/|\/$/g, "");

    // If path is empty (root), return empty array
    if (!cleanPath) {
      return [];
    }

    // Split path into segments
    const segments = cleanPath.split("/");

    // Build breadcrumbs with accumulated paths
    return segments.map((segment, index) => ({
      label: segment,
      // Reconstruct path up to this segment
      path: "/" + segments.slice(0, index + 1).join("/") + "/",
    }));
  };

  return (
    <div>
      <Breadcrumb className="mb-5">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              onClick={() => setFilePath("/")}
              className="cursor-pointer"
            >
              My Files
            </BreadcrumbLink>
          </BreadcrumbItem>

          {generateBreadcrumbs(filePath).map((crumb, index) => (
            <React.Fragment key={crumb.path}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {index === generateBreadcrumbs(filePath).length - 1 ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className="cursor-pointer"
                    onClick={() => setFilePath(crumb.path)}
                  >
                    {crumb.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-col md:flex-row justify-between pb-4 gap-3">
        <Input
          placeholder="Search Files..."
          onChange={(event) => {
            const value = event.target.value.toLowerCase();
            setColumnFilters([
              { id: "name", value: value },
              { id: "size", value: value },
            ]);
          }}
          className="md:max-w-sm w-full"
        />
        <div className="flex gap-3">
        <CreateFolderComponent filePath={filePath} fetchFiles={fetchFiles}/>
        <UploadComponent filePath={filePath} fetchFiles={fetchFiles}/>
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
                    if (row.original.isDirectory) {
                      setFilePath((prev) => {
                        const newPath = `${prev}${row.original.name}/`;
                        return newPath;
                      });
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
