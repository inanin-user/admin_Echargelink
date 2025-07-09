"use client";
import { Employee as EmployeeType } from "../../../../types/employee";
import { AnnualLeaveRecords as AnnualLeaveRecordsType } from "../../../../types/AnnualLeaveRecords";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FileUpload from "./FileUpload";
import { format } from "date-fns";
import EmployeePhoto from "./EmployeePhoto";
import EditAnnualLeaveRecord from "./EditAnnualLeaveRecord";
import { Button } from "@/components/ui/button";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";

interface EmployeeProps {
  id: string;
}

const OneColumn = ({ title, value }: { title: string; value: string }) => {
  return (
    <tr>
      <td className="w-48 py-2">
        <h2>{title}</h2>
      </td>
      <td>
        <h2>{value}</h2>
      </td>
    </tr>
  );
};

const handleDeleteButton = async (
  id: string,
  router: ReturnType<typeof useRouter>,
  link: string,
  firstName: string,
  lastName: string
) => {
  if (
    confirm(
      `Are you sure you want to delete this employee (${firstName} ${lastName})?`
    )
  ) {
    try {
      await fetch(`/api/hr/employee/${id}`, {
        method: "DELETE",
      });
      router.push(`/hr/${link}`);
    } catch (error) {
      console.log(error);
    }
  }
};

