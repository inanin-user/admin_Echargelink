import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button, buttonVariants } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { Customer } from "../../../types/customers";
import { Input } from "../ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { IoIosArrowDown, IoMdAdd } from "react-icons/io";
import { cn } from "@/lib/utils";
import { IoAddOutline, IoTrashOutline } from "react-icons/io5";
import AdditionalContactComponent from "../AdditionalContactComponent";
import Image from "next/image";
import { HiOutlineTrash } from "react-icons/hi";

interface AlertDialogComponentProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionButton: {
    title: string;
    variant?: "default" | "destructive" | "outline";
    onClick: () => Promise<void> | void;
  };
}

const InputField = ({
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

export const AlertDialogComponent = ({
  isOpen,
  onOpenChange,
  title,
  description,
  actionButton,
}: AlertDialogComponentProps) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => onOpenChange(false)}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className={cn(
              buttonVariants({ variant: actionButton.variant || "default" })
            )}
            onClick={actionButton.onClick}
          >
            {actionButton.title}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const EditCustomerDropdownMenu = ({
  editableCustomerInfo,
  handleDeleteCustomer,
  handleConvertToSupplier,
}: {
  editableCustomerInfo: Customer;
  handleDeleteCustomer: () => Promise<void>;
  handleConvertToSupplier: () => Promise<void>;
}) => {
  const [alertConfig, setAlertConfig] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    action: () => Promise<void> | void;
    actionTitle: string;
    variant?: "default" | "destructive" | "outline";
  } | null>(null);
  const closeAlert = () => setAlertConfig(null);

  const openDeleteAlert = () => {
    setAlertConfig({
      isOpen: true,
      title: "Delete customer",
      description: `Are you sure you want to delete ${
        editableCustomerInfo.name.english || editableCustomerInfo.name.chinese
      }? This action cannot be undone.`,
      action: handleDeleteCustomer,
      actionTitle: "Delete",
      variant: "destructive",
    });
  };

  const openConvertToSupplierAlert = () => {
    setAlertConfig({
      isOpen: true,
      title: "Convert to Supplier",
      description: `Are you sure you want to convert ${
        editableCustomerInfo.name.english || editableCustomerInfo.name.chinese
      } to a supplier?`,
      action: handleConvertToSupplier,
      actionTitle: "Convert",
    });
  };
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2">
            Options
            <IoIosArrowDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="ml-[54px]">
          <DropdownMenuItem
            className="px-4 text-red-500 focus:text-red-500"
            onClick={openDeleteAlert}
          >
            Delete customer
          </DropdownMenuItem>
          <DropdownMenuItem
            className="px-4"
            onClick={openConvertToSupplierAlert}
          >
            Convert to supplier
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {alertConfig && (
        <AlertDialogComponent
          isOpen={alertConfig.isOpen}
          onOpenChange={(isOpen) => !isOpen && closeAlert()}
          title={alertConfig.title}
          description={alertConfig.description}
          actionButton={{
            title: alertConfig.actionTitle,
            variant: alertConfig.variant,
            onClick: alertConfig.action,
          }}
        />
      )}
    </>
  );
};

export const EditCustomerDialog = ({
  customerInfo,
  setCustomerInfo,
  open,
  setOpen,
  fetchCustomers,
}: {
  customerInfo: Customer;
  setCustomerInfo: React.Dispatch<React.SetStateAction<Customer | null>>;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fetchCustomers: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [editableCustomerInfo, setEditableCustomerInfo] =
    useState<Customer>(customerInfo);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const [customerImage, setCustomerImage] = useState<{
    url: string;
    fileName: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update editableCustomerInfo whenever customerInfo changes
  useEffect(() => {
    if (customerInfo) {
      setEditableCustomerInfo(customerInfo);
      if (customerInfo.customerImage) {
        setCustomerImage({
          url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/customers/${customerInfo.customerImage}`,
          fileName: customerInfo.customerImage,
        });
      } else {
        setCustomerImage(null);
      }
    }
  }, [customerInfo]);

  const handleSaveCustomer = async () => {
    if (
      editableCustomerInfo.name.english.trim() === "" &&
      editableCustomerInfo.name.chinese.trim() === ""
    ) {
      toast({ title: "Name is required" });
      return;
    }
    try {
      const response = await fetch("/api/orders/customers/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: customerInfo?.email,
          name: editableCustomerInfo?.name,
          phoneNumber: editableCustomerInfo?.phoneNumber,
          address: editableCustomerInfo?.address,
          additionalContact: editableCustomerInfo?.additionalContact,
          customerImage: customerImage?.fileName,
        }),
      });

      if (response.ok) {
        const updatedCustomer = await response.json();
        console.log(updatedCustomer);
        if (customerImage) {
          await fetch(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/customers/image`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tempFileName: customerImage.fileName,
                customerId: updatedCustomer._id,
              }),
            }
          );
        }
        setCustomerInfo(updatedCustomer);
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
        });
        setOpen(false);
        fetchCustomers();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to edit customer",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving customer:", error);
    }
  };

  const handleDeleteCustomer = async () => {
    try {
      const response = await fetch("api/customers", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: editableCustomerInfo.email,
        }),
      });

      if (response.ok) {
        setCustomerInfo(null);
        setOpen(false);
        fetchCustomers();
        setIsAlertOpen(true);
        toast({ title: "Customer deleted successfully" });
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
    }
  };

  const handleConvertToSupplier = async () => {
    const response = await fetch("api/customers/convert/supplier", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: editableCustomerInfo.email,
      }),
    });

    const data = await response.json();
    if (response.ok) {
      toast({ title: "Customer converted to supplier successfully" });
      setCustomerInfo(null);
      setOpen(false);
      fetchCustomers();
    } else if (response.status === 409) {
      toast({
        variant: "destructive",
        title: "Error",
        description: data.message || "Supplier already exists",
      });
    } else {
      throw new Error(data.message || "Failed to convert customer");
    }
  };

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
          setCustomerImage({ url: data.imageUrl, fileName: data.fileName }); // Use fileName instead of tempFileName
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

      await fetch(
        `/api/customers/image?fileName=${encodeURIComponent(
          customerImage.fileName
        )}`,
        {
          method: "DELETE",
        }
      );

      setCustomerImage(null);
      fetchCustomers();

      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="px-2">
        <DialogTitle className="px-2">
          {customerInfo.name.english || customerInfo.name.chinese}
        </DialogTitle>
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
          <InputField
            label="Name (English) *"
            value={
              editableCustomerInfo
                ? editableCustomerInfo.name.english
                : customerInfo.name.english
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
                : customerInfo.name.chinese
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
            label="Email *"
            value={customerInfo.email}
            type="text"
            disabled={true}
            onChange={() => {}}
          />
          <InputField
            label="Phone"
            value={
              editableCustomerInfo
                ? editableCustomerInfo.phoneNumber
                : customerInfo.phoneNumber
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
                : customerInfo.address.english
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
                : customerInfo.address.chinese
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
          {/* <AdditionalContactComponent
            info={editableCustomerInfo}
            setInfo={setEditableCustomerInfo}
          /> */}
        </div>
        <div className="flex justify-between mt-5">
          <EditCustomerDropdownMenu
            editableCustomerInfo={editableCustomerInfo}
            handleDeleteCustomer={handleDeleteCustomer}
            handleConvertToSupplier={handleConvertToSupplier}
          />
          <Button onClick={handleSaveCustomer}>Save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditCustomerDialog;
