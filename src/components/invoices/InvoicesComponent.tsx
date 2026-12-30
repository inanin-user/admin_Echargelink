"use client";
import React, { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import { IoIosArrowDown, IoIosInformationCircleOutline } from "react-icons/io";
import { RiExchangeDollarLine } from "react-icons/ri";
import { format, isValid } from "date-fns";
import { BsCardList } from "react-icons/bs";
import { PiChartBarLight } from "react-icons/pi";
import { CiDollar, CiSettings } from "react-icons/ci";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRouter } from "next/navigation";
import { DataTable } from "./DataTable";
import { SkeletonTable } from "./SkeletonTable";
import { Checkbox } from "../ui/checkbox";
import { Column, ColumnDef, FilterFn } from "@tanstack/react-table";
import { InvoiceType } from "../../../types/invoice";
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
import InvoiceDropdown from "./InvoiceDropdown";

const CreateNewDropdownMenuItemDiv = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => {
  const router = useRouter();
  return (
    <div className="pr-4" onClick={() => router.push("/invoices/add")}>
      <h4 className="text-base">{title}</h4>
      <p className="w-48 text-gray-500 text-xs">{description}</p>
    </div>
  );
};

const MoreActionsDropdownMenu = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="gap-2" variant="outline">
          More Actions
          <IoIosArrowDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="px-4 py-3">
        <DropdownMenuItem className="cursor-pointer gap-2">
          <RiExchangeDollarLine className="text-2xl" />
          Manage recurring invoices
        </DropdownMenuItem>
        {/* <DropdownMenuItem className="cursor-pointer gap-2">
          <BsCardList className="text-2xl" />
          Create items & services
        </DropdownMenuItem> */}
        {/* <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer gap-2">
          <PiChartBarLight className="text-2xl" />
          View reports
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-2">
          <CiDollar className="text-2xl" />
          Accept payments
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-2">
          <CiSettings className="text-2xl" />
          Update invoice settings
        </DropdownMenuItem> */}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const CreateNewDropdownMenu = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="gap-2">
          Create New
          <IoIosArrowDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="px-4 py-3 mr-7">
        <DropdownMenuItem className="cursor-pointer">
          <CreateNewDropdownMenuItemDiv
            title="Invoice"
            description="Bill your clients for products and services."
          />
        </DropdownMenuItem>
        {/* <DropdownMenuSeparator /> */}
        {/* <DropdownMenuItem className="cursor-pointer">
          <CreateNewDropdownMenuItemDiv
            title="Invoice & Order"
            description="Send an invoice that will generate an order once paid."
          />
        </DropdownMenuItem> */}
        {/* <DropdownMenuSeparator /> */}
        {/* <DropdownMenuItem className="cursor-pointer">
          <CreateNewDropdownMenuItemDiv
            title="Recurring Invoice"
            description="Set up automatic invoices on a weekly, monthly, or yearly schedule."
          />
        </DropdownMenuItem> */}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const OverviewBox = ({
  title,
  cost,
  description,
}: {
  title: string;
  cost: number;
  description: string;
}) => {
  return (
    <div>
      <h4 className="font-semibold text-gray-500">
        {title}{" "}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <IoIosInformationCircleOutline className="text-xl text-pink-500" />
            </TooltipTrigger>
            <TooltipContent className="w-44">
              <p className="text-xs">{description}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </h4>
      <p className="text-center text-2xl font-medium text-gray-900">
        ${cost.toFixed(2)}
      </p>
    </div>
  );
};

const InvoicesComponent = () => {
  const [data, setData] = useState<InvoiceType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const { toast } = useToast();

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/invoices", {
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

  const handleDeleteInvoices = async (ids: string[]) => {
    try {
      const invoicesToDelete = data.filter((invoice) =>
        ids.includes(invoice._id)
      );
      const response = await fetch("/api/invoices", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      });
      if (response.ok) {
        const result = await response.json();
        setData((prevData) =>
          prevData.filter((invoice) => !ids.includes(invoice._id))
        );
        toast({
          title: result.message,
        });
      } else {
        throw new Error("Failed to delete invoices");
      }
    } catch (error) {
      console.error("Error deleting invoices:", error);
      toast({
        title: "Error deleting invoices",
        variant: "destructive",
      });
    } finally {
      setIsAlertOpen(false);
      setSelectedIds([]);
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
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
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
        return isValid(row.original.createdAt) ? format(row.original.createdAt, "dd/MM/yyyy") : "-";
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
        if (row.original.status === "draft") {
          return (
            <div className="bg-gray-400 w-20 text-center text-white font-semibold py-1 text-xs">
              Draft
            </div>
          );
        } else if (row.original.status === "pending") {
          return (
            <div className="bg-blue-400 w-20 text-center text-white font-semibold py-1 text-xs">
              Pending
            </div>
          );
        } else if (row.original.status === "paid") {
          return (
            <div className="bg-green-400 w-20 text-center text-white font-semibold py-1 text-xs">
              Paid
            </div>
          );
        }
      },
    },
    {
      accessorKey: "option",
      header: "",
      cell: ({ row }) => {
        return (
          <InvoiceDropdown
            id={row.original._id}
            status={row.original.status}
            fetchInvoices={fetchInvoices}
          />
        );
      },
    },
  ];
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Invoices <span className="text-gray-500">{data.length}</span>
        </h1>
        <div className="flex gap-5">
          {/* <MoreActionsDropdownMenu /> */}
          <CreateNewDropdownMenu />
        </div>
      </div>
      <div className="p-8 bg-white rounded-lg mt-8">
        {isLoading ? (
          <SkeletonTable />
        ) : (
          <DataTable
            columns={columns}
            data={data}
            onDelete={(ids) => {
              setSelectedIds(ids);
              setIsAlertOpen(true);
            }}
          />
        )}
      </div>
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete{" "}
              {selectedIds.length === 1
                ? "the selected log"
                : `${selectedIds.length} selected logs`}
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteInvoices(selectedIds)}
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* <p>Send invoices to your clients and get paid online.</p> */}
      {/* <div className="bg-white rounded-md mt-8">
        <h3 className="py-4 px-8 font-medium text-lg">Overview</h3>
        <hr />
        <div className="px-8 py-6 flex justify-around">
          <OverviewBox
            title="Outstanding"
            cost={0.0}
            description="This is the total amount not paid in sent invoices, including overdue."
          />
          <div className="border-l border-gray-300 h-15"></div>
          <OverviewBox
            title="Overdue"
            cost={0.0}
            description="This is the total amount not paid in overdue invoices."
          />
          <div className="border-l border-gray-300 h-15"></div>
          <OverviewBox
            title="Total Paid"
            cost={0.0}
            description="This is the total amount received via invoices."
          />
        </div>
      </div> */}
    </div>
  );
};

export default InvoicesComponent;
