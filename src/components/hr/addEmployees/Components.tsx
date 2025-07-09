import { Dispatch, SetStateAction } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import InputField from "./InputField";

type InputType = 'text' | 'number' | 'email' | 'phone';

export const OneInputColumn = ({
  title,
  placeHolder,
  inputRef,
  inputType
}: {
  title?: string;
  placeHolder?: string;
  inputRef: React.RefObject<HTMLInputElement>;
  inputType: InputType
}) => {
  return (
    <tr>
      <td>
        <h2>{title}</h2>
      </td>
      <td colSpan={2} className="py-2">
        <InputField placeholder={placeHolder} inputRef={inputRef} inputType={inputType}/>
      </td>
    </tr>
  );
};

export const TwoInputColumn = ({
  title,
  firstPlaceHolder,
  secondPlaceHolder,
  firstInputRef,
  secondInputRef,
  inputType1,
  inputType2
}: {
  title?: string;
  firstPlaceHolder?: string;
  secondPlaceHolder?: string;
  firstInputRef: React.RefObject<HTMLInputElement>;
  secondInputRef: React.RefObject<HTMLInputElement>;
  inputType1: InputType
  inputType2: InputType
}) => {
  return (
    <tr>
      <td>
        <h2>{title}</h2>
      </td>
      <td className="py-2">
        <InputField placeholder={firstPlaceHolder} inputRef={firstInputRef} inputType={inputType1}/>
      </td>
      <td className="pl-4">
        <InputField placeholder={secondPlaceHolder} inputRef={secondInputRef} inputType={inputType2}/>
      </td>
    </tr>
  );
};

export const StaffTypeColumn = ({
  selectedStaffType,
  handleStaffTypeChange,
  roleInputRef,
  inputType
}: {
  selectedStaffType: string;
  handleStaffTypeChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  roleInputRef: React.RefObject<HTMLInputElement>;
  inputType: InputType
}) => {
  return (
    <tr>
      <td>Staff Type*</td>
      <td className="py-2">
        <select
          value={selectedStaffType}
          onChange={handleStaffTypeChange}
          className="border border-black-1 border-opacity-30 rounded-md p-1 w-full"
        >
          <option value="" disabled selected>
            Select Staff Type
          </option>
          <option>Full time</option>
          <option>Part time</option>
          <option>Contract</option>
        </select>
      </td>
      <td className="pl-4">
        <InputField placeholder="Role" inputRef={roleInputRef} inputType={inputType}/>
      </td>
    </tr>
  );
};

export const EmployeeStatusColumn = ({
  selectedEmployeeStatus,
  handleEmployeeStatusChange,
}: {
  selectedEmployeeStatus: string;
  handleEmployeeStatusChange: (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => void;
}) => {
  return (
    <tr>
      <td>Employee Status*</td>
      <td className="py-2">
        <select
          value={selectedEmployeeStatus}
          onChange={handleEmployeeStatusChange}
          className="border border-black-1 border-opacity-30 rounded-md p-1 w-full"
        >
          <option value="" disabled selected>
            Select Employee Status
          </option>
          <option>Current</option>
          <option>Former</option>
          <option>On-Leave</option>
        </select>
      </td>
    </tr>
  );
};

export const StartDate = ({
  startDate,
  setStartDate,
}: {
  startDate: Date | null;
  setStartDate: Dispatch<SetStateAction<Date | null>>;
}) => {
  return (
    <tr>
      <td>Start Date*</td>
      <td className="py-2">
        <DatePicker
          selected={startDate}
          onChange={(date: Date | null) => setStartDate(date)}
          dateFormat="dd/MM/yyyy"
          placeholderText="Select start date"
          className="rounded-md border border-black-1 border-opacity-30 py-1 pl-2"
        />
      </td>
    </tr>
  );
};

export const EndDate = ({
  endDate,
  setEndDate,
}: {
  endDate: Date | null;
  setEndDate: Dispatch<SetStateAction<Date | null>>;
}) => {
  return (
    <tr>
      <td>End Date*</td>
      <td className="py-2">
        <DatePicker
          selected={endDate}
          onChange={(date: Date | null) => setEndDate(date)}
          dateFormat="dd/MM/yyyy"
          placeholderText="Select start date"
          className="rounded-md border border-black-1 border-opacity-30 py-1 pl-2"
        />
      </td>
    </tr>
  );
};

export const HaveEndDate = ({
  haveEndDate,
  setHaveEndDate,
}: {
  haveEndDate: boolean;
  setHaveEndDate: Dispatch<SetStateAction<boolean>>;
}) => {
  return (
    <tr>
      <td>Have End Date?</td>
      <td className="py-2">
        <input
          type="checkbox"
          checked={haveEndDate}
          onChange={(e) => setHaveEndDate(e.target.checked)}
          className="mr-2"
        />
        <label>Yes</label>
      </td>
    </tr>
  );
};
