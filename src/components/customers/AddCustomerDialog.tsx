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
import CustomerCombobox from "./CustomerCombobox";
import { Customer } from "../../../types/customers";
import { LuTrash } from "react-icons/lu";
import { FaUserCircle } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { IoAddOutline, IoTrashOutline } from "react-icons/io5";
import AdditionalContactComponent from "../AdditionalContactComponent";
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

const AddCustomerDialog = ({
  fetchCustomers,
}: {
  fetchCustomers: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [customerInfo, setCustomerInfo] = useState<Customer>({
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
  const [customerImage, setCustomerImage] = useState<{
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
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/customers/image`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setCustomerImage({ url: data.imageUrl, fileName: data.fileName });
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
      customerImage &&
      confirm("Are you sure you want to delete this image?")
    ) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/customers/image?fileName=${encodeURIComponent(
            customerImage.fileName
          )}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          setCustomerImage(null);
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

  const handleAddCustomerButton = async (customerInfo: Customer) => {
    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...customerInfo,
          tempImageFileName: customerImage?.fileName,
        }),
      });
      if (response.ok) {
        const result = await response.json();
        if (customerImage) {
          await fetch(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/customers/image`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tempFileName: customerImage.fileName,
                customerId: result.customer._id,
              }),
            }
          );
        }
        console.log(result);
        toast({
          title: "Customer added successfully",
          description: `Customer "${result.customer.name.english}" has been added`,
        });
        setCustomerInfo({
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
        setCustomerImage(null);
        fetchCustomers();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to add customer",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to add customer",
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
          // Reset customerInfo when the dialog is closed
          setCustomerInfo({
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
          Add New Customer
        </Button>
      </DialogTrigger>
      <DialogContent className="px-2">
        <DialogTitle className="px-2">Add Customer</DialogTitle>
        <div className="p-2 rounded-sm flex justify-center">
          {customerImage ? (
            <div className="w-[150px] h-[170px] relative border-gray-400 py-2 rounded-sm border border-dashed">
              <Image
                src={customerImage.url}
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
          {customerInfo.email === "" ? (
            <CustomerCombobox setCustomerInfo={setCustomerInfo} />
          ) : (
            <div className="flex justify-between items-center">
              <div className="flex gap-3">
                <div className="flex items-center">
                  <FaUserCircle className="text-4xl" />
                </div>
                <div>
                  <p className="font-semibold">
                    {customerInfo.name.english || customerInfo.name.chinese}
                  </p>
                  <p className="text-xs text-gray-500">
                    {customerInfo.email}
                    {customerInfo.phoneNumber &&
                      `, ${customerInfo.phoneNumber}`}
                  </p>
                </div>
              </div>
              <div
                className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                onClick={() =>
                  setCustomerInfo({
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
                    additionalContact: [],
                  })
                }
              >
                <LuTrash />
              </div>
            </div>
          )}
          <InputField
            label="Email *"
            value={customerInfo.email}
            type="text"
            disabled={false}
            onChange={(e) =>
              setCustomerInfo({
                ...customerInfo,
                email: e.target.value,
              })
            }
          />
          <InputField
            label="Name (English) *"
            value={customerInfo.name.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setCustomerInfo((prev) => ({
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
            value={customerInfo.name.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setCustomerInfo((prev) => ({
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
            value={customerInfo.phoneNumber}
            type="tel"
            disabled={false}
            onChange={(e) =>
              setCustomerInfo({
                ...customerInfo,
                phoneNumber: e.target.value,
              })
            }
          />
          <InputField
            label="Address (English)"
            value={customerInfo.address.english}
            disabled={false}
            type="text"
            onChange={(e) =>
              setCustomerInfo((prev) => ({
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
            value={customerInfo.address.chinese}
            disabled={false}
            type="text"
            onChange={(e) =>
              setCustomerInfo((prev) => ({
                ...prev,
                address: {
                  ...prev.address,
                  chinese: e.target.value,
                },
              }))
            }
          />
          {/* <AdditionalContactComponent
            info={customerInfo}
            setInfo={setCustomerInfo}
          /> */}
        </div>
        <div className="flex justify-end mt-5">
          <Button
            onClick={() => {
              handleAddCustomerButton(customerInfo);
            }}
          >
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddCustomerDialog;
