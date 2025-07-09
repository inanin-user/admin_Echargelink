"use client";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ColorListBox, EmployeeAddListBox } from "./ListBox";
import { colors } from "./Constant";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BsCalendarPlus } from "react-icons/bs";

interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
}

const AddEvent = ({
  isOpen,
  setIsOpen,
  onEventAdded,
}: {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  onEventAdded: () => void;
}) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<Employee[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [startTime, setStartTime] = useState<Date | null>(new Date());
  const [endTime, setEndTime] = useState<Date | null>(new Date());
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>("None");
  console.log(employees);
  useEffect(() => {
    const getEmployees = async () => {
      const response = await fetch(`/api/hr/employees`);
      const data = await response.json();
      setEmployees(data.employees);
      setSelectedEmployees([data.employees[0]]);
    };
    getEmployees();
  }, []);

  useEffect(() => {
    if (startTime && endTime && startTime >= endTime) {
      setEndTime(new Date(startTime.getTime() + 15 * 60 * 1000)); // Set end time 15 minutes after start time
    }
  }, [startTime, endTime]);

  const handleAddEvent = async () => {
    if (!selectedEmployees.length || !selectedDate || !startTime || !endTime) {
      alert("Please fill in all fields");
      return;
    }

    const dateStr = selectedDate
      .toLocaleDateString("en-GB")
      .split("/")
      .join("-");
    const startTimeStr = startTime.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const endTimeStr = endTime.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const event = {
      employeeIds: selectedEmployees.map((e) => e._id),
      date: dateStr,
      startTime: startTimeStr,
      endTime: endTimeStr,
      description: description,
      color: selectedColor,
    };

    try {
      const response = await fetch("/api/hr/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
      });

      if (response.ok) {
        alert("Event added successfully");
        setIsOpen(false);
        setDescription("");
        setSelectedEmployees([]); // Clear selected employees
        setSelectedDate(new Date()); // Reset date
        setStartTime(new Date()); // Reset start time
        setEndTime(new Date()); // Reset end time
        setSelectedColor("None"); // Reset color
        onEventAdded();
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.message}`);
      }
    } catch (error) {
      alert("Error adding event");
    }
  };

  return (
    employees.length > 0 && (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            // onClick={() => setIsOpen(true)}
            className="flex gap-2 px-5 py-1"
            variant="outline"
          >
            <BsCalendarPlus className="text-3xl" />
            Add Event
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Add Event</DialogTitle>
          <h2>Employee</h2>
          <EmployeeAddListBox
            options={employees.map((e) => `${e.firstName} ${e.lastName}`)}
            selected={selectedEmployees.map(
              (e) => `${e.firstName} ${e.lastName}`
            )}
            setSelected={(value) => {
              if (typeof value === "function") {
                setSelectedEmployees((prevSelected) => {
                  const newSelected = value(
                    prevSelected.map((e) => `${e.firstName} ${e.lastName}`)
                  );
                  return employees.filter((e) =>
                    newSelected.includes(`${e.firstName} ${e.lastName}`)
                  );
                });
              } else {
                const selected = employees.filter((e) =>
                  value.includes(`${e.firstName} ${e.lastName}`)
                );
                setSelectedEmployees(selected);
              }
            }}
            label="Employee"
          />
          <h2>Event Date</h2>
          <DatePicker
            selected={selectedDate}
            onChange={(date: Date | null) => setSelectedDate(date)}
            dateFormat="MMMM d, yyyy" // Change the format as needed
            className="w-full rounded-lg border py-1.5 pr-8 pl-3 text-left text-sm/6"
          />
          <h2>Start Time</h2>
          <DatePicker
            selected={startTime}
            onChange={(time: Date | null) => setStartTime(time)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            timeCaption="Start Time"
            dateFormat="h:mm aa"
            className="w-full rounded-lg border py-1.5 pr-8 pl-3 text-left text-sm/6"
          />
          <h2>End Time</h2>
          <DatePicker
            selected={endTime}
            onChange={(time: Date | null) => setEndTime(time)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            timeCaption="End Time"
            dateFormat="h:mm aa"
            className="w-full rounded-lg py-1.5 pr-8 pl-3 text-left text-sm/6 border"
          />
          <h2>Description</h2>
          <Input
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg bg-black-1/5 py-1.5 pr-8 pl-3 text-left text-sm/6 text-black-1"
          />
          <h2>Color</h2>
          <ColorListBox
            options={colors.map((color) => color)}
            selected={selectedColor || "None"}
            setSelected={(value) => {
              const color = colors.find((color) => value === color);
              setSelectedColor(color || "None");
            }}
            label="Color"
          />
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddEvent}>Add Event</Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  );
};

export default AddEvent;
