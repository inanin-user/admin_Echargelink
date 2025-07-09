import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToastTitleProps } from "@radix-ui/react-toast";
import React, { useEffect, useState } from "react";
import { CustomItem, Item } from "../../../../types/orders";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Installment } from "../../../../types/invoice";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PaymentDetailComponent = ({
  paymentType,
  itemList,
  subtotal,
  total,
  depositPercentage,
  setDepositPercentage,
  depositAmount,
  balanceAmount,
  setNumberOfInstallments,
  numberOfInstallments,
  installmentStartDate,
  setInstallmentStartDate,
  installmentPaymentFrequency,
  setInstallmentPaymentFrequency,
  installments,
  setInstallments,
  dueDate,
  setDueDate,
  depositDueDate,
  setDepositDueDate,
  balanceDueDate,
  setBalanceDueDate,
  appliedDiscount,
}: {
  paymentType: "" | "balance" | "deposit" | "installment";
  subtotal: number;
  total: number;
  itemList: (CustomItem | Item)[];
  numberOfInstallments: number;
  setNumberOfInstallments: React.Dispatch<React.SetStateAction<number>>;
  depositPercentage: string;
  setDepositPercentage: React.Dispatch<React.SetStateAction<string>>;
  depositAmount: number;
  balanceAmount: number; 
  installmentStartDate: undefined | Date;
  setInstallmentStartDate: React.Dispatch<
    React.SetStateAction<Date | undefined>
  >;
  installmentPaymentFrequency: "weekly" | "monthly" | "quarterly";
  setInstallmentPaymentFrequency: React.Dispatch<
    React.SetStateAction<"weekly" | "monthly" | "quarterly">
  >;
  installments: Installment[];
  setInstallments: React.Dispatch<React.SetStateAction<Installment[]>>;
  dueDate: undefined | Date;
  setDueDate: React.Dispatch<React.SetStateAction<Date | undefined>>;
  depositDueDate: undefined | Date;
  setDepositDueDate: React.Dispatch<React.SetStateAction<Date | undefined>>;
  balanceDueDate: undefined | Date;
  setBalanceDueDate: React.Dispatch<React.SetStateAction<Date | undefined>>;
  appliedDiscount: {
    value: number;
    reason: string;
  } | null;
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Convert to integer and remove decimals
    const wholeNumber = parseInt(value);

    // Check if it's a valid number and within range
    if (!isNaN(wholeNumber) && wholeNumber >= 0 && wholeNumber <= 100) {
      setDepositPercentage(wholeNumber.toString());
    } else if (value === "") {
      setDepositPercentage("");
    }
  };

  useEffect(() => {
    if (
      installmentStartDate &&
      numberOfInstallments &&
      installmentPaymentFrequency
    ) {
      const baseInstallmentAmount = Math.ceil(total / numberOfInstallments);
      // Calculate the remaining amount after rounding down all installments
      const remainingAmount =
        total - baseInstallmentAmount * numberOfInstallments;
      const newInstallments: Installment[] = [];

      for (let i = 0; i < numberOfInstallments; i++) {
        let dueDate = new Date(installmentStartDate);

        // Calculate due date based on payment frequency
        switch (installmentPaymentFrequency) {
          case "weekly":
            dueDate.setDate(dueDate.getDate() + i * 7);
            break;
          case "monthly":
            dueDate.setMonth(dueDate.getMonth() + i);
            break;
          case "quarterly":
            dueDate.setMonth(dueDate.getMonth() + i * 3);
            break;
        }

        // Add the remaining amount to the last installment
        const amount =
          i === numberOfInstallments - 1
            ? baseInstallmentAmount + remainingAmount
            : baseInstallmentAmount;

        newInstallments.push({
          installmentNumber: String.fromCharCode(65 + i),
          dueDate: dueDate,
          amount: amount,
          status: "draft",
        });
      }

      setInstallments(newInstallments);
    }
  }, [
    installmentStartDate,
    numberOfInstallments,
    installmentPaymentFrequency,
    total,
  ]);

  const handleDepositDateChange = (date: Date | undefined) => {
    if (date) {
      setDepositDueDate(date);

      // If balance date exists and is earlier than new deposit date
      // Set balance date to one day after deposit date
      if (balanceDueDate && date >= balanceDueDate) {
        const newBalanceDate = new Date(date);
        newBalanceDate.setDate(newBalanceDate.getDate() + 1);
        setBalanceDueDate(newBalanceDate);
      }
    }
  };

  const handleBalanceDateChange = (date: Date | undefined) => {
    if (date) {
      setBalanceDueDate(date);

      // If deposit date exists and is later than new balance date
      // Set deposit date to one day before balance date
      if (depositDueDate && depositDueDate >= date) {
        const newDepositDate = new Date(date);
        newDepositDate.setDate(newDepositDate.getDate() - 1);
        setDepositDueDate(newDepositDate);
      }
    }
  };

  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-4 px-8 font-medium text-lg">Invoice Details</h3>
      <hr />
      {paymentType === "balance" && itemList.length > 0 ? (
        <div className="px-8 py-6">
          <p className="text-sm mb-2">Due Date</p>
          {/* Calendar */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[300px] justify-start text-left font-normal",
                  !dueDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dueDate ? (
                  format(dueDate, "LLL dd, y")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <Calendar
                initialFocus
                mode="single"
                selected={dueDate}
                onSelect={setDueDate}
              />
            </PopoverContent>
          </Popover>
          {appliedDiscount && (
            <div className="my-5 flex flex-col gap-2">
              <div className="flex justify-between">
                <p>Subtotal</p>
                <p>${subtotal.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p>Discount</p>
                <p>-${appliedDiscount.value.toFixed(2)}</p>
              </div>
            </div>
          )}
          <hr className="mt-5" />
          <div className="font-semibold mt-4 flex justify-between">
            <p>Total</p>
            <p>${total.toFixed(2)}</p>
          </div>
        </div>
      ) : paymentType === "deposit" && itemList.length > 0 ? (
        <div className="px-8 py-6">
          <p className="text-sm mb-2">Deposit Due Date</p>
          {/* Calendar */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[300px] justify-start text-left font-normal",
                  !depositDueDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {depositDueDate ? (
                  format(depositDueDate, "LLL dd, y")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <Calendar
                initialFocus
                mode="single"
                selected={depositDueDate}
                onSelect={handleDepositDateChange}
              />
            </PopoverContent>
          </Popover>
          <p className="text-sm mb-2 mt-5">Balance Due Date</p>
          {/* Calendar */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[300px] justify-start text-left font-normal",
                  !balanceDueDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {balanceDueDate ? (
                  format(balanceDueDate, "LLL dd, y")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <Calendar
                initialFocus
                mode="single"
                selected={balanceDueDate}
                onSelect={handleBalanceDateChange}
              />
            </PopoverContent>
          </Popover>
          <p className="text-sm mb-2 mt-5">Deposit Percentage (%)</p>
          <Input
            type="number"
            min={0}
            max={100}
            className="w-48"
            value={depositPercentage}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              // Prevent decimal point
              if (e.key === ".") {
                e.preventDefault();
              }
            }}
          />
          <div className="flex justify-between mt-5">
            <p className="text-sm mb-2 mt-4">Deposit amount ($)</p>
            <p>$ {depositAmount}</p>
          </div>
          <div className="flex justify-between">
            <p className="text-sm mb-2 mt-4">Balance amount ($)</p>
            <p>$ {balanceAmount}</p>
          </div>
        </div>
      ) : paymentType === "installment" && itemList.length > 0 ? (
        <div className="px-8 py-6">
          <p className="text-sm mb-2">Number of installments</p>
          {/* Select */}
          <Select
            value={`${numberOfInstallments}`}
            onValueChange={(value) => setNumberOfInstallments(parseInt(value))}
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Select number of installments" />
            </SelectTrigger>
            <SelectContent>
              {[2, 3, 4, 5, 6].map((number) => (
                <SelectItem key={number} value={number.toString()}>
                  {number} Installments
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm mb-2 mt-5">Start Date</p>
          {/* Calendar */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[300px] justify-start text-left font-normal",
                  !installmentStartDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {installmentStartDate ? (
                  format(installmentStartDate, "LLL dd, y")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <Calendar
                initialFocus
                mode="single"
                selected={installmentStartDate}
                onSelect={setInstallmentStartDate}
              />
            </PopoverContent>
          </Popover>
          <p className="text-sm mb-2 mt-5">Payment Frequency</p>
          {/* Select */}
          <Select
            value={installmentPaymentFrequency}
            onValueChange={(value: "weekly" | "monthly" | "quarterly") =>
              setInstallmentPaymentFrequency(value)
            }
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Select payment frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm mb-2 mt-5">Payment Schedule Preview</p>
          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Installment</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {installments.map((installment, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    {String.fromCharCode(65 + index)}{" "}
                    {/* Converts 0->A, 1->B, etc */}
                  </TableCell>
                  <TableCell>
                    {format(installment.dueDate, "LLL dd, y")}
                  </TableCell>
                  <TableCell className="text-right">
                    ${installment.amount.toFixed(2)}
                  </TableCell>
                  <TableCell className="capitalize">
                    {installment.status}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="px-8 py-6">
          Please choose a payment type and add an item.
        </div>
      )}
    </div>
  );
};

export default PaymentDetailComponent;
