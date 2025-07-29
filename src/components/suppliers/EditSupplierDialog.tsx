import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { Input } from "../ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { Supplier } from "../../../types/suppliers";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { IoIosArrowDown } from "react-icons/io";
import AdditionalContactComponent from "../AdditionalContactComponent";
import { IoAddOutline } from "react-icons/io5";
import { HiOutlineTrash } from "react-icons/hi";
import Image from "next/image";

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

const EditSupplierDropdownMenu = ({
  editableSupplierInfo,
  handleDeleteSupplier,
  handleConvertToCustomer,
}: {
  editableSupplierInfo: Supplier;
  handleDeleteSupplier: () => Promise<void>;
  handleConvertToCustomer: () => Promise<void>;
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
      title: "Delete supplier",
      description: `Are you sure you want to delete ${
        editableSupplierInfo.name.english || editableSupplierInfo.name.chinese
      }? This action cannot be undone.`,
      action: handleDeleteSupplier,
      actionTitle: "Delete",
      variant: "destructive",
    });
  };

  const openConvertToCustomerAlert = () => {
    setAlertConfig({
      isOpen: true,
      title: "Convert to Customer",
      description: `Are you sure you want to convert ${
        editableSupplierInfo.name.english || editableSupplierInfo.name.chinese
      } to a customer?`,
      action: handleConvertToCustomer,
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
            Delete supplier
          </DropdownMenuItem>
          <DropdownMenuItem
            className="px-4"
            onClick={openConvertToCustomerAlert}
          >
            Convert to customer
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

export const EditSupplierDialog = ({
  supplierInfo,
  setSupplierInfo,
  open,
  setOpen,
  fetchSuppliers,
}: {
  supplierInfo: Supplier;
  setSupplierInfo: React.Dispatch<React.SetStateAction<Supplier | null>>;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fetchSuppliers: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [editableSupplierInfo, setEditableSupplierInfo] =
    useState<Supplier>(supplierInfo);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const [supplierImage, setSupplierImage] = useState<{
    url: string;
    fileName: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update editableSupplierInfo whenever supplierInfo changes
  useEffect(() => {
    if (supplierInfo) {
      setEditableSupplierInfo(supplierInfo);
      if (supplierInfo.supplierImage) {
        setSupplierImage({
          url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/suppliers/${supplierInfo.supplierImage}`,
          fileName: supplierInfo.supplierImage,
        });
      } else {
        setSupplierImage(null);
      }
    }
  }, [supplierInfo]);

  const handleSaveSupplier = async () => {
    if (
      editableSupplierInfo.name.english === "" &&
      editableSupplierInfo.name.chinese === ""
    ) {
      toast({ title: "Name is required" });
      return;
    }
    try {
      const response = await fetch("/api/suppliers", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: supplierInfo?.email,
          name: editableSupplierInfo?.name,
          phoneNumber: editableSupplierInfo?.phoneNumber,
          address: editableSupplierInfo?.address,
          additionalContact: editableSupplierInfo?.additionalContact,
          supplierImage: supplierImage?.fileName,
        }),
      });

      if (response.ok) {
        const updatedSupplier = await response.json();
        if (supplierImage) {
          await fetch(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/suppliers/image`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tempFileName: supplierImage.fileName,
                supplierId: updatedSupplier._id,
              }),
            }
          );
        }
        setSupplierInfo(updatedSupplier);
        setEditableSupplierInfo({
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
        fetchSuppliers();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to edit supplier",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving supplier:", error);
    }
  };

  const handleDeleteSupplier = async () => {
    try {
      const response = await fetch("api/suppliers", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: editableSupplierInfo.email,
        }),
      });

      if (response.ok) {
        setSupplierInfo(null);
        setOpen(false);
        fetchSuppliers();
        setIsAlertOpen(true);
        toast({ title: "Supplier deleted successfully" });
      }
    } catch (error) {
      console.error("Error deleting supplier:", error);
    }
  };

  const handleConvertToCustomer = async () => {
    const response = await fetch("api/suppliers/convert/customer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: editableSupplierInfo.email,
      }),
    });

    const data = await response.json();
    if (response.ok) {
      toast({ title: "Supplier converted to customer successfully" });
      setSupplierInfo(null);
      setOpen(false);
      fetchSuppliers();
    } else if (response.status === 409) {
      toast({
        variant: "destructive",
        title: "Error",
        description: data.message || "Customer already exists",
      });
    } else {
      throw new Error(data.message || "Failed to convert supplier");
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
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/suppliers/image`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setSupplierImage({ url: data.imageUrl, fileName: data.fileName }); // Use fileName instead of tempFileName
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

      await fetch(
        `/api/suppliers/image?fileName=${encodeURIComponent(
          supplierImage.fileName
        )}`,
        {
          method: "DELETE",
        }
      );

      setSupplierImage(null);
      fetchSuppliers();

      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="px-2">
        <DialogTitle className="px-2">
          {supplierInfo.name.english || supplierInfo.name.chinese}
        </DialogTitle>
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
        <div>
          <div className="max-h-[60vh] overflow-y-auto px-2">
            <InputField
              label="Name (English) *"
              value={
                editableSupplierInfo
                  ? editableSupplierInfo.name.english
                  : supplierInfo.name.english
              }
              disabled={false}
              type="text"
              onChange={(e) =>
                setEditableSupplierInfo((prev) => ({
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
                editableSupplierInfo
                  ? editableSupplierInfo.name.chinese
                  : supplierInfo.name.chinese
              }
              disabled={false}
              type="text"
              onChange={(e) =>
                setEditableSupplierInfo((prev) => ({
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
              value={supplierInfo.email}
              type="text"
              disabled={true}
              onChange={() => {}}
            />
            <InputField
              label="Phone"
              value={
                editableSupplierInfo
                  ? editableSupplierInfo.phoneNumber
                  : supplierInfo.phoneNumber
              }
              type="tel"
              disabled={false}
              onChange={(e) =>
                setEditableSupplierInfo({
                  ...editableSupplierInfo,
                  phoneNumber: e.target.value,
                })
              }
            />
            <InputField
              label="Address (English)"
              value={
                editableSupplierInfo
                  ? editableSupplierInfo.address.english
                  : supplierInfo.address.english
              }
              type="text"
              disabled={false}
              onChange={(e) =>
                setEditableSupplierInfo((prev) => ({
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
                editableSupplierInfo
                  ? editableSupplierInfo.address.chinese
                  : supplierInfo.address.chinese
              }
              type="text"
              disabled={false}
              onChange={(e) =>
                setEditableSupplierInfo((prev) => ({
                  ...prev,
                  address: {
                    ...prev.address,
                    chinese: e.target.value,
                  },
                }))
              }
            />
            {/* <AdditionalContactComponent
              info={editableSupplierInfo}
              setInfo={setEditableSupplierInfo}
            /> */}
          </div>
          <div className="flex justify-between mt-5">
            <EditSupplierDropdownMenu
              editableSupplierInfo={editableSupplierInfo}
              handleDeleteSupplier={handleDeleteSupplier}
              handleConvertToCustomer={handleConvertToCustomer}
            />
            <Button onClick={handleSaveSupplier}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditSupplierDialog;
