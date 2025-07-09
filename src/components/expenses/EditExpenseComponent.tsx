import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { Input } from "../ui/input";
import { Expenses } from "../../../types/expenses";

const EditExpenseComponent = ({
  fetchExpenses,
  selectedExpense,
  editDialogOpen,
  setEditDialogOpen,
}: {
  fetchExpenses: () => Promise<void>;
  selectedExpense: Expenses | null;
  editDialogOpen: boolean;
  setEditDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState(0);
  useEffect(() => {
    if (selectedExpense) {
      setTitle(selectedExpense.title);
      setAmount(selectedExpense.amount);
    }
  }, [selectedExpense]);
  const handleEditExpense = async () => {
    try {
      const response = await fetch("/api/expenses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedExpense?._id,
          title,
          amount,
        }),
      });
      if (response.ok) {
        toast({
          title: "Expense updated successfully",
        });

        await fetchExpenses();
        setEditDialogOpen(false);
      }
    } catch (err) {
      console.error("Error updating expense:", err);
      toast({
        title: "Error updating expense",
        variant: "destructive",
      });
    }
  };
  return (
    <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
        </DialogHeader>
        <div className="mt-3">
          <label className="text-sm">Title: </label>
          <Input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
            }}
          />
        </div>
        <div className="mt-3">
          <label className="text-sm">Amount: </label>
          <div className="relative">
            <p className="absolute text-gray-500 ml-3 mt-[7.5px]">$</p>
            <Input
              className="pl-6"
              value={amount}
              type="number"
              min={0}
              onChange={(e) => setAmount(parseFloat(e.target.value))}
            />
          </div>
        </div>
        <div className="flex justify-end mt-5">
          <Button
            onClick={() => {
              handleEditExpense();
            }}
            disabled={!title || !amount}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditExpenseComponent;
