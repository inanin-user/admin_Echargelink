"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import { useState } from "react";
import { MdOutlineEditCalendar } from "react-icons/md";
import { AnnualLeaveRecords } from "../../../../types/AnnualLeaveRecords";

const EditAnnualLeaveRecord = ({
  getAnnualLeaveRecord,
  annualLeaveRecord,
  id,
}: {
  getAnnualLeaveRecord: () => Promise<void>;
  annualLeaveRecord: AnnualLeaveRecords[] | null;
  id: string;
}) => {
  const [open, setOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [leaveUsed, setLeaveUsed] = useState<number | "">("");
  const [leaveBalance, setLeaveBalance] = useState<string | "">("");
  const [totalLeave, setTotalLeave] = useState<string | "">("");

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
    const record = annualLeaveRecord?.find(
      (record) => record.year.toString() === year
    );
    if (record) {
      setLeaveUsed(record.leaveUsed);
      setLeaveBalance(record.leaveBalance);
      setTotalLeave(record.totalLeave);
    } else {
      setLeaveUsed("");
      setLeaveBalance("");
      setTotalLeave("");
    }
  };

  const handleConfirmButton = async () => {
    if (typeof leaveUsed === "number" && leaveUsed > Number(totalLeave)) {
      alert("Leave used cannot exceed total leave");
      return;
    }
    if (typeof leaveUsed === "number" && leaveUsed < 0) {
        alert("Leave used cannot less than zero");
        return;
      }
    if (selectedYear === null) {
      alert("Please select a year");
      return;
    }
  
    try {
      const response = await fetch(`/api/employee/annualLeaveRecords/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          employeeId: id,
          year: parseInt(selectedYear),
          leaveUsed: typeof leaveUsed === "number" ? leaveUsed : 0,
          leaveBalance: predictedLeaveBalance, // Use predictedLeaveBalance
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to update leave record");
      }
      await getAnnualLeaveRecord(); // Fetch updated annual leave record data
      setOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDialogClose = () => {
    setOpen(false);
    setSelectedYear(null); // Reset selectedYear when closing the dialog
    setLeaveUsed(""); // Reset leaveUsed
    setLeaveBalance(""); // Reset leaveBalance
    setTotalLeave(""); // Reset totalLeave
  };

  const predictedLeaveBalance =
    typeof totalLeave === "string" &&
    !isNaN(Number(totalLeave)) &&
    typeof leaveUsed === "number" &&
    !isNaN(leaveUsed)
      ? Number(totalLeave) - leaveUsed
      : "";

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) handleDialogClose();
        setOpen(isOpen);
      }}
    >
      <DialogTrigger asChild>
        <Button className="bg-white-1 text-black-1 border border-[#757575] border-opacity-60 hover:bg-orange hover:text-white-1 hover:border-orange cursor-pointer flex gap-1 mt-3 mb-3">
          <MdOutlineEditCalendar className="text-2xl" />
          <p>Amend Leave</p>
        </Button>
      </DialogTrigger>
      <DialogOverlay />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Amend Leave</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Select onValueChange={handleYearChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Choose Year" />
            </SelectTrigger>
            <SelectContent>
              {annualLeaveRecord?.map((record) => (
                <SelectItem key={record.year} value={`${record.year}`}>
                  {record.year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedYear && (
            <>
              <div className="flex justify-between">
                <p>Current Leave Balance:</p>
                <p>{leaveBalance} Days</p>
              </div>

              <div className="grid grid-cols-5 items-center gap-4 mt-3 mb-3">
                <Label htmlFor="leave_used" className="text-left">
                  Leave Used
                </Label>
                <Input
                  id="leave_used"
                  className="col-span-3"
                  type="number"
                  value={leaveUsed}
                  onChange={(e) =>
                    setLeaveUsed(e.target.value ? Number(e.target.value) : "")
                  }
                  placeholder="Leave Used"
                />
                <p>Days</p>
              </div>

              <div className="flex justify-between ">
                <p>Predicted Leave Balance:</p>
                <p>{predictedLeaveBalance} Days</p>
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button
            className="bg-opacity-0 hover:bg-orange hover:text-white-1 hover:border-orange"
            variant="outline"
            onClick={handleConfirmButton}
            disabled={selectedYear === null || leaveUsed === ""}
          >
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditAnnualLeaveRecord;
