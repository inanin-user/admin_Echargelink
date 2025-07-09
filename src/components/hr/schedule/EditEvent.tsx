"use client";
import {
  // Dialog,
  // DialogBackdrop,
  // DialogPanel,
  // DialogTitle,
  Input,
} from "@headlessui/react";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ColorListBox, EmployeeEditListBox } from "./ListBox";
import { colors } from "./Constant";
import { ColorKeys } from "./Color";
import { BsFillTrashFill } from "react-icons/bs";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
}

interface Event {
  _id: string;
  employeeId: string;
  color?: ColorKeys;
  description: string;
  startTime: string;
  endTime: string;
  date: string;
}

const EditEvent = ({
  isOpen,
  setIsOpen,
  event,
  onEventUpdated,
}: {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  event: Event | null;
  onEventUpdated: () => void;
}) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>("None");

  useEffect(() => {
    const getEmployees = async () => {
      const response = await fetch(`/api/hr/employees`);
      const data = await response.json();
      setEmployees(data.employees);
    };
    getEmployees();
  }, []);

  useEffect(() => {
    if (event) {
      const employee = employees.find((e) => e._id === event.employeeId);
      setSelectedEmployee(employee || null);
      setSelectedDate(parseDate(event.date));
      setStartTime(parseTime(event.startTime));
      setEndTime(parseTime(event.endTime));
      setDescription(event.description);
      setSelectedColor(event.color ?? "None"); // Provide default value
    }
  }, [event, employees]);

  const parseTime = (timeStr: string): Date | null => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    if (isNaN(hours) || isNaN(minutes)) return null;
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const parseDate = (dateStr: string): Date | null => {
    const [day, month, year] = dateStr.split("-").map(Number);
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    return new Date(year, month - 1, day);
  };

  useEffect(() => {
    if (startTime && endTime && startTime >= endTime) {
      setEndTime(new Date(startTime.getTime() + 15 * 60 * 1000)); // Set end time 15 minutes after start time
    }
  }, [startTime, endTime]);

  const handleUpdateEvent = async () => {
    if (!selectedEmployee || !selectedDate || !startTime || !endTime) {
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

    const updatedEvent = {
      _id: event?._id,
      employeeId: selectedEmployee._id,
      date: dateStr,
      startTime: startTimeStr,
      endTime: endTimeStr,
      description: description,
      color: selectedColor,
    };

    try {
      const response = await fetch(`/api/hr/events`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedEvent),
      });

      if (response.ok) {
        alert("Event updated successfully");
        setIsOpen(false);
        onEventUpdated();
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.message}`);
      }
    } catch (error) {
      alert("Error updating event");
    }
  };

  const handleDeleteEvent = async () => {
    if (confirm("Are you sure you want to delete this event?")) {
      try {
        const response = await fetch(`/api/hr/events`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ _id: event?._id }),
        });

        if (response.ok) {
          alert("Event delete successfully");
          setIsOpen(false);
          onEventUpdated();
        } else {
          const errorData = await response.json();
          alert(`Error: ${errorData.message}`);
        }
      } catch (error) {
        console.log(error);
      }
    }
  };

  return (
    employees.length > 0 && (
      <Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
        // className="relative z-50"
      >
        {/* <DialogBackdrop
          transition
          className="fixed inset-0 bg-black-1/30 duration-300 ease-out data-[closed]:opacity-0"
        /> */}
        {/* <div className="fixed inset-0 flex w-screen items-center justify-center p-4"> */}
        <DialogContent
        // transition
        // className="max-w-lg space-y-4 bg-white rounded-xl p-12 duration-300 ease-out data-[closed]:scale-95 data-[closed]:opacity-0"
        >
          <DialogTitle /*className="font-bold"*/>Edit Event</DialogTitle>

          <h2>Employee</h2>
          <EmployeeEditListBox
            options={employees.map((e) => `${e.firstName} ${e.lastName}`)}
            selected={
              selectedEmployee
                ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}`
                : ""
            }
            setSelected={(value) => {
              const employee = employees.find(
                (e) => `${e.firstName} ${e.lastName}` === value
              );
              setSelectedEmployee(employee || null);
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
            className="w-full rounded-lg border py-1.5 pr-8 pl-3 text-left text-sm/6"
          />
          <h2>Description</h2>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border py-1.5 pr-8 pl-3 text-left text-sm/6"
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
          <div className="flex justify-between">
            <Button onClick={handleDeleteEvent} className="gap-2">
              <BsFillTrashFill className="text-lg mt-[1px]" />
              Delete Event
            </Button>
            <div className="flex gap-4 justify-end">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateEvent}>Update Event</Button>
            </div>
          </div>
        </DialogContent>
        {/* </div> */}
      </Dialog>
    )
  );
};

export default EditEvent;
