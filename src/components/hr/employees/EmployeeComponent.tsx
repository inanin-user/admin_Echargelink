"use client";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "@/components/SkeletonTable";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { useToast } from "@/hooks/use-toast";
import { Employee } from "../../../../types/employee";
import { Button } from "@/components/ui/button";
import { BsPersonPlusFill } from "react-icons/bs";
import { useRouter } from "next/navigation";

const EmployeesComponent = ({ status }: { status: string }) => {
  const [data, setData] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  const multiColumnFilterFn: FilterFn<Employee> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.email} ${row.original.firstName} ${row.original.lastName} ${row.original.phoneNumber} ${row.original.staffType}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: "firstName",
      header: "Full Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const firstName: string = row.original.firstName;
        const lastName: string = row.original.lastName;
        return `${firstName} ${lastName}`;
      },
    },
    {
      accessorKey: "role",
      header: "Role",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const role: string = row.getValue("role");
        return role;
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const email: string = row.getValue("email");
        return email;
      },
    },
    {
      accessorKey: "phoneNumber",
      header: "Contact",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const phoneNumber: string = row.getValue("phoneNumber");
        return phoneNumber;
      },
    },
    {
      accessorKey: "staffType",
      header: "Staff Type",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const staffType: string = row.getValue("staffType");
        return staffType;
      },
    },
  ];

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/hr/${status}`);
      if (!response.ok) {
        throw new Error("Failed to fetch employees");
      }
      const result = await response.json();
      setData(result.employees);
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast({
        title: "Error fetching employees",
        description: "Failed to load employees. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          {status === "employees" ? "Employees" : "Former Employees"}
          <span className="text-gray-500"> {data.length}</span>
        </h1>
        {status === "employees" && (
          <Button
            className="gap-2"
            onClick={() => router.push("/hr/employees/add")}
          >
            <BsPersonPlusFill className="text-2xl" />
            Add Employee
          </Button>
        )}
      </div>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-8 bg-white rounded-lg mt-8">
          <DataTable columns={columns} data={data} />
        </div>
      )}
    </div>
  );
};

export default EmployeesComponent;
