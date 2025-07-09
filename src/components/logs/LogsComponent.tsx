"use client";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "./SkeletonTable";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { useToast } from "@/hooks/use-toast";
import { Log } from "../../../types/logs";
import { format } from "date-fns";
import { Checkbox } from "../ui/checkbox";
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

const LogsComponent = () => {
  const [data, setData] = useState<Log[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const multiColumnFilterFn: FilterFn<Log> = (row, columnId, filterValue) => {
    const searchableRowContent = `${row.original.username} ${row.original.title} ${row.original.page}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Log>[] = [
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
      accessorKey: "createdAt",
      header: "Date",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const date: string = row.getValue("createdAt");
        return format(date, "MMM dd, yyyy, h:mm a");
      },
    },
    {
      accessorKey: "username",
      header: "User",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const username: string = row.getValue("username");
        return username;
      },
    },
    {
      accessorKey: "page",
      header: "Function",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const page: string = row.getValue("page");
        return page;
      },
    },
    {
      accessorKey: "title",
      header: "Message",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const title: string = row.getValue("title");
        return title;
      },
    },
  ];

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/logs");
      if (!response.ok) {
        throw new Error("Failed to fetch logs");
      }
      const result = await response.json();
      setData(result.logs);
    } catch (error) {
      console.error("Error fetching logs:", error);
      toast({
        title: "Error fetching logs",
        description: "Failed to load logs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLogs = async (ids: string[]) => {
    try {
      const logsToDelete = data.filter((log) => ids.includes(log._id));
      const response = await fetch("/api/logs", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      });
      if (response.ok) {
        const result = await response.json();
        setData((prevData) =>
          prevData.filter((product) => !ids.includes(product._id))
        );
        toast({
          title: result.message,
        });
      } else {
        throw new Error("Failed to delete logs");
      }
    } catch (error) {
      console.error("Error deleting logs:", error);
      toast({
        title: "Error deleting logs",
        variant: "destructive",
      });
    } finally {
      setIsAlertOpen(false);
      setSelectedIds([]);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Logs
          <span className="text-gray-500"> {data.length}</span>
        </h1>
      </div>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-8 bg-white rounded-lg mt-8">
          <DataTable
            columns={columns}
            data={data}
            onDelete={(ids) => {
              setSelectedIds(ids);
              setIsAlertOpen(true);
            }}
          />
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
                <AlertDialogAction onClick={() => handleDeleteLogs(selectedIds)}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
};

export default LogsComponent;
