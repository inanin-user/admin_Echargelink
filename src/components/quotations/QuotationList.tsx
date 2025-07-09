"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { SkeletonTable } from "./SkeletonTable";
import { format } from "date-fns";
import { Button } from "../ui/button";
import { IoMdAdd } from "react-icons/io";
import QuotationDropdown from "./QuotationDropdown";
import { Quotation } from "../../../types/quotations";

const QuotationList = () => {
  const [data, setData] = useState<Quotation[]>([]);
  // const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // const [isAlertOpen, setIsAlertOpen] = useState(false);

  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  console.log(data);
  const fetchQuotations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/quotations");
      if (!response.ok) {
        throw new Error("Failed to fetch quotations");
      }
      const result = await response.json();
      setData(result.quotations);
    } catch (error) {
      console.error("Error fetching quotations:", error);
      toast({
        title: "Error fetching quotations",
        description: "Failed to load quotations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchQuotations();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);

    // Check if the date is valid
    if (isNaN(date.getTime())) {
      console.error("Invalid date:", dateString);
      return "Invalid date"; // Return a fallback string or handle the error as needed
    }

    return format(date, "dd/MM/yyyy");
  };

  const startOfToday = (date: Date) => new Date(date.setHours(0, 0, 0, 0));

  const multiColumnFilterFn: FilterFn<Quotation> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.quotationNumber} ${row.original.title} ${row.original.name.english} ${row.original.status}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Quotation>[] = [
    // {
    //   id: "select",
    //   header: ({ table }) => (
    //     <Checkbox
    //       className="rounded-[5px]"
    //       checked={table.getIsAllPageRowsSelected()}
    //       onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
    //       aria-label="Select all"
    //     />
    //   ),
    //   cell: ({ row }) => (
    //     <Checkbox
    //       className="rounded-[5px]"
    //       checked={row.getIsSelected()}
    //       onCheckedChange={(value) => row.toggleSelected(!!value)}
    //       aria-label="Select row"
    //     />
    //   ),
    //   enableSorting: false,
    //   enableHiding: false,
    // },

    {
      accessorKey: "quotationNumber",
      filterFn: multiColumnFilterFn,
      header: "Number",
      cell: ({ row }) => {
        const quotationNumber: number = row.getValue("quotationNumber");

        return (
          <div
            className={`${
              row.original.validDate &&
              new Date(row.original.validDate) < startOfToday(new Date()) &&
              row.original.status !== "accepted" &&
              "text-red-500"
            }`}
          >
            {quotationNumber}
          </div>
        );
      },
    },
    {
      accessorKey: "title",
      filterFn: multiColumnFilterFn,
      header: "Title",
      cell: ({ row }) => {
        const title: string = row.getValue("title");
        return (
          <span
            className={`${
              row.original.validDate &&
              new Date(row.original.validDate) < startOfToday(new Date()) &&
              row.original.status !== "accepted" &&
              "text-red-500"
            }`}
          >
            {title}
          </span>
        );
      },
    },
    {
      accessorKey: "name",
      filterFn: multiColumnFilterFn,
      header: "Customer",
      cell: ({ row }) => {
        const name: {
          english: string;
          chinese: string;
        } = row.getValue("name");
        return (
          <div
            className={`${
              row.original.validDate &&
              new Date(row.original.validDate) < startOfToday(new Date()) &&
              row.original.status !== "accepted" &&
              "text-red-500"
            }`}
          >
            {name.english && name.chinese
              ? `${name.english} (${name.chinese})`
              : name.english || name.chinese}
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created on",
      cell: ({ row }) => {
        const createdAt: string = row.getValue("createdAt");
        return (
          <span
            className={`${
              row.original.validDate &&
              new Date(row.original.validDate) < startOfToday(new Date()) &&
              row.original.status !== "accepted" &&
              "text-red-500"
            }`}
          >
            {formatDate(createdAt)}
          </span>
        );
      },
    },
    {
      accessorKey: "validDate",
      header: "Valid Date",
      cell: ({ row }) => {
        const validDate: string = row.getValue("validDate");
        return (
          <span
            className={`${
              row.original.validDate &&
              new Date(row.original.validDate) <= startOfToday(new Date()) &&
              row.original.status !== "accepted" &&
              "text-red-500"
            }`}
          >
            {formatDate(validDate)}
          </span>
        );
      },
    },
    {
      accessorKey: "total",
      header: "Total price",
      cell: ({ row }) => {
        const total: number = row.getValue("total");
        return (
          <span
            className={`${
              row.original.validDate &&
              new Date(row.original.validDate) < startOfToday(new Date()) &&
              row.original.status !== "accepted" &&
              "text-red-500"
            }`}
          >
            ${total.toFixed(2)}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      filterFn: multiColumnFilterFn,
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status");

        return (
          <div className="flex">
            {status === "draft" && (
              <div className="bg-gray-400 w-20 text-center text-white font-semibold py-1 text-xs">
                Draft
              </div>
            )}
            {status === "accepted" && (
              <div className="w-20 bg-blue-400 text-center text-white font-semibold py-1 text-xs">
                Accepted
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "option",
      header: "",
      cell: ({ row }) => {
        return (
          <QuotationDropdown
            id={row.original._id}
            fetchQuotations={fetchQuotations}
            status={row.original.status}
          />
        );
      },
    },
  ];

  return (
    <>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Quotations <span className="text-gray-500">{data.length}</span>
        </h1>
        <div className="flex gap-5">
          <Button
            onClick={() => router.push("/quotations/add")}
            className="gap-2"
          >
            <IoMdAdd className="text-lg" />
            New Quote
          </Button>
        </div>
      </div>
      <p>Create, manage and send quotations to potential clients.</p>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-8 bg-white rounded-lg mt-8">
          <DataTable columns={columns} data={data} />
        </div>
      )}
    </>
  );
};

export default QuotationList;
