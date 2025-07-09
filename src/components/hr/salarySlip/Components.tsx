import { Employee } from "../../../../types/employee";
import { Dispatch, SetStateAction } from "react";
import DatePicker from "react-datepicker";

export const DateComponent = ({
  selectedDate,
  setSelectedDate,
}: {
  selectedDate: Date | null;
  setSelectedDate: Dispatch<SetStateAction<Date | null>>;
}) => (
  <tr>
    <td>
      <h2>Date</h2>
    </td>
    <td colSpan={2} className="py-2">
      <div className="flex-1">
        <DatePicker
          selected={selectedDate}
          onChange={(date: Date | null) => setSelectedDate(date)}
          dateFormat="dd-MM-yyyy"
          className="w-full rounded-xs border border-opacity-30 py-1 pl-2"
        />
      </div>
    </td>
  </tr>
);

export const EmployeeComponent = ({
  handleEmployeeChange,
  selectedEmployee,
  employees,
}: {
  handleEmployeeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  selectedEmployee: Employee | null;
  employees: Employee[];
}) => (
  <tr>
    <td>Employee</td>
    <td colSpan={2} className="py-2">
      <div className="flex-1">
        <select
          className="w-full rounded-sm border border-opacity-30 py-1 px-2"
          onChange={handleEmployeeChange}
          value={selectedEmployee?._id || ""}
        >
          <option value="">Select an employee</option>
          {employees.map((employee) => (
            <option key={employee._id} value={employee._id}>
              {employee.firstName} {employee.lastName}
            </option>
          ))}
        </select>
      </div>
    </td>
  </tr>
);

export const PayrollPeriodComponent = ({
  startDate,
  handleStartDateChange,
  endDate,
  handleEndDateChange,
}: {
  startDate: Date | null;
  handleStartDateChange: (date: Date | null) => void;
  endDate: Date | null;
  handleEndDateChange: (date: Date | null) => void;
}) => (
  <tr>
    <td>
      <h2>Payroll Period</h2>
    </td>
    <td colSpan={2} className="py-2">
      <div className="flex gap-3">
        <DatePicker
          selected={startDate}
          onChange={handleStartDateChange}
          dateFormat="dd-MM-yyyy"
          className="w-full rounded-xs border border-opacity-30 py-1 pl-2"
        />
        <p className="mt-1">to</p>
        <DatePicker
          selected={endDate}
          onChange={handleEndDateChange}
          dateFormat="dd-MM-yyyy"
          className="w-full rounded-xs border border-opacity-30 py-1 pl-2"
        />
      </div>
    </td>
  </tr>
);
