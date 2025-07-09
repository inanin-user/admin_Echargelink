import { Employee } from "../../../../types/employee";

export const calculateAndformatPay = (
  selectedEmployee: Employee | null,
  hourWorked: string
) => {
  let pay = 0;
  if (selectedEmployee?.staffType === "Part time") {
    pay = parseFloat(hourWorked) * (selectedEmployee.hourlyRate || 0);
  } else if (
    selectedEmployee?.staffType === "Full time" ||
    selectedEmployee?.staffType === "Contract"
  ) {
    pay = selectedEmployee?.salary || 0;
  }

  const salaryStr = pay.toString();
  const length = salaryStr.length;
  const spaces = 7 - length;
  return " ".repeat(spaces) + salaryStr;
};
