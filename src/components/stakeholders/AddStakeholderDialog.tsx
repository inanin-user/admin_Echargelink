import React, { useRef, useState } from "react";
import { Button } from "../ui/button";
import { IoMdAdd } from "react-icons/io";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LuTrash } from "react-icons/lu";
import { FaUserCircle } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { IoAddOutline } from "react-icons/io5";
import AdditionalContactComponent from "../AdditionalContactComponent";
import Image from "next/image";
import { HiOutlineTrash } from "react-icons/hi";
import { Stakeholder } from "../../../types/stakeholders";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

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

const AddStakeholderDialog = ({
  fetchStakeholders,
  stakeholderTypes,
}: {
  fetchStakeholders: () => Promise<void>;
  stakeholderTypes: string[];
}) => {
  const { toast } = useToast();
  const [stakeholderInfo, setStakeholderInfo] = useState<Stakeholder>({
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
    additionalContact: [],
    type: "customer", // Default type
  });

  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stakeholderImage, setStakeholderImage] = useState<{
    url: string;
    fileName: string;
  } | null>(null);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      setIsLoading(true);
      const file = event.target.files[0];

      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setStakeholderImage({ url: data.imageUrl, fileName: data.fileName });
        } else {
          console.error("Error uploading image");
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
      setIsLoading(false);
    }
  };

  const handleDeleteImage = async () => {
    if (
      stakeholderImage &&
      confirm("Are you sure you want to delete this image?")
    ) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/stakeholders/image?fileName=${encodeURIComponent(
            stakeholderImage.fileName
          )}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          setStakeholderImage(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        } else {
          console.error("Error deleting image");
        }
      } catch (error) {
        console.error("Error deleting image:", error);
      }
      setIsLoading(false);
    }
  };

  const handleAddStakeholder = async () => {
    try {
      const response = await fetch("/api/stakeholders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...stakeholderInfo,
          // tempImageFileName: stakeholderImage?.fileName,
          image: stakeholderImage?.fileName,
        }),
      });
      if (response.ok) {
        const result = await response.json();
        if (stakeholderImage) {
          await fetch(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tempFileName: stakeholderImage.fileName,
                stakeholderId: result.stakeholder._id,
              }),
            }
          );
        }

        toast({
          title: "Stakeholder added successfully",
          description: `Stakeholder "${result.stakeholder.name.english}" has been added as a ${result.stakeholder.type}`,
        });

        resetForm();
        setIsOpen(false);
        fetchStakeholders();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to add stakeholder",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to add stakeholder",
        description: `Please try again later. ${error}`,
      });
      console.error(error);
    }
  };

  const resetForm = () => {
    setStakeholderInfo({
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
      additionalContact: [],
      type: "",
    });
    setStakeholderImage(null);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          resetForm();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2" onClick={() => setIsOpen(true)}>
          <IoMdAdd className="text-lg" />
          Add New Stakeholder
        </Button>
      </DialogTrigger>
      <DialogContent className="px-2">
        <DialogTitle className="px-2">Add Stakeholder</DialogTitle>
        <div className="p-2 rounded-sm flex justify-center">
          {stakeholderImage ? (
            <div className="w-[150px] h-[170px] relative border-gray-400 py-2 rounded-sm border border-dashed">
              <Image
                src={stakeholderImage.url}
                alt="Stakeholder image"
                width="150"
                height="150"
                className="rounded-lg"
              />
              <button
                onClick={handleDeleteImage}
                className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full"
              >
                <HiOutlineTrash className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div
              className="w-[150px] h-[150px] border-gray-400 py-4 rounded-sm border border-dashed flex items-center justify-center cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {isLoading ? (
                <div className="loader"></div>
              ) : (
                <IoAddOutline className="text-gray-400 text-4xl" />
              )}
            </div>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          className="hidden"
          accept="image/*"
        />
        <div className="max-h-[60vh] overflow-y-auto px-2">
          <div className="mt-3">
            <label className="text-sm">Stakeholder Type *</label>
            <Select
              value={stakeholderInfo.type}
              onValueChange={(value) =>
                setStakeholderInfo({ ...stakeholderInfo, type: value })
              }
            >
              <SelectTrigger className="capitalize">
                <SelectValue placeholder="Select stakeholder type" />
              </SelectTrigger>
              <SelectContent>
                {stakeholderTypes.map((type) => (
                  <SelectItem key={type} value={type} className="capitalize">
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <InputField
            label="Email *"
            value={stakeholderInfo.email}
            type="text"
            disabled={false}
            onChange={(e) =>
              setStakeholderInfo({
                ...stakeholderInfo,
                email: e.target.value,
              })
            }
          />
          <InputField
            label="Name (English) *"
            value={stakeholderInfo.name.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setStakeholderInfo((prev) => ({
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
            value={stakeholderInfo.name.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setStakeholderInfo((prev) => ({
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
            value={stakeholderInfo.phoneNumber}
            type="tel"
            disabled={false}
            onChange={(e) =>
              setStakeholderInfo({
                ...stakeholderInfo,
                phoneNumber: e.target.value,
              })
            }
          />
          <InputField
            label="Address (English)"
            value={stakeholderInfo.address.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setStakeholderInfo((prev) => ({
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
            value={stakeholderInfo.address.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setStakeholderInfo((prev) => ({
                ...prev,
                address: {
                  ...prev.address,
                  chinese: e.target.value,
                },
              }))
            }
          />
          <AdditionalContactComponent
            info={stakeholderInfo}
            setInfo={setStakeholderInfo}
          />
        </div>
        <div className="flex justify-end mt-5">
          <Button
            onClick={handleAddStakeholder}
            disabled={
              !stakeholderInfo.email ||
              !stakeholderInfo.name.english ||
              !stakeholderInfo.type
            }
          >
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddStakeholderDialog;
