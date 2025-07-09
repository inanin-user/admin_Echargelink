"use client";
import { useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import SalarySlip from "@/components/hr/salarySlip/salarySlip";
import { BsFolder2Open, BsPrinter } from "react-icons/bs";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { BiSave } from "react-icons/bi";
import { Employee } from "../../../../../types/employee";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { IoIosArrowDown } from "react-icons/io";

const SalarySlipPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [
    isSaveEmployeeSalarySlipModalOpen,
    setIsSaveEmployeeSalarySlipModalOpen,
  ] = useState(false);
  const [isLoadSalarySlipModalOpen, setIsLoadSalarySlipModalOpen] =
    useState(false);

  //   const componentRef = useRef<HTMLDivElement>(null);

  //   const handlePrint = useReactToPrint({
  //     content: () => componentRef.current,
  //   });
  const contentRef = useRef<HTMLDivElement>(null);

  const reactToPrintFn = useReactToPrint({
    contentRef,
  });

  const handleSaveEmployeeSalarySlip = () => {
    if (!selectedEmployee) {
      alert("Please select an employee");
      return;
    }
    setIsSaveEmployeeSalarySlipModalOpen(true);
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch("/api/hr/employees");
        if (response.ok) {
          const data = await response.json();
          setEmployees(data.employees);
        } else {
          console.error("Failed to fetch employees");
        }
      } catch (error) {
        console.error("Error fetching employees:", error);
      }
    };

    fetchEmployees();
  }, []);

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Salary Slip
        </h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              Options <IoIosArrowDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <Button variant="ghost" className="font-normal" onClick={() => setIsLoadSalarySlipModalOpen(true)}>
                <BsFolder2Open className="mr-2 h-5 w-5" aria-hidden="true" />
                Load Salary Slip
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Button variant="ghost" className="font-normal" onClick={() => reactToPrintFn()}>
                <BsPrinter className="mr-2 h-5 w-5" aria-hidden="true" />
                Print Salary Slip
              </Button>
            </DropdownMenuItem>

            <DropdownMenuItem>
              <Button variant="ghost" className="font-normal" onClick={() => handleSaveEmployeeSalarySlip()}>
                <BiSave className="mr-2 h-5 w-5" aria-hidden="true" />
                Save Salary Slip
              </Button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* <Menu as="div" className="relative inline-block text-left">
          <MenuButton className="select-none flex gap-2 font-medium items-center border border-[#757575] border-opacity-60 px-5 py-1 rounded-xl hover:bg-orange hover:text-white hover:border-orange">
            Options
            <ChevronDownIcon
              className="w-5 h-5 ml-2 -mr-1"
              aria-hidden="true"
            />
          </MenuButton>
          <MenuItems className="select-none absolute right-0 w-56 mt-2 origin-top-right bg-white-1 divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black-1 ring-opacity-5 focus:outline-none">
            <div className="px-1 py-1">
              <MenuItem>
                {({ focus }) => (
                  <button
                    className={`${
                      focus ? "bg-orange text-white-1" : "text-gray-900"
                    } group flex rounded-md items-center w-full px-2 py-2 text-sm gap-1`}
                    onClick={() => setIsLoadSalarySlipModalOpen(true)}
                  >
                    <BsFolder2Open
                      className="mr-2 h-5 w-5"
                      aria-hidden="true"
                    />
                    Load Salary Slip
                  </button>
                )}
              </MenuItem>
              <MenuItem>
                {({ focus }) => (
                  <button
                    className={`${
                      focus ? "bg-orange text-white-1" : "text-gray-900"
                    } group flex rounded-md items-center w-full px-2 py-2 text-sm gap-1`}
                    onClick={() => reactToPrintFn()}
                  >
                    <BsPrinter className="mr-2 h-5 w-5" aria-hidden="true" />
                    Print Salary Slip
                  </button>
                )}
              </MenuItem>
              <MenuItem>
                {({ focus }) => (
                  <button
                    className={`${
                      focus ? "bg-orange text-white-1" : "text-gray-900"
                    } group flex rounded-md items-center w-full px-2 py-2 text-sm gap-1`}
                    onClick={() => handleSaveEmployeeSalarySlip()}
                  >
                    <BiSave className="mr-2 h-5 w-5" aria-hidden="true" />
                    Save Salary Slip
                  </button>
                )}
              </MenuItem>
            </div>
          </MenuItems>
        </Menu> */}
      </div>
      <SalarySlip
        ref={contentRef}
        employees={employees}
        setEmployees={setEmployees}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedEmployee={selectedEmployee}
        setSelectedEmployee={setSelectedEmployee}
        setIsSaveEmployeeSalarySlipModalOpen={
          setIsSaveEmployeeSalarySlipModalOpen
        }
        isSaveEmployeeSalarySlipModalOpen={isSaveEmployeeSalarySlipModalOpen}
        isLoadSalarySlipModalOpen={isLoadSalarySlipModalOpen}
        setIsLoadSalarySlipModalOpen={setIsLoadSalarySlipModalOpen}
      />
    </div>
  );
};

export default SalarySlipPage;
