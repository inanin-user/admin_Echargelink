"use client";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "../SkeletonTable";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { useToast } from "@/hooks/use-toast";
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
import { Job } from "../../../types/job";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { MdOutlineEdit } from "react-icons/md";
import { IoMdAdd } from "react-icons/io";

const RecruitmentComponent = () => {
  const [data, setData] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const multiColumnFilterFn: FilterFn<Job> = (row, columnId, filterValue) => {
    const searchableRowContent = `${row.original.position} ${row.original.education} ${row.original.experience} ${row.original.companyProfile} ${row.original.responsibility} ${row.original.requirement} ${row.original.status}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Job>[] = [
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
      accessorKey: "position",
      header: "Position",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const position: string = row.getValue("position");
        return position;
      },
    },
    {
      accessorKey: "education",
      header: "Education",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const education: string = row.getValue("education");
        return education;
      },
    },
    {
      accessorKey: "experience",
      header: "Experience",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const experience: string = row.getValue("experience");
        return experience;
      },
    },
    {
      accessorKey: "date",
      header: "Date",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const startDate = row.original.startDate;
        const endDate = row.original.endDate;
        return `${format(startDate, "yyyy-MM-dd")} - ${format(endDate, "yyyy-MM-dd")}`;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        return (
          <div className="flex justify-end">
            <Button
              variant="outline"
              className="p-3 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
              onClick={() =>
                router.push(`/recruitment/edit/${row.original._id}`)
              }
            >
              <MdOutlineEdit className="text-lg" />
            </Button>
          </div>
        );
      },
    },
  ];

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/recruitment");
      if (!response.ok) {
        throw new Error("Failed to fetch jobs");
      }
      const result = await response.json();
      setData(result.jobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast({
        title: "Error fetching jobs",
        description: "Failed to load jobs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJobs = async (ids: string[]) => {
    try {
      const response = await fetch("/api/recruitment", {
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
        throw new Error("Failed to delete jobs");
      }
    } catch (error) {
      console.error("Error deleting jobs:", error);
      toast({
        title: "Error deleting jobs",
        variant: "destructive",
      });
    } finally {
      setIsAlertOpen(false);
      setSelectedIds([]);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Jobs
          <span className="text-gray-500"> {data.length}</span>
        </h1>
        <Button
          onClick={() => router.push("/recruitment/add")}
          className="gap-2"
        >
          <IoMdAdd className="text-lg" />
          Add Job
        </Button>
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
                    ? "the selected Job"
                    : `${selectedIds.length} selected logs`}
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => handleDeleteJobs(selectedIds)}
                >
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

export default RecruitmentComponent;
