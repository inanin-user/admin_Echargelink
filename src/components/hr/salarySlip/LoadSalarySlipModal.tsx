import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { BsCheck, BsChevronDown, BsTrash } from "react-icons/bs";
import clsx from "clsx";
import { Employee } from "../../../../types/employee";
import { Button } from "@/components/ui/button";

interface SalarySlip {
  _id: string;
  title: string;
  date: string;
  startDate: string;
  endDate: string;
  payMethod: string;
  bankAcNumber: string;
  hourWorked: string;
}

const LoadSalarySlipModal = ({
  isOpen,
  setIsOpen,
  employees,
  onLoadSlip,
  onDeleteSlip,
}: {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  employees: Employee[];
  onLoadSlip: (slip: SalarySlip, employee: Employee) => void;
  onDeleteSlip: (slipId: string, slipTitle: string) => Promise<boolean>;
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [salarySlips, setSalarySlips] = useState<SalarySlip[]>([]);

  useEffect(() => {
    if (selectedEmployee && selectedEmployee._id) {
      fetchSalarySlips(selectedEmployee._id);
    }
  }, [selectedEmployee]);

  const fetchSalarySlips = async (employeeId: string) => {
    try {
      const response = await fetch(`/api/hr/salary-slip/${employeeId}`);
      if (response.ok) {
        const data = await response.json();
        setSalarySlips(data);
      } else {
        console.error("Failed to fetch salary slips");
      }
    } catch (error) {
      console.error("Error fetching salary slips:", error);
    }
  };

  const handleSlipClick = (slip: SalarySlip, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedEmployee) {
      onLoadSlip(slip, selectedEmployee);
    }
  };

  const handleDeleteClick = async (
    slipId: string,
    e: React.MouseEvent,
    slipTitle: string
  ) => {
    e.stopPropagation();
    const success = await onDeleteSlip(slipId, slipTitle);
    if (success) {
      // Remove the deleted slip from the local state
      setSalarySlips((prevSlips) =>
        prevSlips.filter((slip) => slip._id !== slipId)
      );
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={() => setIsOpen(false)}
      className="relative z-50"
    >
      <DialogBackdrop className="fixed inset-0 bg-black/30" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel
          transition
          className="w-full max-w-md space-y-4 bg-white rounded-xl p-6 sm:p-8 md:p-12 duration-300 ease-out data-[closed]:scale-95 data-[closed]:opacity-0"
        >
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
            Load Salary Slip
          </h3>
          <Listbox value={selectedEmployee} onChange={setSelectedEmployee}>
            <div className="relative mt-1">
              <ListboxButton
                className={clsx(
                  "relative block w-full rounded-lg bg-black/5 py-1.5 pr-8 pl-3 text-left text-sm text-black",
                  "focus:outline-none data-[focus]:outline-2 data-[focus]:-outline-offset-2 data-[focus]:outline-white/25"
                )}
              >
                <span className="block truncate">
                  {selectedEmployee
                    ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}`
                    : "Select Employee"}
                </span>
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                  <BsChevronDown
                    className="h-5 w-5 text-gray-400"
                    aria-hidden="true"
                  />
                </span>
              </ListboxButton>
              <ListboxOptions
                anchor="bottom"
                transition
                className={clsx(
                  "shadow-lg w-[var(--button-width)] rounded-xl bg-white p-1 [--anchor-gap:var(--spacing-1)] focus:outline-none",
                  "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                )}
              >
                {employees.map((employee) => (
                  <ListboxOption
                    key={employee._id}
                    className="group flex items-center gap-2 rounded-lg py-1.5 px-3 select-none data-[focus]:bg-gray-100 bg-white cursor-pointer text-sm"
                    value={employee}
                  >
                    {({ selected }) => (
                      <>
                        <BsCheck
                          className={clsx(
                            "size-4 fill-black-1",
                            selected ? "visible" : "invisible"
                          )}
                        />
                        <span>
                          {employee.firstName} {employee.lastName}
                        </span>
                      </>
                    )}
                  </ListboxOption>
                ))}
              </ListboxOptions>
            </div>
          </Listbox>

          <div className="mt-4 min-h-[200px]">
            <h4 className="text-md font-medium mb-2">Salary Slips</h4>
            {selectedEmployee ? (
              salarySlips.length > 0 ? (
                <ul className="space-y-2">
                  {salarySlips.map((slip) => (
                    <li
                      key={slip._id}
                      className="flex items-center justify-between bg-gray-100 py-2 px-4 rounded cursor-pointer hover:bg-gray-200"
                      onClick={(e) => handleSlipClick(slip, e)}
                    >
                      <span className="text-sm flex-grow">
                        {slip.title} -{" "}
                        {new Date(slip.date).toLocaleDateString()}
                      </span>
                      <button
                        onClick={(e) =>
                          handleDeleteClick(slip._id, e, slip.title)
                        }
                        className="text-red-600 hover:text-red-800 text-md ml-2"
                      >
                        <BsTrash />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-sm">
                  No salary slips found for this employee.
                </p>
              )
            ) : (
              <p className="text-gray-500 text-sm">
                Please select an employee to view their salary slips.
              </p>
            )}
          </div>

          <div className="mt-4 flex justify-end">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Close
            </Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default LoadSalarySlipModal;
