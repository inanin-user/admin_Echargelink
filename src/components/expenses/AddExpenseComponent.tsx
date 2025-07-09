import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { IoMdAdd } from "react-icons/io";
import { useToast } from "@/hooks/use-toast";
import { Input } from "../ui/input";

const AddExpenseComponent = ({
  fetchExpenses,
}: {
  fetchExpenses: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleAddExpense = async () => {
    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, amount }),
      });
      if (response.ok) {
        toast({
          title: "Expense added successfully",
        });
        setTitle("");
        setAmount(0);
        fetchExpenses();
        setDialogOpen(false);
      } else {
        toast({
          title: "Failed to add expense",
          description: "Please try again later.",
        });
      }
    } catch (err) {
      toast({
        title: "Failed to add expense",
        description: "Please try again later.",
      });
    }
  };
  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <div className="flex gap-5">
          <Button className="gap-2">
            <IoMdAdd className="text-lg" />
            Add Expense
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
        </DialogHeader>
        <div className="mt-3">
          <label className="text-sm">Title: </label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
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
              handleAddExpense();
            }}
            disabled={!title || !amount}
          >
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddExpenseComponent;
