"use client";
import React, { useEffect, useState } from "react";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import { format } from "date-fns";
import { Quotation } from "../../../../types/quotations";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { MdOutlineEmail } from "react-icons/md";
import { FaRegFilePdf } from "react-icons/fa";
import jsPDF from "jspdf";
import "jspdf-autotable";

const formatDate = (dateString: Date) => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    console.error("Invalid date:", dateString);
    return "Invalid date";
  }

  return format(date, "MMM dd, yyyy");
};

const QuotationDetailComponent = ({
  quotation,
  client,
  useWarehouseInventory,
}: {
  quotation: Quotation;
  client: string;
  useWarehouseInventory: boolean;
}) => {
  const {
    quotationNumber,
    total,
    name,
    email,
    products,
    // tax,
    // title,
    createdAt,
    status,
    discount,
    notes,
    terms,
    _id,
    appendix,
    validDate,
  } = quotation;
  console.log(quotation);

  const [address, setAddress] = useState({
    english: "",
    chinese: "",
  });
  const [phoneNumber, setPhoneNumber] = useState("");

  const { toast } = useToast();

  const subtotal = products.reduce((sum, product) => {
    const { warehouseQuantity } = product;
    if (useWarehouseInventory && warehouseQuantity) {
      return (
        sum +
        product.price *
          warehouseQuantity.reduce(
            (acc, warehouse) => acc + warehouse.quantity,
            0
          )
      );
    }
    return sum + product.price * product.quantity;
  }, 0);

  useEffect(() => {
    getCustomerInfo();
  }, []);

  const getCustomerInfo = async () => {
    try {
      const response = await fetch(`/api/customers/${email}`);
      if (!response.ok) {
        throw new Error("Failed to fetch email");
      }
      const result = await response.json();
      setAddress(result.customer[0].address);
      setPhoneNumber(result.customer[0].phoneNumber);
    } catch (error) {
      console.error("Error fetching email:", error);
    }
  };

  const handleMoveToOrder = async () => {
    try {
      const response = await fetch(`/api/quotations/createOrder`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quotationId: _id }),
      });

      const data = await response.json();
      console.log(data);
      console.log(response.ok);

      if (response.ok && !data.error) {
        toast({
          title: "Moved to Orders",
          description: "The quotation has been moved to orders successfully.",
        });
        window.location.reload();
      } else {
        toast({
          title: "Failed to move to Orders",
          description: data.error || "Failed to move the quotation to orders",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to move to Orders",
        description: `Failed to move the quotation to orders. Please try again. ${error}`,
        variant: "destructive",
      });
    }
  };
  const handleEmailQuotation = async () => {
    try {
      const response = await fetch(`/api/quotations/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...quotation, address, phoneNumber, subtotal }),
      });

      if (response.ok) {
        toast({
          title: "Sent Quotation",
          description: `The quotation has been sent to ${name.english} successfully.`,
        });
      } else {
        toast({
          title: "Failed to send Quotation",
          description: `Failed to send quotation to ${name.english}. Please try again.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to send Quotation",
        description: `Failed to send quotation to ${name.english}. Please try again. ${error}`,
        variant: "destructive",
      });
    }
  };

  const exportPDF = async () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.width;

    // Title
    doc.setFontSize(16);
    doc.text("Quotation Summary", pageWidth / 2, 15, { align: "center" });

    // Order Number
    doc.setFontSize(12);
    doc.text(`Quotation Number: ${quotationNumber}`, 10, 30);

    // Customer Info
    doc.text(`Customer Name: ${name.english}`, 10, 40);
    doc.text(`Email: ${email}`, 10, 50);
    doc.text(`Phone: ${phoneNumber}`, 10, 60);

    // Items Table Header
    // @ts-ignore
    doc.autoTable({
      head: [["", "Item", "Quantity", "Price"]],

      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
        minCellHeight: 5,
      },
      body: products.map((product) => {
        const logoUrl = product.image
          ? `/uploads/${product.image}`
          : "/product.png";
        const imageCell = {
          content: " ",
          width: 30,
          height: 30,
          image: {
            imageUrl: logoUrl,
            width: 25,
            height: 25,
          },
        };

        if (useWarehouseInventory) {
          const quantity = product.warehouseQuantity.reduce(
            (acc, warehouse) => {
              return acc + warehouse.quantity;
            },
            0
          );
          return [
            imageCell,
            product.title,
            quantity,
            `$${(product.price * quantity).toFixed(2)}`,
          ];
        }
        return [
          imageCell,
          product.title,
          product.quantity,
          `$${(product.price * product.quantity).toFixed(2)}`,
        ];
      }),
      startY: 70, // Start right after the header table
      styles: {
        fontSize: 10,
        minCellHeight: 20, // Taller height for rows with images
        cellPadding: 3,
      },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { top: 10, right: 10, left: 10 },
      columnStyles: {
        0: { cellWidth: 40, cellPadding: 1 },
      },
      // @ts-ignore
      didDrawCell: function (data) {
        if (
          data.section === "body" &&
          data.column.index === 0 &&
          data.cell.raw.image
        ) {
          const textPos = data.cell;
          const cellWidth = data.cell.width;
          const cellHeight = data.cell.height;
          const imageWidth = 15;
          const imageHeight = 15;

          const x = textPos.x + (cellWidth - imageWidth) / 2;
          const y = textPos.y + (cellHeight - imageHeight) / 2;

          doc.addImage(
            data.cell.raw.image.imageUrl,
            "PNG",
            x,
            y,
            imageWidth,
            imageHeight
          );
        }
      },
    });

    // @ts-ignore
    doc.autoTable({
      body: [
        ["Subtotal:", `$${subtotal.toFixed(2)}`],
        discount.value > 0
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
      margin: { top: 10, right: 10, left: doc.internal.pageSize.width - 50 },
      // @ts-ignore
      startY: doc.autoTable.previous.finalY + 10,
      theme: "plain", // This ensures all rows are white
    });

    // @ts-ignore
    let yPosition = doc.autoTable.previous.finalY;

    // Add Appendix if it exists
    if (notes) {
      yPosition += 10; // Add some spacing
      doc.setFontSize(10);
      doc.text("Notes:", 10, yPosition);

      // Split appendix text into lines that fit the page width
      const maxWidth = pageWidth - 20; // 10mm margin on each side
      const lines = doc.splitTextToSize(notes, maxWidth);

      yPosition += 5;
      doc.setTextColor(128, 128, 128);
      doc.text(lines, 10, yPosition);
    }
    if (terms) {
      yPosition += 10; // Add some spacing
      doc.setTextColor(0, 0, 0);
      doc.text("Terms:", 10, yPosition);

      // Split appendix text into lines that fit the page width
      const maxWidth = pageWidth - 20; // 10mm margin on each side
      const lines = doc.splitTextToSize(terms, maxWidth);

      yPosition += 5; // Space after "Appendix:" heading
      doc.setTextColor(128, 128, 128);
      doc.text(lines, 10, yPosition);
    }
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
    doc.save("quotation_summary.pdf");
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/quotations"}
        rootTitle="Quotations"
        pageTitle={`Quotation ${quotationNumber}`}
      />

      {status === "draft" && (
        <div className="flex justify-end">
          <div className="flex gap-5">
            <Button
              variant="outline"
              className="flex items-center group"
              onClick={() => exportPDF()}
            >
              <FaRegFilePdf className="text-xl" />
              <span className="w-0 max-w-0 whitespace-nowrap overflow-hidden opacity-0 translate-x-[-10px] group-hover:w-auto group-hover:max-w-[200px] group-hover:opacity-100 group-hover:translate-x-0 group-hover:ml-2 transition-all duration-500 ease-out">
                Export PDF
              </span>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="flex items-center group">
                  <MdOutlineEmail className="text-xl" />
                  <span className="w-0 max-w-0 whitespace-nowrap overflow-hidden opacity-0 translate-x-[-10px] group-hover:w-auto group-hover:max-w-[200px] group-hover:opacity-100 group-hover:translate-x-0 group-hover:ml-2 transition-all duration-500 ease-out">
                    Send to customer
                  </span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Send Quotation to {name.english}?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will send email to {email} of this quotation.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleEmailQuotation()}>
                    Continue
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button variant="outline">
              <Link href={`/quotations/${_id}/edit`}>Edit Quotation</Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button>Move to Orders</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will add an order and update the status of this
                    quotation.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleMoveToOrder()}>
                    Continue
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
      <div className="bg-white py-6 mt-6 rounded-md ">
        <div className="px-8 flex justify-between">
          <div>
            <h3 className="font-semibold text-xs">
              {client === "Ms.Cheung" ? "Expander" : "Alalba"}
            </h3>
          </div>
          <div
            className={` text-white py-1 px-4 text-xs font-semibold ${
              status === "draft" && "bg-gray-400"
            } ${status === "accepted" && "bg-blue-400"}`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </div>
        </div>
        <p className="text-xs text-gray-500 px-8">{email}</p>
        <div className="px-8 mt-4 flex justify-between">
          <p className="text-xs font-semibold">Quotation</p>
          <div className="flex flex-col gap-1">
            <p className="text-xs text-end">Quotation: #{quotationNumber}</p>
            <p className="text-xs">Issued on: {formatDate(createdAt)}</p>
            {validDate && (
              <p className="text-xs">Valid date: {formatDate(validDate)}</p>
            )}
          </div>
        </div>
        <div className="px-8 flex flex-col gap-1">
          {/* <p className="text-sm font-semibold">{name}</p> */}
          <p className="text-sm font-semibold">
            {name.english && name.chinese
              ? `${name.english} (${name.chinese})`
              : name.english || name.chinese}
          </p>
          <p className="text-xs">{email}</p>
          {/* <p className="text-xs">{address}</p> */}
          <p className="text-xs">
            {address.english && address.chinese
              ? `${address.english} (${address.chinese})`
              : address.english || address.chinese}
          </p>
          <p className="text-xs">{phoneNumber}</p>
        </div>
        <table className="w-full mt-8">
          <thead>
            <tr className={`text-xs bg-blue-200 text-gray-600`}>
              <th>SKU</th>
              <th className="py-3">Product or Service</th>
              <th>Price</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => {
              const { sku, price, title, warehouseQuantity } = product;
              const quantity = useWarehouseInventory
                ? warehouseQuantity.reduce((acc, warehouse) => {
                    return acc + warehouse.quantity;
                  }, 0)
                : product.quantity;
              return (
                <tr key={index} className="text-center text-xs">
                  <td>{sku}</td>
                  <td className="py-2">{title}</td>
                  <td>${price}</td>
                  <td>{quantity}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="flex justify-end px-8 mt-8">
          <table className="w-1/3 mt-4 text-end">
            <tbody>
              <tr>
                <td className="text-left">Subtotal</td>
                <td>${subtotal.toFixed(2)}</td>
              </tr>
              {discount.value > 0 && (
                <tr>
                  <td className="text-left">Discount</td>
                  <td>${discount.value.toFixed(2)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end px-8 mt-8">
          <table className="mt-4 w-1/3 text-end">
            <tbody>
              <tr className="text-lg font-semibold">
                <td className="text-left">Total Price:</td>
                <td className="">${total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        {(notes !== "" || terms !== "" || appendix !== "") && (
          <div className="px-8 mt-5">
            <hr />
            {notes !== "" && (
              <>
                <p className="text-xs mt-6">Notes</p>
                <p className="text-xs mt-1 text-gray-600">{notes}</p>
              </>
            )}
            {terms !== "" && (
              <>
                <p className="text-xs mt-6">Legal Terms</p>
                <p className="text-xs mt-1 text-gray-600">{terms}</p>
              </>
            )}
            {appendix !== "" && (
              <>
                <p className="text-xs mt-6">Appendix</p>
                <p className="text-xs mt-1 text-gray-600">{appendix}</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuotationDetailComponent;