const EmployeeComponent = ({
  employee,
  id,
  annualLeaveRecord,
  getAnnualLeaveRecord,
}: {
  employee: EmployeeType;
  id: string;
  annualLeaveRecord: AnnualLeaveRecordsType[] | null;
  getAnnualLeaveRecord: () => Promise<void>;
}) => {
  const router = useRouter();
  const link =
    employee.employeeStatus === "Former" ? "/former-employees" : "/employees";
  const directory =
    employee.employeeStatus === "Former" ? "Former Employees" : "Employees";

  const currentYear = new Date().getFullYear();

  const currentYearAnnualLeaveRecord = annualLeaveRecord?.find(
    (record) => record.year === currentYear
  );

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={`/hr/${link}`}
        rootTitle={`${directory}`}
        pageTitle={`${employee.firstName} ${employee.lastName}`}
      />
      <div className="flex justify-between">
        <h1 className="text-3xl">Employee Details</h1>
        <div className="flex gap-5">
          <Button
            onClick={() =>
              handleDeleteButton(
                id,
                router,
                link,
                employee.firstName,
                employee.lastName
              )
            }
            className="font-medium items-center border  border-opacity-60 px-5 py-1 rounded-xl"
          >
            Delete
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/hr/employees/${employee._id}/edit`)}
          >
            Edit
          </Button>
        </div>
      </div>
      <EmployeePhoto employeeId={id} />
      <h2 className="text-xl mt-10">Personal Information</h2>
      <table className="my-5">
        <tbody>
          <OneColumn
            title={"Full Name"}
            value={`${employee.firstName} ${employee.lastName}`}
          />
          <OneColumn title={"HKID / Passport"} value={employee.hkid} />
          <OneColumn title={"Staff Type"} value={employee.staffType} />
          <OneColumn title={"Role"} value={employee.role} />
          <OneColumn
            title={"Employee Status"}
            value={employee.employeeStatus}
          />
          <OneColumn
            title={"Start Date"}
            value={
              employee.startDate ? format(employee.startDate, "dd/MM/yyyy") : ""
            }
          />
          {employee.endDate && (
            <OneColumn
              title={"End Date"}
              value={
                employee.endDate ? format(employee.endDate, "dd/MM/yyyy") : ""
              }
            />
          )}
        </tbody>
      </table>

      <h2 className="text-xl mt-10">Contact</h2>
      <table className="my-5">
        <tbody>
          <OneColumn title={"Phone Number"} value={employee.phoneNumber} />
          <OneColumn title={"Email Address"} value={employee.email} />
          <OneColumn title={"Home Address"} value={employee.address} />
          {employee.mailingAddress && (
            <OneColumn title={"Mail Address"} value={employee.mailingAddress} />
          )}
        </tbody>
      </table>

      <h2 className="text-xl mt-10">Wages</h2>
      <table className="my-5">
        {employee.staffType === "Full time" && (
          <tbody>
            <OneColumn title={"Salary"} value={`$${employee.salary}`} />
            <OneColumn title={"Allowance"} value={`$${employee.allowance}`} />
            <OneColumn
              title={"Compensation Leave"}
              value={`${employee.compensation} Days`}
            />
            <OneColumn
              title={"Sick Leave"}
              value={`${employee.sickLeave} Days`}
            />
          </tbody>
        )}
        {employee.staffType === "Part time" && (
          <tbody>
            <OneColumn title={"Hourly Rate"} value={`${employee.hourlyRate}`} />
            <OneColumn
              title={"Hour worked per week"}
              value={`${employee.hoursWorked}`}
            />
            <OneColumn title={"Bonus"} value={`${employee.bonus}`} />
          </tbody>
        )}
        {employee.staffType === "Contract" && (
          <tbody>
            <OneColumn title={"Salary"} value={`${employee.salary}`} />
            <OneColumn title={"Duration"} value={`${employee.duration}`} />
            <OneColumn title={"Bonus"} value={`${employee.bonus}`} />
          </tbody>
        )}
      </table>

      {employee.staffType === "Full time" && (
        <div className="mt-10">
          <h2 className="text-xl">Annual Leave</h2>
          <EditAnnualLeaveRecord
            getAnnualLeaveRecord={getAnnualLeaveRecord}
            annualLeaveRecord={annualLeaveRecord}
            id={id}
          />
          <OneColumn
            title={"Days of Leave"}
            value={employee.annualLeave + " Days"}
          />
          <OneColumn
            title={"Leave Used"}
            value={currentYearAnnualLeaveRecord?.leaveUsed + " Days"}
          />
          <OneColumn
            title={"Available Leave"}
            value={currentYearAnnualLeaveRecord?.leaveBalance + " Days"}
          />
        </div>
      )}

      <h2 className="text-xl mt-10">Emergency Contact</h2>
      <table className="my-5">
        <tbody>
          <OneColumn title={"Name"} value={employee.emergencyName} />
          <OneColumn title={"Phone Number"} value={employee.emergencyNumber} />
          <OneColumn
            title={"Relationship"}
            value={employee.emergencyRelationship}
          />
        </tbody>
      </table>
      {employee.emergencyName2 && (
        <table>
          <tbody>
            <OneColumn title={"Name 2"} value={employee.emergencyName2} />
            <OneColumn title={"Number 2"} value={employee.emergencyNumber2} />
            <OneColumn
              title={"Relationship 2"}
              value={employee.emergencyRelationship2}
            />
          </tbody>
        </table>
      )}
      <FileUpload employeeId={id} />
    </div>
  );
};

const EmployeeDetail = ({ id }: EmployeeProps) => {
  const [employee, setEmployee] = useState<EmployeeType | null>(null);
  const [annualLeaveRecord, setAnnualLeaveRecord] = useState<
    AnnualLeaveRecordsType[] | null
  >(null);

  useEffect(() => {
    const getEmployee = async () => {
      const response = await fetch(`/api/hr/employee/${id}`);
      const data: EmployeeType = await response.json();
      setEmployee(data);
    };
    getEmployee();
  }, [id]);

  const getAnnualLeaveRecord = async () => {
    const response = await fetch(`/api/hr/employee/annualLeaveRecords/${id}`);
    const data: AnnualLeaveRecordsType[] = await response.json();
    setAnnualLeaveRecord(data);
  };

  useEffect(() => {
    getAnnualLeaveRecord();
  }, [id]);

  return employee ? (
    <EmployeeComponent
      employee={employee}
      id={id}
      annualLeaveRecord={annualLeaveRecord}
      getAnnualLeaveRecord={getAnnualLeaveRecord}
    />
  ) : (
    <div className="flex justify-center items-center h-screen">
      <div className="loader"></div>
    </div>
  );
};

export default EmployeeDetail;
