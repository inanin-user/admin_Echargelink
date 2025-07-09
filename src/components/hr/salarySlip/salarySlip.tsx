"use client";
import { Textarea } from "@headlessui/react";
import Image from "next/image";
import React, { useState, forwardRef, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { format, addDays } from "date-fns";
import { SalarySlipProps } from "./interface";
// import { useSession } from "next-auth/react";
import SaveEmployeeSalarySlipModal from "./SaveEmployeeSalarySlipModal";
import LoadSalarySlipModal from "./LoadSalarySlipModal";
import { Employee } from "../../../../types/employee";
import { calculateAndformatPay } from "./function";
import {
  DateComponent,
  EmployeeComponent,
  PayrollPeriodComponent,
} from "./Components";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { BackendUser } from "../../../../types/accounts";

interface SalarySlip {
  _id: string;
  date: string;
  startDate: string;
  endDate: string;
  payMethod: string;
  bankAcNumber: string;
  hourWorked: string;
  title: string;
}

export const InputField = ({
  placeholder,
  setState,
  value,
}: {
  placeholder?: string;
  setState?: React.Dispatch<React.SetStateAction<string>>;
  value?: string;
}) => {
  return (
    <input
      onChange={(e) => setState && setState(e.target.value)}
      placeholder={placeholder}
      type="text"
      value={value}
      className="w-full rounded-xs border border-black-1 border-opacity-30 py-1 pl-2"
    />
  );
};

const SalarySlip = forwardRef<HTMLDivElement, SalarySlipProps>((props, ref) => {
  const {
    isSaveEmployeeSalarySlipModalOpen,
    setIsSaveEmployeeSalarySlipModalOpen,
    employees,
    setEmployees,
    selectedDate,
    setSelectedDate,
    selectedEmployee,
    setSelectedEmployee,
    isLoadSalarySlipModalOpen,
    setIsLoadSalarySlipModalOpen,
  } = props;

  const [companyAddress, setCompanyAddress] = useState("");

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(addDays(new Date(), 1));
  const [payMethod, setPayMethod] = useState("");
  const [bankAcNumber, setBankAcNumber] = useState("");
  const [hourWorked, setHourWorked] = useState("0");

  const [user, setUser] = useState<BackendUser | null>(null);

  // const { data: session } = useSession();
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [tempAddress, setTempAddress] = useState<string>("");

  const [selectedEmployeeSlip, setSelectedEmployeeSlip] = useState<
    SalarySlip[]
  >([]);

  const [defaultAddress, setDefaultAddress] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const resetFields = () => {
    setSelectedDate(new Date());
    setStartDate(new Date());
    setEndDate(addDays(new Date(), 1));
    setPayMethod("");
    setBankAcNumber("");
    setHourWorked("0");
    setSelectedEmployeeSlip([]);
  };

  const fetchSelectedEmployeeSlip = async () => {
    if (selectedEmployee) {
      try {
        const response = await fetch(
          `/api/hr/salary-slip/${selectedEmployee._id}`
        );
        if (response.ok) {
          const data = await response.json();
          setSelectedEmployeeSlip(data);
        } else {
          console.error("Failed to fetch employee slip");
          setSelectedEmployeeSlip([]);
        }
      } catch (error) {
        console.log(error);
        setSelectedEmployeeSlip([]);
      }
    } else {
      setSelectedEmployeeSlip([]);
    }
  };

  const fetchDefaultCompanyAddress = async () => {
    if (user) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/hr/company-address/${user.username}/default`
        );
        const data = await response.json();
        if (response.ok) {
          setDefaultAddress(data.address);
          setCompanyAddress(data.address);
          setSelectedAddressId("default");
        } else if (response.status === 404) {
          console.log("No default address found");
          setDefaultAddress("");
          setSelectedAddressId("temp");
        } else {
          console.error("Failed to fetch default address:", data.error);
        }
      } catch (error) {
        console.error("Error fetching default address:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/user");
        if (response.ok) {
          const data = await response.json();
          setUser(data);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    fetchDefaultCompanyAddress();
  }, [user]);

  useEffect(() => {
    if (selectedEmployee) {
      fetchSelectedEmployeeSlip();
    }
  }, [selectedEmployee]);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const addressId = e.target.value;
    setSelectedAddressId(addressId);
    if (addressId === "default") {
      setCompanyAddress(defaultAddress);
    } else if (addressId === "temp") {
      setCompanyAddress(tempAddress);
    }
  };

  const handleStartDateChange = (date: Date | null) => {
    if (date) {
      if (date >= endDate) {
        setEndDate(addDays(date, 1));
      }
      setStartDate(date);
    }
  };

  const handleEndDateChange = (date: Date | null) => {
    if (date) {
      if (date <= startDate) {
        setStartDate(addDays(date, -1));
      }
      setEndDate(date);
    }
  };

  const handleEmployeeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const employee = employees.find((emp) => emp._id === e.target.value);
    setSelectedEmployee(employee || null);
    resetFields();
    setTimeout(() => {
      fetchSelectedEmployeeSlip();
    }, 0);
  };

  const handleTempAddressChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
    setTempAddress(e.target.value);
    if (selectedAddressId === "temp") {
      setCompanyAddress(e.target.value);
    }
  };

  const handleLoadSlip = (slip: SalarySlip, employee: Employee) => {
    setSelectedDate(new Date(slip.date));
    setStartDate(new Date(slip.startDate));
    setEndDate(new Date(slip.endDate));
    setPayMethod(slip.payMethod);
    setBankAcNumber(slip.bankAcNumber);
    setHourWorked(slip.hourWorked);
    setSelectedEmployee(employee);
    setIsLoadSalarySlipModalOpen(false);
  };

  const handleDeleteSlip = async (
    slipId: string,
    slipTitle: string
  ): Promise<boolean> => {
    if (confirm(`Are you sure you want to delete ${slipTitle}?`)) {
      try {
        const response = await fetch(`/api/hr/salary-slip/delete`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ slipId }),
        });
        if (response.ok) {
          fetchSelectedEmployeeSlip();
          return true;
        } else {
          console.error("Failed to delete salary slip");
          return false;
        }
      } catch (error) {
        console.error("Error deleting salary slip:", error);
        return false;
      }
    }
    return false;
  };

  return (
    <div>
      <h2 className="mt-5">Company Address</h2>
      <div className="flex flex-col mt-2">
        <div>
          <input
            type="radio"
            id="default"
            name="companyAddress"
            value="default"
            checked={selectedAddressId === "default"}
            onChange={handleAddressChange}
            disabled={isLoading || !defaultAddress}
          />
          <label className="ml-2" htmlFor="default">
            Use the default address:
          </label>
          {isLoading ? (
            <Skeleton count={3} className="ml-6 mt-1" />
          ) : (
            <p className="ml-6 whitespace-pre-line">{defaultAddress}</p>
          )}
        </div>
        <div className="mt-3">
          <input
            type="radio"
            id="temp"
            name="companyAddress"
            value="temp"
            checked={selectedAddressId === "temp"}
            onChange={handleAddressChange}
          />
          <label className="ml-2" htmlFor="temp">
            Add or use a temporary address
          </label>
        </div>
      </div>
      {selectedAddressId === "temp" && (
        <Textarea
          className="mt-3 rounded-xs border border-opacity-30 p-2 w-full resize-none"
          placeholder="Company Address"
          onChange={handleTempAddressChange}
          value={tempAddress}
          rows={3}
          style={{ overflow: "hidden" }}
        />
      )}
      <table className="w-full mt-3">
        <tbody>
          <EmployeeComponent
            handleEmployeeChange={handleEmployeeChange}
            selectedEmployee={selectedEmployee}
            employees={employees}
          />
          <DateComponent
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
          />
          <PayrollPeriodComponent
            startDate={startDate}
            handleStartDateChange={handleStartDateChange}
            endDate={endDate}
            handleEndDateChange={handleEndDateChange}
          />
          <tr>
            <td>
              <h2 className="flex-shrink-0 mt-1">Pay Method</h2>
            </td>
            <td colSpan={2} className="py-2">
              <div className="flex-1">
                <InputField
                  placeholder="Pay Method"
                  setState={setPayMethod}
                  value={payMethod}
                />
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <h2 className="flex-shrink-0 mt-1">Bank AC No.</h2>
            </td>
            <td colSpan={2} className="py-2">
              <div className="flex-1">
                <InputField
                  placeholder="Bank AC No."
                  setState={setBankAcNumber}
                  value={bankAcNumber}
                />
              </div>
            </td>
          </tr>
          {selectedEmployee?.staffType === "Part time" && (
            <tr>
              <td>
                <h2>Hour Worked</h2>
              </td>
              <td colSpan={2} className="py-2">
                <InputField
                  placeholder="Hour Worked"
                  setState={setHourWorked}
                  value={hourWorked}
                />
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <h2 className="mt-10">Preview: </h2>
      <div className="flex justify-center mt-5">
        <div
          ref={ref}
          className="w-[794px] h-[1000px] bg-white mx-auto relative"
          // 1123px shadow-lg
          style={{
            fontFamily: "Arial, sans-serif",
            padding: "48px 48px",
            // boxShadow: "0 0 10px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.05)",
          }}
        >
          <div className="relative">
            {/* <Image
        className="absolute mt-2"
        src="/images/logo-black.png"
        width={60}
        height={60}
        alt="logo"
      /> */}
            <p className="text-xs mt-2 text-right whitespace-pre-line absolute right-0">
              {companyAddress || "Company Address"}
            </p>
          </div>

          <div className="pt-32">
            <h1 className="text-center text-lg underline font-bold">
              Employee Salary Slip
            </h1>
            <p className="text-right text-sm mt-5">
              Date:{" "}
              {selectedDate ? format(selectedDate, "dd-MM-yyyy") : "DD-MM-YYYY"}
            </p>

            <div className="flex gap-10 text-sm mt-5">
              <div>
                <p>Employee Name:</p>
                <p>HKID / Passport: </p>
                <p>Payroll Period: </p>
                <p>Pay Method: </p>
                <p>Bank AC No.: </p>
                <p>Position: </p>
              </div>
              <div>
                <p>
                  {selectedEmployee
                    ? `${selectedEmployee?.firstName} ${selectedEmployee?.lastName}`
                    : "Employee Name"}
                </p>
                <p>{selectedEmployee?.hkid || "HKID / Passport"}</p>
                <p>
                  From the period from &nbsp;&nbsp;{" "}
                  {format(startDate, "dd MM, yyyy")} &nbsp;&nbsp; to
                  &nbsp;&nbsp;
                  {format(endDate, "dd MM, yyyy")}
                </p>
                <p>{payMethod || "Pay Method"}</p>
                <p>{bankAcNumber || "Bank AC No."}</p>
                <p>{selectedEmployee?.role || "Position"}</p>
              </div>
            </div>

            <div className="mt-16 text-sm">
              <h2 className="underline font-bold">Earning</h2>
              <div className="flex justify-between mt-2">
                <p>Basic Salary / monthly</p>
                <p>
                  HKD &nbsp;{" "}
                  {calculateAndformatPay(selectedEmployee, hourWorked)}
                </p>
              </div>
              <p className="mt-10 text-right font-bold">
                Net Payment: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; HKD &nbsp;{" "}
                {calculateAndformatPay(selectedEmployee, hourWorked)}
              </p>
            </div>
          </div>
        </div>
      </div>
      <SaveEmployeeSalarySlipModal
        isOpen={isSaveEmployeeSalarySlipModalOpen}
        setIsOpen={setIsSaveEmployeeSalarySlipModalOpen}
        selectedEmployee={selectedEmployee}
        selectedDate={selectedDate}
        startDate={startDate}
        endDate={endDate}
        payMethod={payMethod}
        bankAcNumber={bankAcNumber}
        employeeId={selectedEmployee?._id}
        hourWorked={hourWorked}
        fetchSelectedEmployeeSlip={fetchSelectedEmployeeSlip}
      />
      <LoadSalarySlipModal
        isOpen={isLoadSalarySlipModalOpen}
        setIsOpen={setIsLoadSalarySlipModalOpen}
        employees={employees}
        onLoadSlip={handleLoadSlip}
        onDeleteSlip={handleDeleteSlip}
      />
    </div>
  );
});

export default SalarySlip;
