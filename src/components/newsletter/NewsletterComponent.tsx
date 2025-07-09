"use client";
import React, { useRef, useState } from "react";
import JoditEditor from "jodit-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import SearchCustomerSupplier from "./SearchCustomerSupplier";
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

  const [recipients, setRecipients] = useState<RecipientType>({
    prospects: false,
    customers: false,
    suppliers: false,
    customList: [],
  });

  const [id, setId] = useState<string | null>(null);
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const [openDialogOpen, setOpenDialogOpen] = useState(false);

  const handleRecipientChange = (
    type: keyof Omit<RecipientType, "customList">
  ) => {
    setRecipients((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const handleTextEditorChange = (content: string) => {
    setContent(content);
  };

  const handleDeleteRecipient = (index: number) => {
    setRecipients((prev) => ({
      ...prev,
      customList: prev.customList?.filter((_, i) => i !== index),
    }));
  };

  const buttonSendCondition = () => {
    if (
      recipientStatus === "all" &&
      (recipients.customers || recipients.suppliers)
    ) {
      return true;
    } else if (
      recipientStatus === "custom" &&
      recipients.customList.length > 0
    ) {
      return true;
    }
    return false;
  };

  const handleSendNewsletter = async () => {
    try {
      let emailList: string[] = [];
      // Gather emails based on selection
      if (recipientStatus === "all") {
        if (recipients.customers) {
          // Fetch customer emails from your database
          const customerEmails = await fetch(
            "/api/newsletter/emails/customers"
          ).then((res) => res.json());
          emailList = [...emailList, ...customerEmails];
        }
        if (recipients.suppliers) {
          // Fetch supplier emails from your database
          const supplierEmails = await fetch(
            "/api/newsletter/emails/suppliers"
          ).then((res) => res.json());
          emailList = [...emailList, ...supplierEmails];
        }
        if (recipients.prospects) {
          // Fetch prospect emails from your database
          const prospectEmails = await fetch(
            "/api/newsletter/emails/prospects"
          ).then((res) => res.json());
          emailList = [...emailList, ...prospectEmails];
        }
        emailList = Array.from(new Set(emailList));
      } else if (recipientStatus === "custom") {
        emailList = recipients.customList;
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

      if (!response.ok) throw new Error("Failed to schedule newsletter");

      toast({
        title: "Newsletter scheduled successfully!",
      });
      // setContent("");
      // setSubject("");
      // setRecipients({ customers: false, suppliers: false, customList: [] });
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
          <Select onValueChange={setRecipientStatus}>
            <SelectTrigger className="w-[260px]">
              <SelectValue placeholder="Select Recipients" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                All Prospects/Customers/Suppliers
              </SelectItem>
              <SelectItem value="custom">Send to Custom List</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {recipientStatus === "all" && (
          <div className="mt-4 space-y-4">
            {[
              { id: "prospects", label: "All Prospects" },
              { id: "customers", label: "All Customers" },
              { id: "suppliers", label: "All Suppliers" },
            ].map((recipient) => (
              <div key={recipient.id} className="flex items-center space-x-2">
                <Checkbox
                  id={recipient.id}
                  checked={
                    recipients[
                      recipient.id as keyof Omit<RecipientType, "customList">
                    ]
                  }
                  onCheckedChange={() =>
                    handleRecipientChange(
                      recipient.id as keyof Omit<RecipientType, "customList">
                    )
                  }
                />
                <label
                  htmlFor={recipient.id}
                  className="leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {recipient.label}
                </label>
              </div>
            ))}
          </div>
        )}
        {recipientStatus === "custom" && (
          <>
            <SearchCustomerSupplier setRecipients={setRecipients} />
            {recipients.customList.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5">
                {recipients.customList.map((recipient, index) => (
                  <div
                    key={index}
                    className="bg-pink-200 pl-4 pr-2 py-1 rounded-3xl text-pink-800 flex items-center gap-1"
                  >
                    {recipient}
                    <div
                      className="flex items-center cursor-pointer"
                      onClick={() => handleDeleteRecipient(index)}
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
        id={id}
      />
    </div>
  );
};

export default NewsletterComponent;
