"use client";
import React from "react";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import { Button } from "@/components/ui/button";
import { FaRegFilePdf, FaUserCircle } from "react-icons/fa";
import Image from "next/image";
import { format } from "date-fns";
import { Order } from "../../../../types/orders";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LiaEditSolid } from "react-icons/lia";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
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
import { MdOutlineEmail } from "react-icons/md";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DeliveryNote } from "../../../../types/deliveryNote";

const formatDate = (dateString: string) => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    console.error("Invalid date:", dateString);
    return "Invalid date";
  }

  return format(date, "MMM dd, yyyy, h:mm a");
};

const DeliveryDetailComponent = ({
  deliveryNote,
  useWarehouseInventory,
}: {
  deliveryNote: DeliveryNote;
  useWarehouseInventory: boolean;
}) => {
  const {
    deliveryNumber,
    total,
    customerInfo,
    products,
    tax,
    _id,
    discount,
    delivery,
    appendix,
  } = deliveryNote;

  const { name, email, phoneNumber } = customerInfo;

  const router = useRouter();
  const { toast } = useToast();

  const productTotal = products.reduce((total, product) => {
    const { warehouseQuantity } = product;
    if (useWarehouseInventory && warehouseQuantity) {
      return (
        total +
        warehouseQuantity.reduce(
          (acc, warehouse) => acc + warehouse.quantity,
          0
        ) *
          product.price
      );
    }
    return total + product.quantity * product.price;
  }, 0);

  const handleEmailDelivery = async () => {
    try {
      const response = await fetch("/api/delivery-note/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(deliveryNote),
      });
      if (response.ok) {
        toast({
          title: "Sent delivery note",
          description: `The delivery note has been sent to ${name.english} successfully.`,
        });
      } else {
        toast({
          title: "Failed to send delivery note",
          description: `Failed to send delivery note to ${name.english}. Please try again.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to send delivery note",
        description: `Failed to send delivery note to ${name.english}. Please try again. ${error}`,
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
    doc.text("Delivery Note Summary", pageWidth / 2, 15, { align: "center" });

    // Order Number
    doc.setFontSize(12);
    doc.text(`Delivery Number: ${deliveryNumber}`, 10, 30);

    // Customer Info
    doc.text(`Customer Name: ${name.english}`, 10, 40);
    doc.text(`Email: ${email}`, 10, 50);
    doc.text(`Phone: ${phoneNumber}`, 10, 60);

    // Items Table Header
    // @ts-ignore
    doc.autoTable({
      head: [["Item", "Quantity", /*"Price"*/]],
      body: products.map((product) => {
        if (useWarehouseInventory) {
          const quantity = product.warehouseQuantity
            ? product.warehouseQuantity.reduce((acc, warehouse) => {
                return acc + warehouse.quantity;
              }, 0)
            : 0;
          return [
            product.title,
            quantity,
            // `$${(product.price * quantity).toFixed(2)}`,
          ];
        }
        return [
          product.title,
          product.quantity,
          // `$${(product.price * product.quantity).toFixed(2)}`,
        ];
      }),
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
        ...(delivery.rate > 0
          ? [["Delivery:", `$${delivery.rate.toFixed(2)}`]]
          : []),
        // ...(discount.value > 0 // Add spread operator here
        //   ? [["Discount:", `$${discount.value.toFixed(2)}`]]
        //   : []),
        // ["Total Amount:", `$${total.toFixed(2)}`],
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
    if (appendix) {
      yPosition += 10; // Add some spacing
      doc.setFontSize(10);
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
    doc.save("delivery_note_summary.pdf");
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/deliverynote"}
        rootTitle="Delivery Note"
        pageTitle={`Delivery Note #${deliveryNumber}`}
      />
      <div className="flex justify-between">
        <div className="flex gap-5">
          <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
            Delivery Note #{deliveryNumber}
          </h1>
          <div className="flex gap-3 items-center"></div>
        </div>

        <div className="flex gap-3">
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
                  Send Delivery Note to {name.english}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This will send email to {email} of this delivery note.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleEmailDelivery()}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">More Actions</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                className="px-4 gap-2"
                onClick={() => router.push(`/deliverynote/${_id}/edit`)}
              >
                <LiaEditSolid />
                Edit Delivery Note
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <p className="text-sm mt-2">
        Created on {formatDate(deliveryNote.createdAt)}
      </p>

      <div className="bg-white py-6 mt-6 rounded-md">
        <h3 className="font-semibold px-8 mb-3">Delivery Note info</h3>
        <hr />
        <div className="px-8">
          <div className="py-6">
            <h4 className="text-xs underline">Contact info</h4>
            <div className="mt-3 flex gap-2 items-center">
              <FaUserCircle className="text-2xl" />
              {/* <p className="text-sm">{name}</p> */}
              <p className="text-sm">
                {name.english && name.chinese
                  ? `${name.english} (${name.chinese})`
                  : name.english || name.chinese}
              </p>
            </div>
            <p className="text-xs mt-2">{email}</p>
          </div>
          <hr />
          <div className="py-4">
            <h4 className="text-xs underline">Shipping address</h4>
          </div>
          <hr />
          <div className="py-4">
            <h4 className="text-xs underline">Billing address</h4>
            <div className="mt-3">
              <p className="text-xs"></p>
              <p className="text-xs mt-2">
                {name.english && name.chinese
                  ? `${name.english} (${name.chinese})`
                  : name.english || name.chinese}
              </p>
              <p className="text-xs mt-2">{phoneNumber}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="pt-6 bg-white rounded-md mt-5">
        <h3 className="px-8 font-semibold">Items ({products.length})</h3>
        <p className="px-8 py-2 mt-3 border-t-blue-500 border-b-blue-500 border text-sm bg-blue-200">
          Products to Ship
        </p>
        {products.map((product, index) => {
          if (product.itemType === "product") {
            const { title, price, options, image, warehouseQuantity } = product;
            const quantity =
              useWarehouseInventory && warehouseQuantity
                ? warehouseQuantity?.reduce((sum, warehouse) => {
                    return sum + warehouse.quantity;
                  }, 0)
                : product.quantity;

            return (
              <div
                key={index}
                className="py-4 pl-4 pr-8 border-b rounded text-sm flex gap-3 justify-between w-full"
              >
                <div className="flex gap-4">
                  <div>
                    <Image
                      src={image ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${image}` : "/product.png"}
                      alt="product"
                      height={40}
                      width={40}
                      className="rounded-full"
                    />
                  </div>
                  <div className="max-w-xs overflow-hidden">
                    <p className="font-semibold truncate">{title}</p>
                    <ul className="text-gray-400">
                      {options.map(
                        (
                          option: {
                            optionName: string;
                            optionValue: string;
                          },
                          index: number
                        ) => {
                          const { optionName, optionValue } = option;
                          return (
                            <li key={index}>
                              {optionName}: {optionValue}
                            </li>
                          );
                        }
                      )}
                    </ul>
                  </div>
                </div>
                <div className="flex gap-16">
                  {/* <p className="w-12 truncated">${price.toFixed(2)}</p> */}
                  <p className="w-12 text-center">X {quantity}</p>
                  {/* <p className="w-12 truncated text-right font-semibold">
                    ${(price * quantity).toFixed(2)}
                  </p> */}
                </div>
              </div>
            );
          }
          if (product.itemType === "custom item") {
            const { title, price, itemInfo, quantity } = product;
            return (
              <div
                key={index}
                className="py-4 pl-4 pr-8 border-b rounded text-sm flex gap-3 justify-between"
              >
                <div className="flex gap-4">
                  <div>
                    <Image
                      src="/product.png"
                      alt="product"
                      height={40}
                      width={40}
                      className="rounded-full"
                    />
                  </div>
                  <div className="max-w-xs overflow-hidden">
                    <p className="font-semibold truncate">{title}</p>

                    <p>
                      Item info: &nbsp;
                      <span className="text-gray-400">{itemInfo}</span>
                    </p>
                  </div>
                </div>
                <div className="flex gap-16">
                  {/* <p className="w-12 truncated">${price.toFixed(2)}</p> */}
                  <p className="w-12 text-center">X {quantity}</p>
                  {/* <p className="w-12 truncated text-right font-semibold">
                    ${(price * quantity).toFixed(2)}
                  </p> */}
                </div>
              </div>
            );
          }
        })}
      </div>
      {/* <div className="bg-white py-6 mt-6 rounded-md">
        <h3 className="font-semibold px-8 mb-3">Payment info</h3>
        <hr />
        <div className="px-8 py-6 flex flex-col gap-2">
          <div className="flex justify-between text-sm">
            <p>Items</p>
            <p>${productTotal.toFixed(2)}</p>
          </div>
          <div className="flex justify-between text-sm">
            <p>Tax</p>
            <p>${tax.toFixed(2)}</p>
          </div>
          {delivery.name !== "" && (
            <div className="flex justify-between text-sm">
              <p>Delivery</p>
              <p>${delivery.rate.toFixed(2)}</p>
            </div>
          )}
          {discount.value > 0 && (
            <div className="flex justify-between text-sm">
              <p>Discount</p>
              <p>-${discount.value.toFixed(2)}</p>
            </div>
          )}
          <div className="flex justify-between text-sm font-semibold">
            <p>Total</p>
            <p>${(total - tax).toFixed(2)}</p>
          </div>
          <hr />
          <div className="flex justify-between text-sm font-semibold">
            <p>Amount due</p>
            <p>${(total - tax).toFixed(2)}</p>
          </div>
           <div className="flex justify-end">
            <Button className="rounded-3xl">Collect Payment</Button>
          </div> 
        </div>
      </div> */}
      {appendix && (
        <div className="bg-white py-6 mt-6 rounded-md">
          <h3 className="font-semibold px-8 mb-3">Appendix</h3>
          <hr />
          <div className="px-8 pt-4">
            <p className="whitespace-pre-wrap text-sm">{appendix}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryDetailComponent;
