"use client";
import { useEffect, useRef, useState } from "react";
import {
  EmployeeStatusColumn,
  EndDate,
  HaveEndDate,
  OneInputColumn,
  StaffTypeColumn,
  StartDate,
  TwoInputColumn,
} from "../addEmployees/Components";
import { isValid } from "date-fns";
import { isValidEmail } from "../functions";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

const EditEmployeeComponent = ({ id }: { id: string }) => {
  const router = useRouter();
  const { toast } = useToast();
  const [employee, setEmployee] = useState({
    _id: "",
    firstName: "",
    lastName: "",
    role: "",
    email: "",
    staffType: "",
    employeeStatus: "",
    phoneNumber: "",
    address: "",
    salary: "",
    allowance: "",
    annualLeave: "",
    compensation: "",
    hourlyRate: "",
    hoursWorked: "",
    bonus: "",
    duration: "",
    emergencyName: "",
    emergencyNumber: "",
    emergencyRelationship: "",
    mailingAddress: "",
    emergencyName2: "",
    emergencyNumber2: "",
    emergencyRelationship2: "",
    sickLeave: "",
    hkid: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    const getEmployeeDetail = async () => {
      const response = await fetch(`/api/hr/employee/${id}`);
      const data = await response.json();
      setEmployee(data);

      // Handle startDate
      if (data.startDate) {
        const parsedDate = new Date(data.startDate);
        setStartDate(isValid(parsedDate) ? parsedDate : null);
      } else {
        setStartDate(null);
      }

      // Handle endDate
      if (data.endDate) {
        const parsedEndDate = new Date(data.endDate);
        setEndDate(isValid(parsedEndDate) ? parsedEndDate : null);
        setHaveEndDate(true);
      } else {
        setEndDate(null);
        setHaveEndDate(false);
      }
    };

    if (id) getEmployeeDetail();
  }, [id]);

  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const phoneNumberRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);
  const salaryRef = useRef<HTMLInputElement>(null);
  const allowanceRef = useRef<HTMLInputElement>(null);
  const compensationRef = useRef<HTMLInputElement>(null);
  const annualLeaveRef = useRef<HTMLInputElement>(null);
  const hourlyRateRef = useRef<HTMLInputElement>(null);
  const hoursWorkedRef = useRef<HTMLInputElement>(null);
  const bonusRef = useRef<HTMLInputElement>(null);
  const durationRef = useRef<HTMLInputElement>(null);
  const emergencyNumberRef = useRef<HTMLInputElement>(null);
  const emergencyNameRef = useRef<HTMLInputElement>(null);
  const emergencyRelationshipRef = useRef<HTMLInputElement>(null);
  const emergencyNumber2Ref = useRef<HTMLInputElement>(null);
  const emergencyName2Ref = useRef<HTMLInputElement>(null);
  const emergencyRelationship2Ref = useRef<HTMLInputElement>(null);
  const mailingAddressRef = useRef<HTMLInputElement>(null);
  const sickLeaveRef = useRef<HTMLInputElement>(null);
  const hkidRef = useRef<HTMLInputElement>(null);

  const [selectedStaffType, setSelectedStaffType] = useState("");
  const [selectedEmployeeStatus, setSelectedEmployeeStatus] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [haveEndDate, setHaveEndDate] = useState(false);

  const route =
    selectedEmployeeStatus === "Former" ? "former-employees" : "employees";

  useEffect(() => {
    if (firstNameRef.current) firstNameRef.current.value = employee.firstName;
    if (lastNameRef.current) lastNameRef.current.value = employee.lastName;
    if (phoneNumberRef.current)
      phoneNumberRef.current.value = employee.phoneNumber;
    if (emailRef.current) emailRef.current.value = employee.email;
    if (addressRef.current) addressRef.current.value = employee.address;
    if (roleRef.current) roleRef.current.value = employee.role;
    if (emergencyNumberRef.current)
      emergencyNumberRef.current.value = employee.emergencyNumber;
    if (emergencyNameRef.current)
      emergencyNameRef.current.value = employee.emergencyName;
    if (emergencyRelationshipRef.current)
      emergencyRelationshipRef.current.value = employee.emergencyRelationship;
    if (emergencyNumber2Ref.current)
      emergencyNumber2Ref.current.value = employee.emergencyNumber2;
    if (emergencyName2Ref.current)
      emergencyName2Ref.current.value = employee.emergencyName2;
    if (emergencyRelationship2Ref.current)
      emergencyRelationship2Ref.current.value = employee.emergencyRelationship2;
    if (mailingAddressRef.current)
      mailingAddressRef.current.value = employee.mailingAddress;
    if (sickLeaveRef.current) sickLeaveRef.current.value = employee.sickLeave;
    if (hkidRef.current) hkidRef.current.value = employee.hkid;

    setSelectedEmployeeStatus(employee.employeeStatus);
    setSelectedStaffType(employee.staffType);
  }, [employee]);

  // New useEffect to handle staff type changes
  useEffect(() => {
    if (selectedStaffType === "Full time") {
      if (salaryRef.current) salaryRef.current.value = employee.salary;
      if (allowanceRef.current) allowanceRef.current.value = employee.allowance;
      if (compensationRef.current)
        compensationRef.current.value = employee.compensation;
      if (annualLeaveRef.current)
        annualLeaveRef.current.value = employee.annualLeave;
    } else if (selectedStaffType === "Part time") {
      if (hourlyRateRef.current)
        hourlyRateRef.current.value = employee.hourlyRate;
      if (hoursWorkedRef.current)
        hoursWorkedRef.current.value = employee.hoursWorked;
      if (bonusRef.current) bonusRef.current.value = employee.bonus;
    } else if (selectedStaffType === "Contract") {
      if (durationRef.current) durationRef.current.value = employee.duration;
      if (salaryRef.current) salaryRef.current.value = employee.salary;
      if (bonusRef.current) bonusRef.current.value = employee.bonus;
    }
  }, [selectedStaffType, employee]);

  const handleStaffTypeChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setSelectedStaffType(event.target.value);
  };

  const handleEmployeeStatusChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setSelectedEmployeeStatus(event.target.value);
  };

  const handleEditButton = async () => {
    const newErrors: string[] = [];

    // Basic information
    if (!firstNameRef.current?.value) {
      newErrors.push("First Name is required");
    }
    if (!lastNameRef.current?.value) {
      newErrors.push("Last Name is required");
    }
    if (!hkidRef.current?.value) {
      newErrors.push("HKID / Passport is required");
    }
    if (!phoneNumberRef.current?.value) {
      newErrors.push("Phone Number is required");
    }
    if (!emailRef.current?.value) {
      newErrors.push("Email Address is required");
    } else if (!isValidEmail(emailRef.current.value)) {
      newErrors.push("Please enter a valid email address");
    }
    if (!addressRef.current?.value) {
      newErrors.push("Home Address is required");
    }
    if (selectedStaffType === "") {
      newErrors.push("Staff Type is required");
    }
    if (!roleRef.current?.value) {
      newErrors.push("Role is required");
    }

    if (selectedEmployeeStatus === "") {
      newErrors.push("Employee Status is required");
    }
    if (!startDate) {
      newErrors.push("Start Date is required");
    }
    if (haveEndDate && !endDate) {
      newErrors.push("End Date is required");
    }

    // Staff Type
    if (selectedStaffType === "Full time") {
      if (!salaryRef.current?.value) {
        newErrors.push("Salary is required");
      }
      if (!allowanceRef.current?.value) {
        newErrors.push("Allowance is required");
      }
      if (!compensationRef.current?.value) {
        newErrors.push("compensation is required");
      }
      if (!annualLeaveRef.current?.value) {
        newErrors.push("Annual Leave is required");
      }
    }

    if (selectedStaffType === "Part time") {
      if (!hourlyRateRef.current?.value) {
        newErrors.push("Hourly Rate is required");
      }
      if (!hoursWorkedRef.current?.value) {
        newErrors.push("Hours Worked is required");
      }
      if (!bonusRef.current?.value) {
        newErrors.push("Bonus is required");
      }
    }

    if (selectedStaffType === "Contract") {
      if (!durationRef.current?.value) {
        newErrors.push("Duration is required");
      }
      if (!salaryRef.current?.value) {
        newErrors.push("Salary is required");
      }
      if (!bonusRef.current?.value) {
        newErrors.push("Bonus is required");
      }
    }

    // Sick Leave
    if (!sickLeaveRef.current?.value) {
      newErrors.push("Sick Leave is required");
    }

    // Emergency Contact
    if (!emergencyNameRef.current?.value) {
      newErrors.push("Emergency Name is required");
    }
    if (!emergencyNumberRef.current?.value) {
      newErrors.push("Emergency Number is required");
    }
    if (!emergencyRelationshipRef.current?.value) {
      newErrors.push("Emergency Relationship is required");
    }

    if (newErrors.length > 0) {
      toast({
        description: (
          <div className="flex flex-col gap-1">
            {newErrors.map((error, index) => (
              <p key={index}>{error}</p>
            ))}
          </div>
        ),
        variant: "destructive",
      });
      return;
    }

    const employeeData = {
      firstName: firstNameRef.current?.value ?? "",
      lastName: lastNameRef.current?.value ?? "",
      phoneNumber: phoneNumberRef.current?.value ?? "",
      email: emailRef.current?.value ?? "",
      address: addressRef.current?.value ?? "",
      role: roleRef.current?.value ?? "",
      salary: salaryRef.current?.value ?? "",
      allowance: allowanceRef.current?.value ?? "",
      compensation: compensationRef.current?.value ?? "",
      annualLeave: annualLeaveRef.current?.value ?? "",
      hourlyRate: hourlyRateRef.current?.value ?? "",
      hoursWorked: hoursWorkedRef.current?.value ?? "",
      bonus: bonusRef.current?.value ?? "",
      duration: durationRef.current?.value ?? "",
      employeeStatus: selectedEmployeeStatus,
      staffType: selectedStaffType,
      emergencyName: emergencyNameRef.current?.value ?? "",
      emergencyNumber: emergencyNumberRef.current?.value ?? "",
      emergencyRelationship: emergencyRelationshipRef.current?.value ?? "",
      emergencyName2: emergencyName2Ref.current?.value ?? "",
      emergencyNumber2: emergencyNumber2Ref.current?.value ?? "",
      emergencyRelationship2: emergencyRelationship2Ref.current?.value ?? "",
      mailingAddress: mailingAddressRef.current?.value ?? "",
      sickLeave: sickLeaveRef.current?.value ?? "",
      hkid: hkidRef.current?.value ?? "",
      startDate: startDate || "",
      endDate: endDate || "",
    };
    console.log(employeeData);

    try {
      const response = await fetch(`/api/hr/employee/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(employeeData),
      });

      if (response.ok) {
        console.log("Employee edited successfully");
        toast({
          description: "Employee edited successfully",
        });
        router.push(`/hr/employees`);
      } else {
        const errorText = await response.text();
        console.error("Failed to edit employee:", errorText);
        toast({
          description: errorText,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("An error occurred while editing employee", error);
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/hr/employees"}
        rootTitle="Employees"
        pageTitle="Edit Employee"
      />
      <div className="flex justify-between gap-2">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
          Edit Employee ({employee.firstName} {employee.lastName})
        </h1>
        <div className="flex gap-2">
          <Button
            variant={"outline"}
            onClick={() => router.push("/hr/employees")}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              handleEditButton();
            }}
          >
            Edit Employee
          </Button>
        </div>
      </div>

      <table className="w-full mt-5">
        <tbody>
          <TwoInputColumn
            title="Full Name*"
            firstPlaceHolder="First Name"
            secondPlaceHolder="Last Name"
            firstInputRef={firstNameRef}
            secondInputRef={lastNameRef}
            inputType1="text"
            inputType2="text"
          />
          <OneInputColumn
            title="HKID / Passport*"
            placeHolder="HKID / Passport"
            inputRef={hkidRef}
            inputType="text"
          />
          <OneInputColumn
            title="Contact*"
            placeHolder="Phone Number"
            inputRef={phoneNumberRef}
            inputType="phone"
          />
          <OneInputColumn
            placeHolder="Email Address"
            inputRef={emailRef}
            inputType="text"
          />
          <OneInputColumn
            placeHolder="Home Address"
            inputRef={addressRef}
            inputType="text"
          />
          <EmployeeStatusColumn
            selectedEmployeeStatus={selectedEmployeeStatus}
            handleEmployeeStatusChange={handleEmployeeStatusChange}
          />
          <StartDate startDate={startDate} setStartDate={setStartDate} />
          {selectedEmployeeStatus !== "Former" && (
            <HaveEndDate
              haveEndDate={haveEndDate}
              setHaveEndDate={setHaveEndDate}
            />
          )}
          {haveEndDate && <EndDate endDate={endDate} setEndDate={setEndDate} />}
          <StaffTypeColumn
            selectedStaffType={selectedStaffType}
            handleStaffTypeChange={handleStaffTypeChange}
            roleInputRef={roleRef}
            inputType="text"
          />
          {selectedStaffType === "Full time" && (
            <>
              <TwoInputColumn
                firstPlaceHolder="Salary"
                secondPlaceHolder="Allowance"
                firstInputRef={salaryRef}
                secondInputRef={allowanceRef}
                inputType1="number"
                inputType2="number"
              />
              <TwoInputColumn
                firstPlaceHolder="Compensation"
                secondPlaceHolder="Annual Leave"
                firstInputRef={compensationRef}
                secondInputRef={annualLeaveRef}
                inputType1="number"
                inputType2="number"
              />
            </>
          )}
          {selectedStaffType === "Part time" && (
            <>
              <TwoInputColumn
                firstPlaceHolder="Hourly Rate"
                secondPlaceHolder="Hour worked per week"
                firstInputRef={hourlyRateRef}
                secondInputRef={hoursWorkedRef}
                inputType1="number"
                inputType2="number"
              />
              <OneInputColumn
                placeHolder="Bonus"
                inputRef={bonusRef}
                inputType="number"
              />
            </>
          )}
          {selectedStaffType === "Contract" && (
            <>
              <TwoInputColumn
                firstPlaceHolder="Salary"
                secondPlaceHolder="Duration"
                firstInputRef={salaryRef}
                secondInputRef={durationRef}
                inputType1="number"
                inputType2="number"
              />
              <OneInputColumn
                placeHolder="Bonus"
                inputRef={bonusRef}
                inputType="number"
              />
            </>
          )}
          <OneInputColumn
            title="Sick Leave*"
            placeHolder="Sick Leave"
            inputRef={sickLeaveRef}
            inputType="number"
          />
          <TwoInputColumn
            title="Emergency Contact*"
            firstPlaceHolder="Contact Number"
            secondPlaceHolder="Contact Name"
            firstInputRef={emergencyNumberRef}
            secondInputRef={emergencyNameRef}
            inputType1="number"
            inputType2="text"
          />
          <OneInputColumn
            placeHolder="Contact Relationship"
            inputRef={emergencyRelationshipRef}
            inputType="text"
          />
          <TwoInputColumn
            title="Emergency Contact 2"
            firstPlaceHolder="Contact Number"
            secondPlaceHolder="Contact Name"
            firstInputRef={emergencyNumber2Ref}
            secondInputRef={emergencyName2Ref}
            inputType1="number"
            inputType2="text"
          />
          <OneInputColumn
            placeHolder="Contact Relationship"
            inputRef={emergencyRelationship2Ref}
            inputType="text"
          />
          <OneInputColumn
            title={"Mailing Address"}
            placeHolder="Mailing Address"
            inputRef={mailingAddressRef}
            inputType="text"
          />
        </tbody>
      </table>
    </div>
  );
};

export default EditEmployeeComponent;
