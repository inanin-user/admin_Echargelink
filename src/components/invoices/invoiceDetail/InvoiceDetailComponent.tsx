"use client";
import React, { useEffect, useState } from "react";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import { format } from "date-fns";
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
import { InvoiceType } from "../../../../types/invoice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RiCalendarScheduleLine } from "react-icons/ri";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { useRouter } from "next/navigation";
import Image from "next/image";

const formatDate = (dateString: Date) => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    console.error("Invalid date:", dateString);
    return "Invalid date";
  }

  return format(date, "MMM dd, yyyy");
};

const InvoiceDetailComponent = ({
  invoice,
  client,
}: {
  invoice: InvoiceType;
  client: string;
}) => {
  const {
    invoiceNumber,
    total,
    title,
    customerInfo,
    products,
    // tax,
    // title,
    createdAt,
    status,
    _id,
    appendix,
    installmentDetails,
    paymentType,
    depositDetails,
    dueDate,
    discount,
  } = invoice;
  const { email, name } = customerInfo;

  const [address, setAddress] = useState({
    english: "",
    chinese: "",
  });
  const [phoneNumber, setPhoneNumber] = useState("");

  const { toast } = useToast();
  const router = useRouter();

  const subtotal = products.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0
  );

  const [scheduleDueDate, setScheduleDueDate] = useState<Date | undefined>(
    undefined
  );
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [scheduleAlertOpen, setScheduleAlertOpen] = useState(false);

  useEffect(() => {
    getCustomerInfo();
  }, []);

  const getCustomerInfo = async () => {
    try {
      const response = await fetch(`/api/customers/${customerInfo.email}`);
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

  // const handleMoveToOrder = async () => {
  //   try {
  //     const response = await fetch(`/api/quotations/createOrder`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({ quotationId: _id }),
  //     });

  //     if (response.ok) {
  //       toast({
  //         title: "Moved to Orders",
  //         description: "The quotation has been moved to orders successfully.",
  //       });
  //     }
  //   } catch (error) {
  //     toast({
  //       title: "Failed to move to Orders",
  //       description: `Failed to move the quotation to orders. Please try again. ${error}`,
  //       variant: "destructive",
  //     });
  //   }
  // };

  const handleEmailQuotation = async () => {
    try {
      const response = await fetch(`/api/invoices/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...invoice, address, phoneNumber, subtotal }),
      });

      if (response.ok) {
        toast({
          title: "Sent Invoice",
          description: `The invoice has been sent to ${name.english} successfully.`,
        });
      } else {
        toast({
          title: "Failed to send Invoice",
          description: `Failed to send invoice to ${name.english}. Please try again.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to send Invoice",
        description: `Failed to send invoice to ${name.english}. Please try again. ${error}`,
        variant: "destructive",
      });
    }
  };

  const handleScheduleInvoice = async () => {
    try {
      const response = await fetch(`/api/invoices/schedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...invoice, scheduleDueDate }),
      });

      if (response.ok) {
        toast({
          title: "Scheduled Invoice",
          description: `The invoice has been scheduled.`,
        });
        setScheduleDialogOpen(false);
        setScheduleAlertOpen(false);
        router.push("/invoices");
      } else {
        toast({
          title: "Failed to schedule Invoice",
          description: `Failed to schedule invoice. Please try again.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to schedule Invoice",
        description: `Failed to schedule invoice. Please try again. ${error}`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/invoices"}
        rootTitle="Invoice"
        pageTitle={`Invoice ${invoiceNumber}`}
      />

      {status === "draft" && (
        <div className="flex justify-end">
          <div className="flex gap-5">
            {paymentType === "balance" && (
              <Dialog
                open={scheduleDialogOpen}
                onOpenChange={setScheduleDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center group">
                    <RiCalendarScheduleLine className="text-xl" />
                    <span className="w-0 max-w-0 whitespace-nowrap overflow-hidden opacity-0 translate-x-[-10px] group-hover:w-auto group-hover:max-w-[200px] group-hover:opacity-100 group-hover:translate-x-0 group-hover:ml-2 transition-all duration-500 ease-out">
                      Schedule future invoice
                    </span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Schedule future invoice</DialogTitle>
                    <div className="py-6">
                      <p className="text-sm mb-2">Due Date</p>
                      {/* Calendar */}
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            id="date"
                            variant={"outline"}
                            className={cn(
                              "w-[300px] justify-start text-left font-normal",
                              !scheduleDueDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {scheduleDueDate ? (
                              format(scheduleDueDate, "LLL dd, y")
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent>
                          <Calendar
                            initialFocus
                            mode="single"
                            selected={scheduleDueDate}
                            onSelect={setScheduleDueDate}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="flex justify-end">
                      <AlertDialog
                        open={scheduleAlertOpen}
                        onOpenChange={setScheduleAlertOpen}
                      >
                        <AlertDialogTrigger asChild>
                          <Button disabled={!scheduleDueDate}>Schedule</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Are you sure you want to schedule the invoice?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This will an identical invoice with a new due
                              date.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleScheduleInvoice()}
                            >
                              Continue
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </DialogHeader>
                </DialogContent>
              </Dialog>
            )}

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
              <Link href={`/invoices/${_id}/edit`}>Edit Invoice</Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                {/* <Button>Move to Orders</Button> */}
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
                  {/* <AlertDialogAction onClick={() => handleMoveToOrder()}>
                    Continue
                  </AlertDialogAction> */}
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
      <div className="bg-white py-6 mt-6 rounded-md ">
        <div className="flex justify-between px-8 mb-4">
          <Image
            src="/images/alalba-logo.png"
            width={60}
            height={60}
            alt="logo"
          />
          <p className="text-sm text-right">
            Shop 221, 荷里活廣場, 鑽石山, <br />
            Kowloon Shop B77A Windsor House, <br />
            CWB Hong Kong
          </p>
        </div>
        <div className="px-8 flex justify-between">
          <div>
            <h3 className="font-semibold">
              {client === "Ms.Cheung" ? "Expander" : "Alalba"}
            </h3>
          </div>
          <div
            className={` text-white py-1 px-4 text-xs font-semibold ${
              status === "draft" && "bg-gray-400"
            } `}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </div>
        </div>
        <p className="text-sm text-gray-500 px-8">{email}</p>
        <div className="px-8 mt-4 flex justify-between">
          <p className="font-semibold">Invoice</p>

          <div className="flex flex-col gap-1 text-end">
            <p className="text-sm ">Invoice: #{invoiceNumber}</p>
            <p className="text-sm">
              Issued on: {formatDate(new Date(createdAt))}
            </p>
            {paymentType === "balance" && dueDate && (
              <p className="text-sm">Due date: {formatDate(dueDate)}</p>
            )}
            <p className="text-sm">Payment Type: {paymentType}</p>
            {/* {depositDetails && (
              <p className="text-xs">
                Deposit Due date: {formatDate(depositDetails.depositDueDate)}
              </p>
            )}
            {depositDetails && (
              <p className="text-xs">
                Balance Due date: {formatDate(depositDetails.balanceDueDate)}
              </p>
            )} */}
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
            <tr className={`text-sm bg-blue-200 text-gray-600`}>
              <th>SKU</th>
              <th className="py-3">Product or Service</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => {
              const { price, title, quantity, sku } = product;
              return (
                <tr key={index} className="text-center text-sm">
                  <td className="py-2">{sku}</td>
                  <td className="py-2">{title}</td>
                  <td>${price.toFixed(2)}</td>
                  <td>{quantity}</td>
                  <td>${(price * quantity).toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {paymentType === "deposit" && depositDetails && (
          <table className="w-full mt-12">
            <thead>
              <tr className={`text-sm bg-blue-200 text-gray-600`}>
                <th></th>
                <th className="py-3">Due Date</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-center text-sm">
                <td className="py-2">Deposit</td>
                <td>{formatDate(depositDetails.depositDueDate)}</td>
                <td>
                  ${depositDetails.depositAmount.toFixed(2)} (
                  {depositDetails.depositPercentage}%)
                </td>
              </tr>
              <tr className="text-center text-sm">
                <td className="py-2">Balance</td>
                <td>{formatDate(depositDetails.balanceDueDate)}</td>
                <td>
                  ${depositDetails.balanceAmount.toFixed(2)} (
                  {100 - depositDetails.depositPercentage}%)
                </td>
              </tr>
            </tbody>
          </table>
        )}
        {paymentType === "installment" &&
          installmentDetails &&
          installmentDetails.installments.length > 0 && (
            <table className="w-full mt-12">
              <thead>
                <tr className={`text-xs bg-blue-200 text-gray-600`}>
                  <th className="py-3">Installment Number</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {installmentDetails.installments.map((installment, index) => {
                  const { installmentNumber, dueDate, amount, status } =
                    installment;
                  return (
                    <tr key={index} className="text-center text-xs">
                      <td className="py-2">{installmentNumber}</td>
                      <td>{formatDate(dueDate)}</td>

                      <td>${amount.toFixed(2)}</td>
                      <td>{status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

        {discount && (
          <div className="flex justify-end px-8 mt-8">
            <table className="w-1/3 mt-4 text-end">
              <tbody>
                <tr>
                  <td className="text-left">Subtotal</td>
                  <td>${subtotal.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="text-left">Discount</td>
                  <td>-${discount.value.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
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
        {appendix !== "" && (
          <div className="px-8 mt-5">
            <hr />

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

export default InvoiceDetailComponent;
