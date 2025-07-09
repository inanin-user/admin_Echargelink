"use client";
import { useState, useEffect } from "react";
import {
  BsCalendarPlus,
  BsChevronLeft,
  BsChevronRight,
  BsPersonCircle,
} from "react-icons/bs";
import AddEvent from "./AddEvent";
import { getDays, getEventsForEmployee } from "./Functions";
import { months, weekdays } from "./Constant";
import { ColorKeys, colorStyle } from "./Color";
import EditEvent from "./EditEvent";
import { Event } from "./interface";
import { Button } from "@/components/ui/button";

const Day = ({
  weekday,
  date,
  isToday,
}: {
  weekday: string;
  date: string;
  isToday: boolean;
}) => {
  return (
    <th className="select-none text-left border border-black-1/30 pl-2 w-1/6">
      <span className={`font-normal ${isToday ? "text-red-500" : ""}`}>
        {isToday ? "Today" : weekday}
      </span>
      <br></br>
      <span className="text-xl">{date}</span>
    </th>
  );
};

const User = ({
  firstName,
  lastName,
  events,
  onEventClick,
}: {
  firstName: string;
  lastName: string;
  events: Event[];
  onEventClick: (event: Event) => void;
}) => {
  return (
    <tr>
      <th className="select-none border border-black-1/30 h-16">
        <div className="flex gap-2 ml-2 font-normal">
          <BsPersonCircle className="text-2xl" />
          {firstName} {lastName}
        </div>
      </th>
      {events.map((event, index) => {
        const style = colorStyle[event?.color ?? "None"];
        return (
          <th
            onClick={() => {
              if (event) onEventClick(event);
            }}
            key={index}
            className={`${event && "cursor-pointer"} select-none h-16 border-black-1/30 border ${style}`}
          >
            {event ? (
              <div className="flex flex-col items-center justify-center">
                <span>{event.description}</span>
                <span>{event.startTime}</span>
                <span>-</span>
                <span>{event.endTime}</span>
              </div>
            ) : null}
          </th>
        );
      })}
    </tr>
  );
};

const Calendar2 = () => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState<Date>(today);
  const [isOpen, setIsOpen] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const fetchEvents = async () => {
    const response = await fetch("/api/hr/events");
    const data = await response.json();
    setEvents(data);
  };

  const fetchEmployees = async () => {
    const response = await fetch("/api/hr/employees");
    const data = await response.json();
    setEmployees(data.employees);
  };

  useEffect(() => {
    fetchEvents();
    fetchEmployees();
  }, []);

  const handlePreviousDay = () => {
    setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 1)));
  };

  const handleNextDay = () => {
    setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 1)));
  };

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));
  };
  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
  };

  const days = getDays(currentDate, weekdays, today);

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Schedule
        </h1>
        <AddEvent
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          onEventAdded={fetchEvents}
        />
      </div>
      <div className="mt-5">
        <div className="flex gap-10 justify-between">
          <BsChevronLeft
            className="text-3xl cursor-pointer"
            onClick={handlePreviousMonth}
          />
          <h1 className="text-center text-3xl mb-10">
            {months[currentDate.getMonth() + 1]} {currentDate.getFullYear()}
          </h1>
          <BsChevronRight
            className="text-3xl cursor-pointer"
            onClick={handleNextMonth}
          />
        </div>
      </div>
      <table className="w-full bg-white">
        <thead>
          <tr>
            <th className="w-1/6 border"></th>
            {days.map((day, index) => (
              <Day
                key={index}
                weekday={day.weekday}
                date={day.date.toString()}
                isToday={day.isToday}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th
              colSpan={3}
              className="h-10 bg-gray-300 border-l border-gray-300 hover:bg-orange hover:border-orange hover:text-white-1 cursor-pointer"
              onClick={handlePreviousDay}
            >
              <div className="flex justify-center">
                <BsChevronLeft className="text-2xl " />
              </div>
            </th>
            <th
              colSpan={3}
              className="bg-gray-300 hover:bg-orange hover:text-white-1 cursor-pointer"
              onClick={handleNextDay}
            >
              <div className="flex justify-center ">
                <BsChevronRight className="text-2xl" />
              </div>
            </th>
          </tr>
          {employees.map((employee) => (
            <User
              key={employee._id}
              firstName={employee.firstName}
              lastName={employee.lastName}
              events={getEventsForEmployee(
                currentDate,
                events,
                employee._id,
                days
              )}
              onEventClick={(event) => {
                setSelectedEvent(event);
                setIsEditOpen(true);
              }}
            />
          ))}
        </tbody>
      </table>

      <EditEvent
        isOpen={isEditOpen}
        setIsOpen={setIsEditOpen}
        event={selectedEvent}
        onEventUpdated={fetchEvents}
      />
    </div>
  );
};

export default Calendar2;
