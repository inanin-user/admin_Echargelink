import React, { useState } from "react";
import { Button } from "../ui/button";
import { IoMdAdd } from "react-icons/io";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Prospect } from "../../../types/prospects";

export const InputField = ({
  label,
  value,
  type,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  type: string;
  disabled: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => {
  return (
    <div className="mt-3">
      <label className="text-sm">{label}</label>
      <Input
        value={value}
        disabled={disabled}
        type={type}
        onChange={onChange}
      />
    </div>
  );
};

const AddProspectDialog = ({
  fetchProspects,
}: {
  fetchProspects: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [prospectInfo, setProspectInfo] = useState<Prospect>({
    name: {
      english: "",
      chinese: "",
    },
    email: "",
    phoneNumber: "",
    address: {
      english: "",
      chinese: "",
    },
  });
  const [isOpen, setIsOpen] = useState(false); // State to manage dialog open/close

  const handleAddProspectButton = async (prospectInfo: Prospect) => {
    try {
      const response = await fetch("/api/prospects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(prospectInfo),
      });
      if (response.ok) {
        const result = await response.json();
        console.log(result);
        toast({
          title: "Prospect added successfully",
          description: `Prospect "${result.prospect.name.english}" has been added`,
        });
        setProspectInfo({
          name: {
            english: "",
            chinese: "",
          },
          email: "",
          phoneNumber: "",
          address: {
            english: "",
            chinese: "",
          },
        });
        setIsOpen(false);
        fetchProspects();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to add prospect",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to add prospect",
        description: `Please try again later. ${error}`,
      });
      console.error(error);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          // Reset prospectInfo when the dialog is closed
          setProspectInfo({
            name: {
              english: "",
              chinese: "",
            },
            email: "",
            phoneNumber: "",
            address: {
              english: "",
              chinese: "",
            },
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2" onClick={() => setIsOpen(true)}>
          <IoMdAdd className="text-lg" />
          Add New Prospect
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Add Prospect</DialogTitle>
        <div>
          {/* {prospectInfo.email === "" ? (
            <CustomerCombobox setProspectInfo={setProspectInfo} />
          ) : (
            <div className="flex justify-between items-center">
              <div className="flex gap-3">
                <div className="flex items-center">
                  <FaUserCircle className="text-4xl" />
                </div>
                <div>
                  <p className="font-semibold">
                    {prospectInfo.name.english || prospectInfo.name.chinese}
                  </p>
                  <p className="text-xs text-gray-500">
                    {prospectInfo.email}
                    {prospectInfo.phoneNumber &&
                      `, ${prospectInfo.phoneNumber}`}
                  </p>
                </div>
              </div>
              <div
                className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                onClick={() =>
                  setProspectInfo({
                    // _id: "",
                    email: "",
                    phoneNumber: "",
                    address: {
                      english: "",
                      chinese: "",
                    },
                    name: {
                      english: "",
                      chinese: "",
                    },
                  })
                }
              >
                <LuTrash />
              </div>
            </div>
          )} */}
          <InputField
            label="Email *"
            value={prospectInfo.email}
            type="text"
            disabled={false}
            onChange={(e) =>
              setProspectInfo({
                ...prospectInfo,
                email: e.target.value,
              })
            }
          />
          <InputField
            label="Name (English) *"
            value={prospectInfo.name.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setProspectInfo((prev) => ({
                ...prev,
                name: {
                  ...prev.name,
                  english: e.target.value,
                },
              }))
            }
          />
          <InputField
            label="Name (Chinese)"
            value={prospectInfo.name.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setProspectInfo((prev) => ({
                ...prev,
                name: {
                  ...prev.name,
                  chinese: e.target.value,
                },
              }))
            }
          />
          <InputField
            label="Phone"
            value={prospectInfo.phoneNumber}
            type="tel"
            disabled={false}
            onChange={(e) =>
              setProspectInfo({
                ...prospectInfo,
                phoneNumber: e.target.value,
              })
            }
          />
          <InputField
            label="Address (English)"
            value={prospectInfo.address.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setProspectInfo((prev) => ({
                ...prev,
                address: {
                  ...prev.address,
                  english: e.target.value,
                },
              }))
            }
          />
          <InputField
            label="Address (Chinese)"
            value={prospectInfo.address.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setProspectInfo((prev) => ({
                ...prev,
                address: {
                  ...prev.address,
                  chinese: e.target.value,
                },
              }))
            }
          />
          <div className="flex justify-end mt-5">
            <Button
              onClick={() => {
                handleAddProspectButton(prospectInfo);
              }}
            >
              Add
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddProspectDialog;
