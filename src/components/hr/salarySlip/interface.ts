import { Employee } from "../../../../types/employee";
import { Dispatch, SetStateAction } from "react";

export interface SalarySlipProps {
  employees: Employee[];
  setEmployees: Dispatch<SetStateAction<Employee[]>>;
  selectedDate: Date | null;
  setSelectedDate: Dispatch<SetStateAction<Date | null>>;
  selectedEmployee: Employee | null
  setSelectedEmployee: Dispatch<SetStateAction<Employee | null>>
  setIsSaveEmployeeSalarySlipModalOpen: Dispatch<SetStateAction<boolean>>
  isSaveEmployeeSalarySlipModalOpen: boolean;
  isLoadSalarySlipModalOpen: boolean;
  setIsLoadSalarySlipModalOpen: Dispatch<SetStateAction<boolean>>;
}

export interface CompanyAddress {
  _id: string;
  companyAddress: string;
}

