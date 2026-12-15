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
import { HiOutlineTrash } from "react-icons/hi";
import { IoIosSearch } from "react-icons/io";
import { SiMicrosoftexcel } from "react-icons/si";
import * as XLSX from "xlsx";
import { format } from "date-fns";
import { Product, warehouseInventory } from "../../../types/product";
import { ProductVariantsItem } from "../../../types/addProductComponent";
import { FaFilePdf } from "react-icons/fa";
import jsPDF from "jspdf";
import "jspdf-autotable";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  onDelete: (ids: string[]) => void;
  useWarehouseInventory: boolean;
  enableSorting?: boolean;
  draggedId?: string | null;
  onRowDragOver?: (event: React.DragEvent<HTMLTableRowElement>) => void;
  onRowDrop?: (
    event: React.DragEvent<HTMLTableRowElement>,
    product: TData
  ) => void;
  onReorder?: (reorderedData: TData[]) => void;
}

export function DataTable<TData extends Product, TValue>({
  columns,
  data,
  onDelete,
  useWarehouseInventory,
  enableSorting = true,
  draggedId,
  onRowDragOver,
  onRowDrop,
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
    ...(enableSorting ? { getSortedRowModel: getSortedRowModel() } : {}),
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
      ["Products"],
      [`Generated on: ${format(new Date(), "dd MMMM yyyy")}`],
      [],
      ["SKU", "Name", "Price", "Inventory"],
    ]);

    XLSX.utils.sheet_add_json(
      ws,
      filteredRows.map((row) => {
        const item = row.original as TData;

        const getStockStatus = () => {
          if (item.manageVariants) {
            if (item.variantTrackInventory) {
              const totalInventory = item.productVariants.reduce(
                (total: number, variant: ProductVariantsItem) => {
                  if (useWarehouseInventory) {
                    return (
                      total +
                      variant.warehouseInventory.reduce(
                        (warehouseTotal, warehouse) => {
                          return warehouseTotal + warehouse.inventory;
                        },
                        0
                      )
                    );
                  } else {
                    return total + variant.inventory;
                  }
                },
                0
              );

              return totalInventory > 0 ? "In Stock" : "Out of Stock";
            } else {
              const anyInStock = item.productVariants.some((variant) => {
                if (useWarehouseInventory) {
                  return variant.warehouseInventory.some(
                    (warehouse) => warehouse.inStock
                  );
                } else {
                  return variant.inStock;
                }
              });
              return anyInStock ? "In Stock" : "Out of Stock";
            }
          } else {
            if (item.trackInventory) {
              let totalInventory = 0;
              if (useWarehouseInventory && item.warehouseInventory) {
                totalInventory = item.warehouseInventory.reduce(
                  (total: number, warehouse: warehouseInventory) => {
                    return total + warehouse.inventory;
                  },
                  0
                );
              } else {
                totalInventory = item.inventory;
              }
              return totalInventory > 0 ? "In Stock" : "Out of Stock";
            } else {
              if (useWarehouseInventory && item.warehouseInventory) {
                return item.warehouseInventory.some(
                  (warehouse) => warehouse.inStock
                )
                  ? "In Stock"
                  : "Out of Stock";
              } else {
                return item.inStock ? "In Stock" : "Out of Stock";
              }
            }
          }
        };

        return {
          SKU: item.sku,
          Name: item.title,
          Price: item.onSale ? item.onSalePrice : item.price,
          Inventory: getStockStatus(),
        };
      }),
      { origin: "A4" }
    );
    const columnWidths = [{ wch: 15 }, { wch: 100 }, { wch: 15 }, { wch: 15 }];
    ws["!cols"] = columnWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Products");

    XLSX.writeFile(wb, `products_${format(new Date(), "dd-MM-yyyy")}.xlsx`);
  };

  const generateProductPDF = () => {
    const filteredRows = table.getFilteredRowModel().rows;
    const doc = new jsPDF();

    // Set up document title and date
    doc.setFontSize(16);
    doc.text("Products Catalog", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated on: ${format(new Date(), "dd MMMM yyyy")}`, 14, 30);

    // Add company contact information in the header
    const companyInfo = {
      name: "Alalba",
      addressLine1: `302B Lai Cheong Bldg., 479 Castle Peak Road, Kowloon`,
      addressLine2: "2/F Sheung Wan Wing On Department Store",
      phone: "+852 3971 0862",
      email: "filson@alalba.com.hk",
    };

    // Position company info on the right side
    const pageWidth = doc.internal.pageSize.width;
    const margin = 14;
    const rightMargin = pageWidth - margin;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(companyInfo.name, rightMargin, 20, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    // Address with multiple lines
    doc.text(companyInfo.addressLine1, rightMargin, 25, { align: "right" });
    doc.text(companyInfo.addressLine2, rightMargin, 30, { align: "right" });
    doc.text(`Tel: ${companyInfo.phone}`, rightMargin, 35, { align: "right" });
    doc.text(`Email: ${companyInfo.email}`, rightMargin, 40, {
      align: "right",
    });

    // Add a horizontal line to separate header from content
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, 45, pageWidth - margin, 45);

    let yPosition = 55; // Adjusted starting position to account for company info
    const lineHeight = 7;
    const contentWidth = pageWidth - margin * 2;

    // Loop through each product to add detailed information
    filteredRows.forEach((row, index) => {
      const item = row.original as TData;

      // Check if we need a new page (leave space for at least basic product info)
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      // Add separator between products
      if (index > 0) {
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 10;
      }

      // Reset text color for product content
      doc.setTextColor(0, 0, 0);

      // Product title
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(`${item.title || "Untitled Product"}`, margin, yPosition);
      yPosition += lineHeight + 3;

      // Product basic info in a horizontal layout
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      // SKU and Price on the same line
      const skuText = `SKU: ${item.sku || "N/A"}`;
      const priceText = item.onSale
        ? `Price: ${item.price || 0} (Sale: ${item.onSalePrice || 0})`
        : `Price: ${item.price || 0}`;

      doc.text(skuText, margin, yPosition);

      // Calculate text width to position price text
      const skuTextWidth = doc.getTextWidth(skuText);
      const priceXPosition = Math.min(
        margin + skuTextWidth + 20,
        pageWidth - margin - doc.getTextWidth(priceText)
      );
      doc.text(priceText, priceXPosition, yPosition);
      yPosition += lineHeight;

      // Add URL for the product
      const productUrl = `http://119.246.166.99:3007/product/${item._id}`; // Adjust this URL structure to match your website
      doc.setTextColor(0, 0, 255); // Set text color to blue for URL
      doc.setFont("helvetica", "italic");
      doc.text(`URL: ${productUrl}`, margin, yPosition);
      doc.setTextColor(0, 0, 0); // Reset text color
      doc.setFont("helvetica", "normal");
      yPosition += lineHeight;

      // Get stock status
      const getStockStatus = () => {
        if (item.manageVariants) {
          if (item.variantTrackInventory) {
            const totalInventory = (item.productVariants || []).reduce(
              (total: number, variant: ProductVariantsItem) => {
                if (useWarehouseInventory) {
                  return (
                    total +
                    (variant.warehouseInventory || []).reduce(
                      (warehouseTotal, warehouse) => {
                        return warehouseTotal + (warehouse.inventory || 0);
                      },
                      0
                    )
                  );
                } else {
                  return total + (variant.inventory || 0);
                }
              },
              0
            );

            return totalInventory > 0 ? "In Stock" : "Out of Stock";
          } else {
            const anyInStock = (item.productVariants || []).some((variant) => {
              if (useWarehouseInventory) {
                return (variant.warehouseInventory || []).some(
                  (warehouse) => warehouse.inStock
                );
              } else {
                return variant.inStock;
              }
            });
            return anyInStock ? "In Stock" : "Out of Stock";
          }
        } else {
          if (item.trackInventory) {
            let totalInventory = 0;
            if (useWarehouseInventory && item.warehouseInventory) {
              totalInventory = item.warehouseInventory.reduce(
                (total: number, warehouse: warehouseInventory) => {
                  return total + (warehouse.inventory || 0);
                },
                0
              );
            } else {
              totalInventory = item.inventory || 0;
            }
            return totalInventory > 0 ? "In Stock" : "Out of Stock";
          } else {
            if (useWarehouseInventory && item.warehouseInventory) {
              return item.warehouseInventory.some(
                (warehouse) => warehouse.inStock
              )
                ? "In Stock"
                : "Out of Stock";
            } else {
              return item.inStock ? "In Stock" : "Out of Stock";
            }
          }
        }
      };

      // Stock status
      const stockStatus = getStockStatus();
      doc.text(`Inventory Status: ${stockStatus}`, margin, yPosition);
      yPosition += lineHeight + 3;

      // Description with word wrapping
      if (item.description) {
        doc.setFont("helvetica", "bold");
        doc.text("Description:", margin, yPosition);
        yPosition += lineHeight;

        doc.setFont("helvetica", "normal");
        const splitDescription = doc.splitTextToSize(
          item.description,
          contentWidth
        );
        doc.text(splitDescription, margin, yPosition);
        yPosition += splitDescription.length * 5 + 3;
      }

      // Variants information if applicable
      if (item.manageVariants && item.productVariants?.length > 0) {
        doc.setFont("helvetica", "bold");
        doc.text("Variants:", margin, yPosition);
        yPosition += lineHeight;

        doc.setFont("helvetica", "normal");

        // Create a simple table for variants
        const variantHeaders = ["Options", "Price", "Inventory"];
        const variantRows = item.productVariants.map((variant) => {
          const variantOptions = (variant.variantOptions || []).join(", ");
          const variantPrice = variant.price || 0;
          const variantInventory =
            useWarehouseInventory && variant.warehouseInventory
              ? (variant.warehouseInventory || []).reduce(
                  (total, wh) => total + (wh.inventory || 0),
                  0
                )
              : variant.inventory || 0;

          return [
            variantOptions,
            variantPrice.toString(),
            variantInventory.toString(),
          ];
        });

        // Check if we need a new page for the variants table
        if (
          yPosition + variantRows.length * 7 + 15 >
          doc.internal.pageSize.height - margin
        ) {
          doc.addPage();
          yPosition = 20;
          doc.setFont("helvetica", "bold");
          doc.text("Variants (continued):", margin, yPosition);
          yPosition += lineHeight;
        }

        // @ts-ignore
        doc.autoTable({
          head: [variantHeaders],
          body: variantRows,
          startY: yPosition,
          margin: { left: margin },
          styles: { overflow: "linebreak", fontSize: 9 },
          columnStyles: {
            0: { cellWidth: 80 },
            1: { cellWidth: 30 },
            2: { cellWidth: 30 },
          },
        });

        // Update yPosition after the table
        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }

      // Additional information if available
      if (item.additionalInfo && item.additionalInfo.length > 0) {
        doc.setFont("helvetica", "bold");
        doc.text("Additional Information:", margin, yPosition);
        yPosition += lineHeight;

        doc.setFont("helvetica", "normal");
        item.additionalInfo.forEach((info) => {
          if (info.title && info.description) {
            const infoText = `${info.title}: ${info.description}`;
            const splitInfo = doc.splitTextToSize(infoText, contentWidth);
            doc.text(splitInfo, margin, yPosition);
            yPosition += splitInfo.length * 5;
          }
        });
        yPosition += 3;
      }

      // Add some space between products
      yPosition += 10;
    });

    // Save the PDF
    doc.save(`products_catalog_${format(new Date(), "dd-MM-yyyy")}.pdf`);
  };
  return (
    <div>
      <div className="flex justify-between py-4 flex-col gap-3 md:flex-row">
        <div className="relative w-full">
          <IoIosSearch className="text-2xl absolute mt-2 ml-2 text-gray-700" />
          <Input
            placeholder="Filter products..."
            // value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
            // onChange={(event) =>
            //   table.getColumn("title")?.setFilterValue(event.target.value)
            // }
            onChange={(event) => {
              const value = event.target.value.toLowerCase();
              setColumnFilters([
                { id: "title", value: value },
                { id: "price", value: value },
                { id: "sku", value: value },
              ]);
            }}
            className="pl-10"
          />
        </div>
        <div className="flex gap-3 flex-col md:flex-row">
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
          <Button
            onClick={generateProductPDF}
            variant="outline"
            className="w-full bg-opacity-0"
          >
            <FaFilePdf className="text-lg" />
            <p className="ml-2">Create Product PDF</p>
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
                  onDragOver={onRowDragOver}
                  onDrop={(event) => onRowDrop?.(event, row.original)}
                  className={
                    draggedId === row.original._id ? "opacity-40" : undefined
                  }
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
