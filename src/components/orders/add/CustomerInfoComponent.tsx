import { FaUserCircle } from "react-icons/fa";
import StakeholderCombobox from "@/components/StakeholderCombobox";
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
import { Stakeholder } from "../../../../types/stakeholders";
import AdditionalContactComponent from "@/components/AdditionalContactComponent";
import Image from "next/image";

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

export const CustomerInfoComponent = ({
  stakeholderInfo,
  setStakeholderInfo,
}: {
  stakeholderInfo: Stakeholder;
  setStakeholderInfo: React.Dispatch<React.SetStateAction<Stakeholder>>;
}) => {
  const { toast } = useToast();
  const [isCustomerInfoDialogOpen, setIsCustomerInfoDialogOpen] =
    useState(false);
  const [editableCustomerInfo, setEditableCustomerInfo] = useState<Stakeholder>(
    {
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
      type: "customer", // Set appropriate default type
    }
  );

  const handleEditCustomer = () => {
    setEditableCustomerInfo(stakeholderInfo);
  };

  const handleSaveCustomer = async () => {
    if (
      editableCustomerInfo.name.english === "" &&
      editableCustomerInfo.name.chinese === ""
    ) {
      toast({ title: "Name is required" });
    }
    try {
      const response = await fetch("/api/orders/stakeholders/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: stakeholderInfo?.email,
          name: {
            english: editableCustomerInfo?.name.english,
            chinese: editableCustomerInfo?.name.chinese,
          },
          phoneNumber: editableCustomerInfo?.phoneNumber,
          address: {
            english: editableCustomerInfo?.address.english,
            chinese: editableCustomerInfo?.address.chinese,
          },
          additionalContact: editableCustomerInfo?.additionalContact,
        }),
      });

      if (response.ok) {
        const updatedCustomer = await response.json();
        setStakeholderInfo(updatedCustomer);
        setEditableCustomerInfo({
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
          type: "customer",
        });
        setIsCustomerInfoDialogOpen(false);
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to edit customer",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
        console.error("Failed to update customer:", await response.json());
      }
    } catch (error) {
      console.error("Error saving customer:", error);
    }
  };

  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">Customer info</h3>
      <hr />
      <div className="px-8 py-6">
        {stakeholderInfo.email === "" ? (
          <>
            <p className="text-sm">Add a customer to the order</p>
            <StakeholderCombobox
              setStakeholderInfo={setStakeholderInfo}
              selectedType="customer" // Or whatever type is appropriate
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
                    alt="customer image"
                    className="rounded-full"
                  />
                ) : (
                  <FaUserCircle className="text-4xl" />
                )}
              </div>
              <div>
                <p className="font-semibold">
                  {stakeholderInfo.name.english && stakeholderInfo.name.chinese
                    ? `${stakeholderInfo.name.english} (${stakeholderInfo.name.chinese})`
                    : stakeholderInfo.name.english ||
                      stakeholderInfo.name.chinese}
                </p>
                <p className="text-xs text-gray-500">
                  {stakeholderInfo.email}
                  {stakeholderInfo.phoneNumber &&
                    `, ${stakeholderInfo.phoneNumber}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <Dialog
                open={isCustomerInfoDialogOpen}
                onOpenChange={setIsCustomerInfoDialogOpen}
              >
                <DialogTrigger>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <button
                          className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                          onClick={handleEditCustomer}
                        >
                          <MdOutlineModeEdit />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit customer</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </DialogTrigger>
                <DialogContent className="px-2">
                  <DialogTitle className="px-2">
                    {stakeholderInfo.name.english ||
                      stakeholderInfo.name.chinese}
                  </DialogTitle>
                  <div className="max-h-[70vh] overflow-y-auto px-2">
                    <InputField
                      label="Name (English) *"
                      value={
                        editableCustomerInfo
                          ? editableCustomerInfo.name.english
                          : stakeholderInfo.name.english
                      }
                      disabled={false}
                      type="text"
                      onChange={(e) =>
                        setEditableCustomerInfo((prev) => ({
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
                      value={
                        editableCustomerInfo
                          ? editableCustomerInfo.name.chinese
                          : stakeholderInfo.name.chinese
                      }
                      disabled={false}
                      type="text"
                      onChange={(e) =>
                        setEditableCustomerInfo((prev) => ({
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
                      value={
                        editableCustomerInfo
                          ? editableCustomerInfo.phoneNumber
                          : stakeholderInfo.phoneNumber
                      }
                      type="tel"
                      disabled={false}
                      onChange={(e) =>
                        setEditableCustomerInfo({
                          ...editableCustomerInfo,
                          phoneNumber: e.target.value,
                        })
                      }
                    />
                    <InputField
                      label="Address (English)"
                      value={
                        editableCustomerInfo
                          ? editableCustomerInfo.address.english
                          : stakeholderInfo.address.english
                      }
                      type="text"
                      disabled={false}
                      onChange={(e) =>
                        setEditableCustomerInfo((prev) => ({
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
                      value={
                        editableCustomerInfo
                          ? editableCustomerInfo.address.chinese
                          : stakeholderInfo.address.chinese
                      }
                      type="text"
                      disabled={false}
                      onChange={(e) =>
                        setEditableCustomerInfo((prev) => ({
                          ...prev,
                          address: {
                            ...prev.address,
                            chinese: e.target.value,
                          },
                        }))
                      }
                    />
                    <AdditionalContactComponent
                      info={editableCustomerInfo}
                      setInfo={setEditableCustomerInfo}
                    />
                  </div>
                  <div className="flex justify-end mt-5">
                    <Button onClick={handleSaveCustomer}>Save</Button>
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
                          type: "customer",
                        })
                      }
                    >
                      <LuTrash />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Remove customer</p>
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
