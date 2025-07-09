import { Dialog, DialogBackdrop, DialogPanel, Input } from "@headlessui/react";
import { Dispatch, SetStateAction, useState, useEffect } from "react";
import { Employee } from "../../../../types/employee";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

const SaveEmployeeSalarySlipModal = ({
  isOpen,
  setIsOpen,
  selectedEmployee,
  selectedDate,
  startDate,
  endDate,
  payMethod,
  bankAcNumber,
  employeeId,
  hourWorked,
  fetchSelectedEmployeeSlip,
}: {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  selectedEmployee: Employee | null;
  selectedDate: Date | null;
  startDate: Date;
  endDate: Date;
  payMethod: string;
  bankAcNumber: string;
  employeeId: string | undefined;
  hourWorked: string;
  fetchSelectedEmployeeSlip: () => Promise<void>;
}) => {
  const [errors, setErrors] = useState<string[]>([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (selectedEmployee && selectedDate) {
      const defaultTitle = `${selectedEmployee.firstName} ${
        selectedEmployee.lastName
      } ${format(selectedDate, "dd-MM-yyyy")}`;
      setTitle(defaultTitle);
    }
  }, [selectedEmployee, selectedDate]);

  const handleAddEmployeeSalarySlip = async () => {
    if (!title) {
      setErrors(["Title is required"]);
      return;
    }
    try {
      const response = await fetch(`/api/hr/salary-slip/${employeeId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          date: selectedDate,
          startDate: startDate,
          endDate: endDate,
          payMethod: payMethod,
          bankAcNumber: bankAcNumber,
          employeeId: employeeId,
          hourWorked: hourWorked,
        }),
      });
      if (response.ok) {
        alert("Salary slip saved successfully");
        setIsOpen(false);
        fetchSelectedEmployeeSlip();
      } else {
        const errorData = await response.json();
        setErrors([errorData.message || "Failed to save salary slip"]);
      }
    } catch (error) {
      console.error("Error saving salary slip:", error);
      setErrors(["An unexpected error occurred"]);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={() => setIsOpen(false)}
      className="relative z-50"
    >
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/30 duration-300 ease-out data-[closed]:opacity-0"
      />
      <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
        <DialogPanel
          transition
          className="w-full max-w-[90%] sm:max-w-md md:max-w-lg space-y-4 bg-white rounded-xl p-6 sm:p-8 md:p-12 duration-300 ease-out data-[closed]:scale-95 data-[closed]:opacity-0"
        >
          <h1 className="text-lg font-semibold">Save Salary Slip</h1>
          {errors.length > 0 && (
            <div className="text-red-500 font-medium">
              {errors.map((err, index) => (
                <p key={index}>*{err}</p>
              ))}
            </div>
          )}
          <Input
            placeholder="Salary Slip Title"
            type="text"
            value={title}
            className="w-full border-black-1 rounded-md border border-opacity-30 py-1 pl-2"
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddEmployeeSalarySlip}>Save Slip</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default SaveEmployeeSalarySlipModal;
