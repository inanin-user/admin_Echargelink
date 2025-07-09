"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { DataTable } from "./DataTable";
import { SkeletonTable } from "../SkeletonTable";
import { Column, ColumnDef, FilterFn } from "@tanstack/react-table";
import { InvoiceType } from "../../../types/invoice";
import { format } from "date-fns";
import { IoReceiptOutline } from "react-icons/io5";
import jsPDF from "jspdf";
import { useToast } from "@/hooks/use-toast";
import "jspdf-autotable";

const ReceiptComponent = () => {
  const [data, setData] = useState<InvoiceType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { toast } = useToast();

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/receipts", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        const data = await response.json();
        setData(data);
      } else {
        console.error("Failed to fetch invoices");
      }
    } catch (err) {
      console.error("Failed to fetch invoices:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateReceiptButton = async (id: string) => {
    try {
      const response = await fetch("/api/receipts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });
      if (response.ok) {
        const data = await response.json();
        const {
          customerInfo,
          invoiceNumber,
          products,
          discount,
          subtotal,
          total,
          appendix,
        } = data;

        const doc = new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
        });

        const pageWidth = doc.internal.pageSize.width;

        doc.setFontSize(16);
        doc.text("Receipt", pageWidth / 2, 15, { align: "center" });

        doc.setFontSize(12);
        doc.text(`Invoice Number: ${invoiceNumber}`, 10, 30);

        doc.text(`Customer Name: ${customerInfo.name.english}`, 10, 40);
        doc.text(`Email: ${customerInfo.email}`, 10, 50);
        doc.text(`Phone: ${customerInfo.phoneNumber}`, 10, 60);

        // @ts-ignore
        doc.autoTable({
          head: [["SKU", "Product or Service", "Price", "Quantity", "Total"]],
          body: products.map(
            (product: {
              sku: string;
              price: number;
              title: string;
              quantity: number;
            }) => {
              return [
                product.sku,
                product.title,
                `$${product.price.toFixed(2)}`,
                product.quantity,
                `$${(product.price * product.quantity).toFixed(2)}`,
              ];
            }
          ),
          startY: 70,
          styles: { fontSize: 10 },
          headStyles: {
            fillColor: [41, 128, 185],
            textColor: 255,
            fontStyle: "bold",
          },
          alternateRowStyles: { fillColor: [245, 245, 245] },
          margin: { top: 10, right: 10, left: 10 },
        });

        // @ts-ignore
        doc.autoTable({
          body: [
            ["Subtotal:", `$${subtotal.toFixed(2)}`],
            discount?.value > 0
              ? ["Discount:", `$${discount.value.toFixed(2)}`]
              : [],
            ["Total Amount:", `$${total.toFixed(2)}`],
          ],
          styles: {
            fillColor: [255, 255, 255],
            textColor: [0, 0, 0],
            lineWidth: 0,
            halign: "right",
          },
          tableWidth: "wrap", // This makes the table only as wide as its content
          margin: {
            top: 10,
            right: 10,
            left: doc.internal.pageSize.width - 50,
          },
          // @ts-ignore
          startY: doc.autoTable.previous.finalY + 10,
          theme: "plain", // This ensures all rows are white
        });

        // @ts-ignore
        let yPosition = doc.autoTable.previous.finalY;
        if (appendix) {
          yPosition += 10; // Add some spacing
          doc.setTextColor(0, 0, 0);
          doc.text("Appendix:", 10, yPosition);

          // Split appendix text into lines that fit the page width
          const maxWidth = pageWidth - 20; // 10mm margin on each side
          const lines = doc.splitTextToSize(appendix, maxWidth);

          yPosition += 5;

          doc.setTextColor(128, 128, 128); // Sets text color to gray (RGB values)
          doc.text(lines, 10, yPosition);
        }

        // Save the PDF
        doc.save(`receipt_${invoiceNumber}.pdf`);
      } else {
        const errorData = await response.json();
        console.error("Error response:", errorData);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (err) {
      const error = err as Error;
      console.error("Error in handleGenerateReceiptButton:", error);
      toast({
        title: "Error generating receipt",
        description: error.message || "Failed to generate receipt for invoice",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const multiColumnFilterFn: FilterFn<InvoiceType> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.invoiceNumber} ${row.original.title} ${row.original.customerInfo.name.english} ${row.original.total} ${row.original.status} ${row.original.paymentType}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<InvoiceType>[] = [
    {
      accessorKey: "invoiceNumber",
      filterFn: multiColumnFilterFn,
      header: "Invoice Number",
      cell: ({ row }) => {
        return row.original.invoiceNumber;
      },
    },
    {
      accessorKey: "createdAt",
      filterFn: multiColumnFilterFn,
      header: "Date",
      cell: ({ row }) => {
        return format(row.original.createdAt, "dd/MM/yyyy");
      },
    },
    {
      accessorKey: "title",
      filterFn: multiColumnFilterFn,
      header: "Title",
      cell: ({ row }) => {
        return row.original.title;
      },
    },
    {
      accessorKey: "customerInfo",
      filterFn: multiColumnFilterFn,
      header: "Customer",
      cell: ({ row }) => {
        return row.original.customerInfo.name.english;
      },
    },
    {
      accessorKey: "total",
      filterFn: multiColumnFilterFn,
      header: "Total",
      cell: ({ row }) => {
        return `$${row.original.total.toFixed(2)}`;
      },
    },
    {
      accessorKey: "paymentType",
      filterFn: multiColumnFilterFn,
      header: "Payment Type",
      cell: ({ row }) => {
        let paymentType = "";
        if (row.original.paymentType === "balance") {
          paymentType = "Full Payment";
        } else if (row.original.paymentType === "deposit") {
          paymentType = "Deposit";
        } else {
          paymentType = "Installment";
        }
        return paymentType;
      },
    },
    {
      accessorKey: "dueDate",
      filterFn: multiColumnFilterFn,
      header: "Due Date",
      cell: ({ row }) => {
        if (row.original.paymentType === "balance") {
          return (
            row.original.dueDate && format(row.original.dueDate, "dd/MM/yyyy")
          );
        }
        if (row.original.paymentType === "deposit") {
          return (
            <div className="flex flex-col gap-3">
              <p>
                <span className="text-gray-500">Deposit: </span>
                {row.original.depositDetails?.depositDueDate &&
                  format(
                    row.original.depositDetails.depositDueDate,
                    "dd/MM/yyyy"
                  )}
              </p>
              <p>
                <span className="text-gray-500">Balance: </span>
                {row.original.depositDetails?.balanceDueDate &&
                  format(
                    row.original.depositDetails.balanceDueDate,
                    "dd/MM/yyyy"
                  )}
              </p>
            </div>
          );
        }
        if (
          row.original.paymentType === "installment" &&
          row.original.installmentDetails?.installments
        ) {
          return (
            <div className="flex flex-col gap-3">
              <p>
                <span className="text-gray-500">First: </span>
                {format(
                  row.original.installmentDetails.installments[0].dueDate,
                  "dd/MM/yyyy"
                )}
              </p>
              <p>
                <span className="text-gray-500">Last: </span>
                {format(
                  row.original.installmentDetails.installments[
                    row.original.installmentDetails.installments.length - 1
                  ].dueDate,
                  "dd/MM/yyyy"
                )}
              </p>
              <p>
                <span className="text-gray-500">Installments: </span>
                {row.original.installmentDetails.numberOfInstallments}
              </p>
            </div>
          );
        }
      },
    },
    {
      accessorKey: "status",
      filterFn: multiColumnFilterFn,
      header: "Status",
      cell: ({ row }) => {
        return (
          row.original.status === "draft" && (
            <div className="bg-gray-400 w-20 text-center text-white font-semibold py-1 text-xs">
              Draft
            </div>
          )
        );
      },
    },
    {
      accessorKey: "_id",
      filterFn: multiColumnFilterFn,
      header: "",
      cell: ({ row }) => {
        return (
          <div className="flex justify-center">
            <Button
              className="gap-2"
              onClick={() => handleGenerateReceiptButton(row.original._id)}
            >
              <IoReceiptOutline className="text-xl" /> Generate Receipt
            </Button>
          </div>
        );
      },
    },
  ];
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Receipt
        </h1>
      </div>
      <div className="p-8 bg-white rounded-lg mt-8">
        {isLoading ? (
          <SkeletonTable />
        ) : (
          <DataTable columns={columns} data={data} />
        )}
      </div>
    </div>
  );
};

export default ReceiptComponent;
