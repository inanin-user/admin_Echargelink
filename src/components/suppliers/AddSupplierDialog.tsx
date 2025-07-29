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
import { useToast } from "@/hooks/use-toast";
import { Supplier } from "../../../types/suppliers";
import AdditionalContactComponent from "../AdditionalContactComponent";
import { IoAddOutline } from "react-icons/io5";
import Image from "next/image";
import { HiOutlineTrash } from "react-icons/hi";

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

const AddSupplierDialog = ({
  fetchSuppliers,
}: {
  fetchSuppliers: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [supplierInfo, setSupplierInfo] = useState<Supplier>({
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
  });
  const [isOpen, setIsOpen] = useState(false); // State to manage dialog open/close
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [supplierImage, setSupplierImage] = useState<{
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
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/suppliers/image`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setSupplierImage({ url: data.imageUrl, fileName: data.fileName });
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
      supplierImage &&
      confirm("Are you sure you want to delete this image?")
    ) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/suppliers/image?fileName=${encodeURIComponent(
            supplierImage.fileName
          )}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          setSupplierImage(null);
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

  const handleAddSupplierButton = async (supplierInfo: Supplier) => {
    try {
      const response = await fetch("/api/suppliers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(supplierInfo),
      });
      if (response.ok) {
        const result = await response.json();
        if (supplierImage) {
          await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/suppliers/image`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tempFileName: supplierImage.fileName,
              supplierId: result.supplier._id,
            }),
          });
        }
        console.log(result);
        toast({
          title: "Supplier added successfully",
          description: `Supplier "${result.supplier.name.english}" has been added`,
        });
        setSupplierInfo({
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
        });
        setIsOpen(false);
        setSupplierImage(null);
        fetchSuppliers();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to add supplier",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to add supplier",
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
          // Reset supplierInfo when the dialog is closed
          setSupplierInfo({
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
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2" onClick={() => setIsOpen(true)}>
          <IoMdAdd className="text-lg" />
          Add New Supplier
        </Button>
      </DialogTrigger>
      <DialogContent className="px-2">
        <DialogTitle className="px-2">Add Supplier</DialogTitle>
        <div className="p-2 rounded-sm flex justify-center">
          {supplierImage ? (
            <div className="w-[150px] h-[170px] relative border-gray-400 py-2 rounded-sm border border-dashed">
              <Image
                src={supplierImage.url}
                alt="Category image"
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
          <InputField
            label="Email *"
            value={supplierInfo.email}
            type="text"
            disabled={false}
            onChange={(e) =>
              setSupplierInfo({
                ...supplierInfo,
                email: e.target.value,
              })
            }
          />
          <InputField
            label="Name (English) *"
            value={supplierInfo.name.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setSupplierInfo((prev) => ({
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
            value={supplierInfo.name.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setSupplierInfo((prev) => ({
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
            value={supplierInfo.phoneNumber}
            type="tel"
            disabled={false}
            onChange={(e) =>
              setSupplierInfo({
                ...supplierInfo,
                phoneNumber: e.target.value,
              })
            }
          />
          <InputField
            label="Address (English)"
            value={supplierInfo.address.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setSupplierInfo((prev) => ({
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
            value={supplierInfo.address.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setSupplierInfo((prev) => ({
                ...prev,
                address: {
                  ...prev.address,
                  chinese: e.target.value,
                },
              }))
            }
          />
          {/* <AdditionalContactComponent
            info={supplierInfo}
            setInfo={setSupplierInfo}
          /> */}
          <div className="flex justify-end mt-5">
            <Button
              onClick={() => {
                handleAddSupplierButton(supplierInfo);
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

export default AddSupplierDialog;
