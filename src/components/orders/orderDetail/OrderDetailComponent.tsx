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
import { FaCheck, FaX } from "react-icons/fa6";
import { TbCurrencyDollar, TbCurrencyDollarOff } from "react-icons/tb";
import { LiaEditSolid } from "react-icons/lia";
import { useRouter } from "next/navigation";
import { IoIosArrowDown } from "react-icons/io";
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
import { RiRefund2Line } from "react-icons/ri";

const formatDate = (dateString: string) => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    console.error("Invalid date:", dateString);
    return "Invalid date";
  }

  return format(date, "MMM dd, yyyy, h:mm a");
};

const handleFulfillmentStatus = async (
  _id: string,
  fulfillmentStatusToBeChanged: boolean
) => {
  try {
    const response = await fetch("/api/orders/fulfillment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: _id,
        fulfillmentStatusToBeChanged,
      }),
    });
    if (response.ok) {
      window.location.reload();
    }
  } catch (error) {
    console.error("Error updating order status:", error);
  }
};

const handlePaidStatus = async (
  _id: string,
  paidStatusToBeChanged: boolean
) => {
  console.log(_id);
  try {
    const response = await fetch("/api/orders/paid", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: _id,
        paidStatusToBeChanged,
      }),
    });
    if (response.ok) {
      window.location.reload();
    }
  } catch (error) {
    console.error("Error updating order status:", error);
  }
};

