"use client";
import React, { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "../ui/input";
import { useRouter } from "next/navigation";
import BreadCrumbComponent from "../BreadCrumbComponent";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import JoditEditor from "jodit-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";

const TextboxComponent = ({
  title,
  text,
  setText,
  necessary,
}: {
  title: string;
  text: string;
  setText: React.Dispatch<React.SetStateAction<string>>;
  necessary: boolean;
}) => {
  return (
    <div className="px-8">
      <p className="text-sm">
        {title} {necessary && "*"}
      </p>
      <Input
        className="mt-1"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  );
};

const EditJobComponent = ({ id }: { id: string }) => {
  const { toast } = useToast();
  const router = useRouter();

  const [position, setPosition] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = useState<Date | undefined>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });

  const editor = useRef(null);
  const [companyProfile, setCompanyProfile] = useState("");
  const [responsibility, setResponsibility] = useState("");
  const [requirement, setRequirement] = useState("");
  const [status, setStatus] = useState("");

  console.log(position)

  const [config, setConfig] = useState({
    height: 200,
    readOnly: false,
    placeholder: "",
    disablePlugins: [
      "speech-recognize",
      "spellcheck",
      "fullsize",
      "symbols",
      "image",
      "video",
      "table",
      "ai-assistant",
    ],
    removeButtons: [
      "file",
      "classSpan",
      "about",
      "copyformat",
      "indent",
      "outdent",
      "left",
      "link",
      "undo",
      "redo",
      "preview",
      "print",
      "source",
      "find",
      "paragraph",
      "strikethrough",
      "superscript",
      "subscript",
      "cut",
      "copy",
      "paste",
      "selectall",
    ],
  });

  const handleStartDateChange = (date: Date | undefined) => {
    if (date) {
      setStartDate(date);

      // If end date exists and is earlier than new start date
      // Set end date to one day after start date
      if (endDate && date >= endDate) {
        const newEndDate = new Date(date);
        newEndDate.setDate(newEndDate.getDate() + 1);
        setEndDate(newEndDate);
      }
    }
  };

  const handleEndDateChange = (date: Date | undefined) => {
    if (date) {
      setEndDate(date);

      if (startDate && startDate >= date) {
        const newStartDate = new Date(date);
        newStartDate.setDate(newStartDate.getDate() - 1);
        setStartDate(newStartDate);
      }
    }
  };

  const fetchJob = async () => {
    try {
      const response = await fetch(`/api/recruitment/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        setPosition(data.position);
        setEducation(data.education);
        setExperience(data.experience);
        setStartDate(new Date(data.startDate));
        setEndDate(new Date(data.endDate));
        setCompanyProfile(data.companyProfile);
        setResponsibility(data.responsibility);
        setRequirement(data.requirement);
        setStatus(data.status);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchJob();
  }, []);

  const handleSaveButton = async () => {
    try {
      const response = await fetch(`/api/recruitment/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          position,
          education,
          experience,
          startDate,
          endDate,
          companyProfile,
          responsibility,
          requirement,
          status,
        }),
      });
      const result = await response.json();
      if (response.ok) {
        toast({
          title: "Job updated successfully",
          description: "Your job has been updated in the recruitment system.",
        });

        router.push("/recruitment");
      } else {
        toast({
          title: `Error updating job: ${result.error}`,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error saving job:", err);
      toast({
        title: "Error saving job",
        description: "Please try again later.",
      });
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/recruitment"}
        rootTitle="Recruitment"
        pageTitle="Edit Job"
      />
      <div className="flex justify-between gap-2">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
          Edit Job
        </h1>
        <div className="flex gap-2">
          <Button
            variant={"outline"}
            onClick={() => router.push("/recruitment")}
          >
            Cancel
          </Button>
          <Button
            onClick={() => handleSaveButton()}
            disabled={!position || !startDate || !endDate || !status}
          >
            Save
          </Button>
        </div>
      </div>
      <div className="bg-white rounded-md mt-8 py-6 flex flex-col gap-3">
        <TextboxComponent
          title="Position"
          text={position}
          setText={setPosition}
          necessary={true}
        />
        <TextboxComponent
          title="Education"
          text={education}
          setText={setEducation}
          necessary={false}
        />
        <TextboxComponent
          title="Experience"
          text={experience}
          setText={setExperience}
          necessary={false}
        />
      </div>
      <div className="bg-white rounded-md mt-8 px-8 py-6">
        <p className="text-sm mb-2">Start Date</p>
        {/* Calendar */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant={"outline"}
              className={cn(
                "w-[300px] justify-start text-left font-normal",
                !startDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate ? (
                format(startDate, "LLL dd, y")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <Calendar
              initialFocus
              mode="single"
              selected={startDate}
              onSelect={handleStartDateChange}
            />
          </PopoverContent>
        </Popover>
        <p className="text-sm mb-2 mt-5">End Date</p>
        {/* Calendar */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant={"outline"}
              className={cn(
                "w-[300px] justify-start text-left font-normal",
                !endDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {endDate ? (
                format(endDate, "LLL dd, y")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <Calendar
              initialFocus
              mode="single"
              selected={endDate}
              onSelect={handleEndDateChange}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="bg-white rounded-md mt-8 px-8 py-6 flex flex-col gap-3">
        <div>
          <p className="text-sm mb-2">Company Profile</p>
          <JoditEditor
            value={companyProfile}
            config={config}
            ref={editor}
            onChange={setCompanyProfile}
          />
        </div>
        <div>
          <p className="text-sm mb-2">Responsibilities</p>
          <JoditEditor
            value={responsibility}
            config={config}
            ref={editor}
            onChange={setResponsibility}
          />
        </div>
        <div>
          <p className="text-sm mb-2">Requirement</p>
          <JoditEditor
            value={requirement}
            config={config}
            ref={editor}
            onChange={setRequirement}
          />
        </div>
      </div>
      <div className="bg-white rounded-md mt-8 px-8 py-6">
        <p className="text-sm mb-2">Status</p>
        {/* Select */}
        <Select value={status} onValueChange={(value) => setStatus(value)}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Select Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={"active"}>Active</SelectItem>
            <SelectItem value={"hidden"}>Hidden</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default EditJobComponent;
