"use client";
import { useToast } from "@/hooks/use-toast";
import React, { useEffect, useState } from "react";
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
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { Checkbox } from "../ui/checkbox";
import { format } from "date-fns";
import { SkeletonTable } from "../SkeletonTable";
import { DataTable } from "./DataTable";
import { Expenses } from "../../../types/expenses";
import { Button } from "../ui/button";
import { IoMdAdd } from "react-icons/io";
import AddExpenseComponent from "./AddExpenseComponent";
import EditExpenseComponent from "./EditExpenseComponent";

const ExpensesComponent = () => {
  const [data, setData] = useState<Expenses[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expenses | null>(null);

  const multiColumnFilterFn: FilterFn<Expenses> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.amount} ${row.original.title}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Expenses>[] = [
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
          onClick={e => e.stopPropagation()}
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
      accessorKey: "title",
      header: "Title",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const title: string = row.getValue("title");
        return title;
      },
    },
    {
      accessorKey: "amount",
      header: "Amount",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const amount: number = row.getValue("amount");
        return `$ ${amount}`;
      },
    },
  ];

  const fetchExpenses = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/expenses");
      if (!response.ok) {
        throw new Error("Failed to fetch expenses");
      }
      const result = await response.json();
      setData(result.expenses);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      toast({
        title: "Error fetching expenses",
        description: "Failed to load expenses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteExpenses = async (ids: string[]) => {
    try {
      const response = await fetch("/api/expenses", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      });
      if (response.ok) {
        const result = await response.json();
        setData((prevData) =>
          prevData.filter((expense) => !ids.includes(expense._id))
        );
        toast({
          title: result.message,
        });
      } else {
        throw new Error("Failed to delete expenses");
      }
    } catch (error) {
      console.error("Error deleting expenses:", error);
      toast({
        title: "Error deleting expenses",
        variant: "destructive",
      });
    } finally {
      setIsAlertOpen(false);
      setSelectedIds([]);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Expenses
          <span className="text-gray-500"> {data.length}</span>
        </h1>
        <AddExpenseComponent fetchExpenses={fetchExpenses} />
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
            setEditDialogOpen={setEditDialogOpen}
            setSelectedExpense={setSelectedExpense}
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
                <AlertDialogAction
                  onClick={() => handleDeleteExpenses(selectedIds)}
                >
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
      <EditExpenseComponent
        fetchExpenses={fetchExpenses}
        selectedExpense={selectedExpense}
        editDialogOpen={editDialogOpen}
        setEditDialogOpen={setEditDialogOpen}
      />
    </div>
  );
};

export default ExpensesComponent;