const OrderDetailComponent = ({
  order,
  useWarehouseInventory,
}: {
  order: Order;
  useWarehouseInventory: boolean;
}) => {
  const {
    orderNumber,
    total,
    name,
    email,
    products,
    tax,
    phoneNumber,
    paid,
    fulfillment,
    paymentMethod,
    _id,
    orderActivity,
    discount,
    delivery,
    appendix,
    void: orderVoid,
    voidRemark,
    transactionId,
  } = order;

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

  const handleEmailOrder = async () => {
    try {
      const response = await fetch("/api/orders/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(order),
      });
      if (response.ok) {
        toast({
          title: "Sent order",
          description: `The order has been sent to ${name.english} successfully.`,
        });
      } else {
        toast({
          title: "Failed to send order",
          description: `Failed to send order to ${name.english}. Please try again.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to send order",
        description: `Failed to send order to ${name.english}. Please try again. ${error}`,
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
    doc.text("Order Summary", pageWidth / 2, 15, { align: "center" });

    // Order Number
    doc.setFontSize(12);
    doc.text(`Order Number: ${orderNumber}`, 10, 30);

    // Customer Info
    doc.text(`Customer Name: ${name.english}`, 10, 40);
    doc.text(`Email: ${email}`, 10, 50);
    doc.text(`Phone: ${phoneNumber}`, 10, 60);

    // Items Table Header
    // @ts-ignore
    doc.autoTable({
      head: [["Item", "Quantity", "Price"]],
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
            `$${(product.price * quantity).toFixed(2)}`,
          ];
        }
        return [
          product.title,
          product.quantity,
          `$${(product.price * product.quantity).toFixed(2)}`,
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
    let yPosition = doc.autoTable.previous.finalY + 10;

    // Add Serial Keys section if available
    if (order.serialKeys && order.serialKeys.length > 0) {
      doc.setFontSize(12);
      doc.text("Serial Keys:", 10, yPosition);
      yPosition += 5;

      // Group serial keys by product
      const keysByProduct = order.serialKeys.reduce((acc: Record<string, string[]>, key) => {
        if (!acc[key.productName]) {
          acc[key.productName] = [];
        }
        acc[key.productName].push(key.key);
        return acc;
      }, {});

      // Add each product's keys
      doc.setFontSize(10);
      Object.entries(keysByProduct).forEach(([productName, keys]) => {
        doc.setFontSize(10);
        doc.text(`${productName}:`, 10, yPosition);
        yPosition += 5;

        doc.setFontSize(9);
        keys.forEach((key) => {
          doc.text(`• ${key}`, 15, yPosition);
          yPosition += 4;
        });
        yPosition += 2;
      });

      yPosition += 5;
    }

    // @ts-ignore
    doc.autoTable({
      body: [
        ...(delivery.rate > 0
          ? [["Delivery:", `$${delivery.rate.toFixed(2)}`]]
          : []),
        ...(discount.value > 0
          ? [["Discount:", `$${discount.value.toFixed(2)}`]]
          : []),
        ["Total Amount:", `$${total.toFixed(2)}`],
      ],
      styles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        lineWidth: 0,
        halign: "right",
      },
      tableWidth: "wrap",
      margin: { top: 10, right: 10, left: doc.internal.pageSize.width - 50 },
      startY: yPosition,
      theme: "plain",
    });

    // Save the PDF
    doc.save("order_summary.pdf");
  };

  const handleRefundOrder = async () => {
    try {
      // Generate a refund order number
      const refundOrderNo = `REFUND-${orderNumber}`;

      // Step 1: Process the refund through Entrust API
      const refundResponse = await fetch("/api/entrust/refund", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: total,
          orderNo: refundOrderNo,
          originalTransOrderNo: transactionId,
          remark: `Refund for order #${orderNumber}`,
        }),
      });

      const refundResult = await refundResponse.json();

      if (refundResult.success) {
        // Step 2: Void the order with "refunded" as the reason
        const voidResponse = await fetch("/api/orders/void", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId: _id,
            voidRemark: `Order refunded. Refund transaction ID: ${refundResult.transactionId || "N/A"}`,
          }),
        });

        if (voidResponse.ok) {
          toast({
            title: "Refund processed",
            description: `Refund of $${total.toFixed(2)} has been processed successfully and order has been voided.`,
          });
          window.location.reload();
        } else {
          toast({
            title: "Partial success",
            description:
              "Refund processed successfully but failed to void the order.",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Refund failed",
          description:
            refundResult.error || "Failed to process refund. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Refund failed",
        description: `Error processing refund: ${error}`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/orders"}
        rootTitle="Orders"
        pageTitle={`Order #${orderNumber}`}
      />
      <div className="flex justify-between">
        <div className="flex gap-5">
          <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
            Order #{orderNumber}
          </h1>
          <div className="flex gap-3 items-center">
            {!orderVoid ? (
              <>
                <div
                  className={`w-16 ${
                    paid ? "bg-green-200" : "bg-red-200"
                  } text-center py-1 text-[11px] font-semibold tracking-wider rounded-[4px]`}
                >
                  {paid ? "PAID" : "UNPAID"}
                </div>
                <div
                  className={`w-20 ${
                    fulfillment ? "bg-green-200" : "bg-red-200"
                  } text-center py-1 text-[11px] font-semibold rounded-[4px]`}
                >
                  {fulfillment ? "FULFILLED" : "UNFULFILLED"}
                </div>
              </>
            ) : (
              <>
                <div
                  className={`w-16 bg-gray-600 text-white
                   text-center py-1 text-[11px] font-semibold tracking-wider rounded-[4px]`}
                >
                  Void
                </div>
              </>
            )}
          </div>
        </div>
        {!order.void && (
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
                    Send Order to {name.english}?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will send email to {email} of this order.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleEmailOrder()}>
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
                {!fulfillment ? (
                  <DropdownMenuItem
                    className="px-4 gap-2"
                    onClick={() => handleFulfillmentStatus(_id, true)}
                  >
                    <FaCheck />
                    Mark as Fulfilled
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    className="px-4 gap-2"
                    onClick={() => handleFulfillmentStatus(_id, false)}
                  >
                    <FaX />
                    Mark as Unfulfilled
                  </DropdownMenuItem>
                )}
                {!paid ? (
                  <DropdownMenuItem
                    className="px-4 gap-2"
                    onClick={() => handlePaidStatus(_id, true)}
                  >
                    <TbCurrencyDollar />
                    Mark as Paid
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    className="px-4 gap-2"
                    onClick={() => handlePaidStatus(_id, false)}
                  >
                    <TbCurrencyDollarOff />
                    Mark as Unpaid
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className="px-4 gap-2"
                  onClick={() => router.push(`/orders/${_id}/edit`)}
                >
                  <LiaEditSolid />
                  Edit Order
                </DropdownMenuItem>
                {paid && transactionId && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="px-4 gap-2"
                        onSelect={(e) => e.preventDefault()}
                      >
                        <RiRefund2Line />
                        Refund Order
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Refund this order?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will refund ${total.toFixed(2)} to the customer.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleRefundOrder()}>
                          Process Refund
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
      <p className="text-sm mt-2">Placed on {formatDate(order.createdAt)}</p>
      {orderVoid && voidRemark && (
        <div className="bg-white py-6 mt-6 rounded-md">
          <h3 className="font-semibold px-8 mb-3">Remark</h3>
          <hr />
          <div className="px-8 pt-4">
            <p className="whitespace-pre-wrap text-sm">{voidRemark}</p>
          </div>
        </div>
      )}
      <div className="bg-white py-6 mt-6 rounded-md">
        <h3 className="font-semibold px-8 mb-3">Order info</h3>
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
              {/* <p className="text-xs mt-2">{name}</p> */}
              <p className="text-xs mt-2">
                {name.english && name.chinese
                  ? `${name.english} (${name.chinese})`
                  : name.english || name.chinese}
              </p>
              <p className="text-xs mt-2">{phoneNumber}</p>
            </div>
          </div>
          <hr />
          <div className="py-4">
            <h4 className="text-xs underline">Payment method</h4>
            <div className="mt-3">
              <p className="text-xs">
                {paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}
              </p>
              {transactionId && (
                <p className="text-xs">Transaction ID: {transactionId}</p>
              )}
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
            
            // Find associated serial keys for this product
            const productSerialKeys = order.serialKeys?.filter(
              (sk) => sk.productId === product.id && sk.variant === (options.length > 0)
            ) || [];

            return (
              <div
                key={index}
                className="py-4 pl-4 pr-8 border-b rounded text-sm flex flex-col w-full"
              >
                <div className="flex gap-3 justify-between">
                  <div className="flex gap-4">
                    <div>
                      <Image
                        src={
                          image
                            ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${image}`
                            : "/product.png"
                        }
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
                    <p className="w-12 truncated">${price.toFixed(2)}</p>
                    <p className="w-12 text-center">X {quantity}</p>
                    <p className="w-12 truncated text-right font-semibold">
                      ${(price * quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
                
                {/* Serial keys section */}
                {productSerialKeys.length > 0 && (
                  <div className="mt-3 ml-14">
                    <p className="text-xs font-medium text-gray-700 mb-1">Serial Keys:</p>
                    <div className="flex flex-col gap-1">
                      {productSerialKeys.map((keyObj, kidx) => (
                        <div key={kidx} className="bg-gray-50 p-2 rounded border border-gray-200">
                          <span className="font-mono text-xs">{keyObj.key}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
                  <p className="w-12 truncated">${price.toFixed(2)}</p>
                  <p className="w-12 text-center">X {quantity}</p>
                  <p className="w-12 truncated text-right font-semibold">
                    ${(price * quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            );
          }
        })}
      </div>
      <div className="bg-white py-6 mt-6 rounded-md">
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
          {/* <div className="flex justify-end">
            <Button className="rounded-3xl">Collect Payment</Button>
          </div> */}
        </div>
      </div>
      {appendix && (
        <div className="bg-white py-6 mt-6 rounded-md">
          <h3 className="font-semibold px-8 mb-3">Appendix</h3>
          <hr />
          <div className="px-8 pt-4">
            <p className="whitespace-pre-wrap text-sm">{appendix}</p>
          </div>
        </div>
      )}
      <div className="bg-white py-6 mt-6 rounded-md">
        <h3 className="font-semibold px-8 mb-3">Order activity</h3>
        <hr />
        <div className="px-8 py-4">
          {orderActivity
            .sort((a, b) => {
              const dateA = new Date(a.createdAt).getTime(); // Convert to timestamp
              const dateB = new Date(b.createdAt).getTime(); // Convert to timestamp
              return dateB - dateA; // Sort in descending order
            })
            .map((activity, index) => {
              const date = new Date(activity.createdAt);
              const formattedDate = format(date, "MMM dd, yyyy, h:mm a");

              return (
                <div key={index} className="relative mb-4">
                  <div className="absolute left-0 w-1 h-full bg-gray-300 top-0"></div>

                  <div className="relative pl-6">
                    <div className="flex justify-between">
                      <div className="flex gap-2">
                        <p className="text-sm font-semibold">
                          {activity.title}
                        </p>
                        {activity.description.length > 0 && (
                          <IoIosArrowDown className="mt-[3px]" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{formattedDate}</p>
                    </div>
                    {activity.description.length > 0 &&
                      activity.description.map((descriptionObject) => {
                        return (
                          <div className="mt-3" key={descriptionObject.title}>
                            <p className="font-semibold text-sm">
                              {descriptionObject.title}
                            </p>
                            <p className="text-xs">
                              {descriptionObject.description}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default OrderDetailComponent;
