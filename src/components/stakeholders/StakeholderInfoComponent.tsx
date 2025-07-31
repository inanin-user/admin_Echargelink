// Similar to CustomerInfoComponent but for stakeholders

import { FaUserCircle } from "react-icons/fa";
import StakeholderCombobox from "@/components/StakeholderCombobox"; // Use the new component
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { MdOutlineModeEdit } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LuTrash } from "react-icons/lu";
import { useState } from "react";
import { Stakeholder } from "../../../types/stakeholders"; // Use the stakeholder type
import AdditionalContactComponent from "@/components/AdditionalContactComponent";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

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

export const StakeholderInfoComponent = ({
  stakeholderInfo,
  setStakeholderInfo,
  stakeholderType = null, // Optional filter for type
}: {
  stakeholderInfo: Stakeholder;
  setStakeholderInfo: React.Dispatch<React.SetStateAction<Stakeholder>>;
  stakeholderType?: string | null;
}) => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editableInfo, setEditableInfo] = useState<Stakeholder>({
    email: "",
    name: {
      english: "",
      chinese: "",
    },
    phoneNumber: "",
    address: {
      english: "",
      chinese: "",
    },
    additionalContact: [],
    type: stakeholderType || "customer", // Default type
  });

  console.log(stakeholderInfo);

  const handleEditStakeholder = () => {
    setEditableInfo(stakeholderInfo);
  };

  const handleSaveStakeholder = async () => {
    if (
      editableInfo.name.english === "" &&
      editableInfo.name.chinese === ""
    ) {
      toast({ title: "Name is required" });
      return;
    }
    
    try {
      const response = await fetch(`/api/stakeholders/${stakeholderInfo._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editableInfo),
      });

      if (response.ok) {
        const updatedStakeholder = await response.json();
        setStakeholderInfo(updatedStakeholder.stakeholder);
        setEditableInfo({
          email: "",
          name: { english: "", chinese: "" },
          phoneNumber: "",
          address: { english: "", chinese: "" },
          additionalContact: [],
          type: stakeholderType || "customer",
        });
        setIsDialogOpen(false);
        toast({ title: "Stakeholder updated successfully" });
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to update stakeholder",
          description: errorResult.message || "An unknown error occurred",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving stakeholder:", error);
      toast({
        title: "Error",
        description: "Failed to save stakeholder",
        variant: "destructive",
      });
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'customer':
        return 'bg-blue-100 text-blue-800';
      case 'supplier':
        return 'bg-green-100 text-green-800';
      case 'prospect':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">Stakeholder info</h3>
      <hr />
      <div className="px-8 py-6">
        {stakeholderInfo.email === "" ? (
          <>
            <p className="text-sm">Add a stakeholder</p>
            <StakeholderCombobox 
              setStakeholderInfo={setStakeholderInfo} 
              selectedType={stakeholderType}
            />
          </>
        ) : (
          <div className="flex justify-between">
            <div className="flex gap-3">
              <div className="flex items-center">
                {stakeholderInfo.image ? (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/stakeholders/${stakeholderInfo.image}`}
                    height="50"
                    width="50"
                    alt="stakeholder image"
                    className="rounded-full"
                  />
                ) : (
                  <FaUserCircle className="text-4xl" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">
                    {stakeholderInfo.name.english && stakeholderInfo.name.chinese
                      ? `${stakeholderInfo.name.english} (${stakeholderInfo.name.chinese})`
                      : stakeholderInfo.name.english || stakeholderInfo.name.chinese}
                  </p>
                  <Badge className={`capitalize ${getTypeColor(stakeholderInfo.type)} hover:no-underline`}>
                    {stakeholderInfo.customType || stakeholderInfo.type}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500">
                  {stakeholderInfo.email}
                  {stakeholderInfo.phoneNumber && `, ${stakeholderInfo.phoneNumber}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <Dialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
              >
                <DialogTrigger>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <button
                          className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                          onClick={handleEditStakeholder}
                        >
                          <MdOutlineModeEdit />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit stakeholder</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </DialogTrigger>
                <DialogContent className="px-2">
                  <DialogTitle className="px-2">
                    {stakeholderInfo.name.english || stakeholderInfo.name.chinese}
                  </DialogTitle>
                  <div className="max-h-[70vh] overflow-y-auto px-2">
                    <InputField
                      label="Name (English) *"
                      value={editableInfo?.name.english || ""}
                      disabled={false}
                      type="text"
                      onChange={(e) =>
                        setEditableInfo((prev) => ({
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
                      value={editableInfo?.name.chinese || ""}
                      disabled={false}
                      type="text"
                      onChange={(e) =>
                        setEditableInfo((prev) => ({
                          ...prev,
                          name: {
                            ...prev.name,
                            chinese: e.target.value,
                          },
                        }))
                      }
                    />
                    <InputField
                      label="Email"
                      value={stakeholderInfo.email}
                      type="text"
                      disabled={true}
                      onChange={() => {}}
                    />
                    <InputField
                      label="Phone"
                      value={editableInfo?.phoneNumber || ""}
                      type="tel"
                      disabled={false}
                      onChange={(e) =>
                        setEditableInfo({
                          ...editableInfo,
                          phoneNumber: e.target.value,
                        })
                      }
                    />
                    <InputField
                      label="Address (English)"
                      value={editableInfo?.address.english || ""}
                      type="text"
                      disabled={false}
                      onChange={(e) =>
                        setEditableInfo((prev) => ({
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
                      value={editableInfo?.address.chinese || ""}
                      type="text"
                      disabled={false}
                      onChange={(e) =>
                        setEditableInfo((prev) => ({
                          ...prev,
                          address: {
                            ...prev.address,
                            chinese: e.target.value,
                          },
                        }))
                      }
                    />
                    <AdditionalContactComponent
                      info={editableInfo}
                      setInfo={setEditableInfo}
                    />
                  </div>
                  <div className="flex justify-end mt-5">
                    <Button onClick={handleSaveStakeholder}>Save</Button>
                  </div>
                </DialogContent>
              </Dialog>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <div
                      className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                      onClick={() =>
                        setStakeholderInfo({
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
                          additionalContact: [],
                          type: stakeholderType || "customer",
                        })
                      }
                    >
                      <LuTrash />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Remove stakeholder</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 