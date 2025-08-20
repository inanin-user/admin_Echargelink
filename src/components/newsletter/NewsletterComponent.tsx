"use client";
import React, { useRef, useState, useEffect } from "react";
import JoditEditor from "jodit-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { IoIosClose } from "react-icons/io";
import { RecipientType } from "../../../types/newsletter";
import { Button } from "../ui/button";
import { BiMailSend, BiSave } from "react-icons/bi";
import { Input } from "../ui/input";
import { useToast } from "@/hooks/use-toast";
import { IconType } from "react-icons/lib";
import { TiFolderOpen } from "react-icons/ti";
import SaveAsComponent from "./SaveAsComponent";
import OpenNewsletterComponent from "./OpenNewsletterComponent";
import SearchStakeholder from "./SearchStakeholder";
import { StakeholderType } from "../../../types/stakeholderType";

const NewsletterComponent = () => {
  const { toast } = useToast();
  const editor = useRef(null);
  const [content, setContent] = useState("");
  const [subject, setSubject] = useState("");
  const [config, setConfig] = useState({
    height: 500,
    placeholder: "",
    readOnly: false,
    disablePlugins: ["speech-recognize"],
    removeButtons: ["file", "classSpan", "about", "copyformat"],
  });

  const [recipientStatus, setRecipientStatus] = useState("");
  const [stakeholderTypes, setStakeholderTypes] = useState<StakeholderType[]>(
    []
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [recipients, setRecipients] = useState<string[]>([]);

  const [id, setId] = useState<string | null>(null);
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const [openDialogOpen, setOpenDialogOpen] = useState(false);

  console.log(selectedTypes);

  // Fetch stakeholder types on component mount
  useEffect(() => {
    const fetchStakeholderTypes = async () => {
      try {
        const response = await fetch("/api/stakeholder-types");
        const data = await response.json();

        setStakeholderTypes(data.types);
      } catch (error) {
        console.error("Failed to fetch stakeholder types:", error);
      }
    };

    fetchStakeholderTypes();
  }, []);

  const handleTextEditorChange = (content: string) => {
    setContent(content);
  };

  const buttonSendCondition = () => {
    if (recipientStatus === "all") {
      return selectedTypes.length > 0;
    } else if (recipientStatus === "custom") {
      return recipients.length > 0;
    }
    return false;
  };

  const handleSendNewsletter = async () => {
    try {
      let emailList: string[] = [];
      // Gather emails based on selection
      if (recipientStatus === "all") {
        // Get all selected stakeholder types
        if (selectedTypes.length > 0) {
          // Check if we need to fetch member emails
          const memberTypeIndex = selectedTypes.indexOf("member");
          let stakeholderTypeList = [...selectedTypes];
          
          // If members is selected, remove it from stakeholder types list and fetch separately
          if (memberTypeIndex !== -1) {
            stakeholderTypeList.splice(memberTypeIndex, 1);
          }
          
          // Fetch stakeholder emails if there are any stakeholder types left
          if (stakeholderTypeList.length > 0) {
            const stakeholderResponse = await fetch("/api/stakeholders/email", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ types: stakeholderTypeList }),
            });

            const stakeholderEmails = await stakeholderResponse.json();
            emailList = [...emailList, ...stakeholderEmails];
          }
          
          // If members was selected, fetch member emails separately
          if (memberTypeIndex !== -1) {
            const memberResponse = await fetch("/api/newsletter/emails/members");
            if (memberResponse.ok) {
              const memberEmails = await memberResponse.json();
              emailList = [...emailList, ...memberEmails];
            } else {
              throw new Error("Failed to fetch member emails");
            }
          }
        }
      } else if (recipientStatus === "custom") {
        emailList = recipients;
      }

      console.log(emailList);
      // Send to API
      const response = await fetch("/api/newsletter/schedule", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emails: emailList,
          subject,
          content,
          windowStart: new Date(),
          // windowEnd: new Date(Date.now() + 8 * 60 * 60 * 1000), // 8 hour window
          windowEnd: new Date(Date.now() + 1 * 60 * 1000),
        }),
      });

      if (!response.ok) {
        const result = await response.json();
        toast({
          title: result.error,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Newsletter scheduled successfully!",
      });
    } catch (error) {
      console.error("Failed to send newsletter:", error);
      toast({
        title: "Failed to schedule newsletter",
        variant: "destructive",
      });
    }
  };

  const handleSaveButton = async () => {
    try {
      const response = await fetch(`/api/newsletter/save`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, content, recipients, subject }),
      });
      if (response.ok) {
        toast({
          title: "Newsletter saved successfully!",
        });
      }
    } catch (err) {
      console.error("Failed to save newsletter:", err);
      toast({
        title: "Failed to save newsletter",
        variant: "destructive",
      });
    }
  };

  const ButtonComponent = ({
    disabled,
    title,
    bFunction,
    Icon,
    variant,
  }: {
    disabled?: boolean;
    title: string;
    bFunction: () => Promise<void> | void;
    Icon: IconType;
    variant?:
      | "link"
      | "default"
      | "destructive"
      | "outline"
      | "secondary"
      | "ghost";
  }) => {
    return (
      <Button
        className="gap-1"
        disabled={disabled}
        onClick={bFunction}
        variant={variant}
      >
        <Icon className="text-xl" />
        {title}
      </Button>
    );
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Newsletter
        </h1>
        <div className="flex gap-2">
          {id ? (
            <ButtonComponent
              title="Save"
              Icon={BiSave}
              bFunction={() => {
                handleSaveButton();
              }}
              variant="outline"
            />
          ) : (
            <ButtonComponent
              title="Save As"
              Icon={BiSave}
              bFunction={() => {
                setSaveAsOpen(true);
              }}
              variant="outline"
            />
          )}
          <ButtonComponent
            title="Open"
            Icon={TiFolderOpen}
            bFunction={() => {
              setOpenDialogOpen(true);
            }}
            variant="outline"
          />
          <ButtonComponent
            title="Send"
            Icon={BiMailSend}
            disabled={!buttonSendCondition()}
            bFunction={() => handleSendNewsletter()}
          />
        </div>
      </div>
      <div className="mt-4 px-4 py-6 bg-white rounded-2xl">
        <div className="flex gap-2 items-center">
          <p className="w-20">Send To</p>
          <Select
            value={recipientStatus}
            onValueChange={(value) => {
              setRecipientStatus(value);
              if (value === "all") {
                setRecipients([]);
              } else if (value === "custom") {
                setSelectedTypes([]);
              }
            }}
          >
            <SelectTrigger className="w-[260px]">
              <SelectValue placeholder="Select Recipients" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stakeholders</SelectItem>
              <SelectItem value="custom">Send to Custom List</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {recipientStatus === "all" && (
          <div className="mt-4 space-y-4">
            {/* Add Members checkbox at the top */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="member"
                checked={selectedTypes.includes("member")}
                onCheckedChange={() => {
                  if (selectedTypes.includes("member")) {
                    setSelectedTypes(
                      selectedTypes.filter((t) => t !== "member")
                    );
                  } else {
                    setSelectedTypes([...selectedTypes, "member"]);
                  }
                }}
              />
              <label
                htmlFor="member"
                className="leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                All Members
              </label>
            </div>
            
            {/* Existing stakeholder types */}
            {stakeholderTypes.map((type) => (
              <div key={type.name} className="flex items-center space-x-2">
                <Checkbox
                  id={type.name}
                  checked={selectedTypes.includes(type.name)}
                  onCheckedChange={() => {
                    if (selectedTypes.includes(type.name)) {
                      setSelectedTypes(
                        selectedTypes.filter((t) => t !== type.name)
                      );
                    } else {
                      setSelectedTypes([...selectedTypes, type.name]);
                    }
                  }}
                />
                <label
                  htmlFor={type.name}
                  className="leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  All {type.name}s
                </label>
              </div>
            ))}
          </div>
        )}
        {recipientStatus === "custom" && (
          <>
            <SearchStakeholder setRecipients={setRecipients} />
            {recipients.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5">
                {recipients.map((recipient, index) => (
                  <div
                    key={index}
                    className="bg-pink-200 pl-4 pr-2 py-1 rounded-3xl text-pink-800 flex items-center gap-1"
                  >
                    {recipient}
                    <div
                      className="flex items-center cursor-pointer"
                      onClick={() => {
                        setRecipients(recipients.filter((_, i) => i !== index));
                      }}
                    >
                      <IoIosClose />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        <div className="flex gap-2 items-center mt-4">
          <p className="w-20">Subject</p>
          <Input
            className="ml-[3px]"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={998} // gmail subject maximum value
          />
        </div>
      </div>
      <div className="mt-8">
        <JoditEditor
          value={content}
          config={config}
          ref={editor}
          onChange={handleTextEditorChange}
        />
      </div>
      <SaveAsComponent
        saveAsOpen={saveAsOpen}
        setSaveAsOpen={setSaveAsOpen}
        recipients={recipients}
        selectedTypes={selectedTypes}
        subject={subject}
        setSubject={setSubject}
        content={content}
        setId={setId}
      />
      <OpenNewsletterComponent
        setContent={setContent}
        setOpenDialogOpen={setOpenDialogOpen}
        openDialogOpen={openDialogOpen}
        setId={setId}
        setSubject={setSubject}
        setRecipientStatus={setRecipientStatus}
        setRecipients={setRecipients}
        id={id}
      />
    </div>
  );
};

export default NewsletterComponent;
