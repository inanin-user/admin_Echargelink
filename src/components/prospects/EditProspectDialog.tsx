import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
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
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { Prospect } from "../../../types/prospects";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { IoIosArrowDown } from "react-icons/io";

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

const EditProspectDropdownMenu = ({
  editableProspectInfo,
  handleDeleteProspect,
  handleConvertToCustomer,
  handleConvertToSupplier,
}: {
  editableProspectInfo: Prospect;
  handleDeleteProspect: () => Promise<void>;
  handleConvertToCustomer: () => Promise<void>;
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
      title: "Delete prospect",
      description: `Are you sure you want to delete ${
        editableProspectInfo.name.english || editableProspectInfo.name.chinese
      }? This action cannot be undone.`,
      action: handleDeleteProspect,
      actionTitle: "Delete",
      variant: "destructive",
    });
  };
  const openConvertToCustomerAlert = () => {
    setAlertConfig({
      isOpen: true,
      title: "Convert to Customer",
      description: `Are you sure you want to convert ${
        editableProspectInfo.name.english || editableProspectInfo.name.chinese
      } to a customer?`,
      action: handleConvertToCustomer,
      actionTitle: "Convert",
    });
  };
  const openConvertToSupplierAlert = () => {
    setAlertConfig({
      isOpen: true,
      title: "Convert to Supplier",
      description: `Are you sure you want to convert ${
        editableProspectInfo.name.english || editableProspectInfo.name.chinese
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
            Delete prospect
          </DropdownMenuItem>
          <DropdownMenuItem
            className="px-4"
            onClick={openConvertToCustomerAlert}
          >
            Convert to customer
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

export const EditProspectDialog = ({
  prospectInfo,
  setProspectInfo,
  open,
  setOpen,
  fetchProspects,
}: {
  prospectInfo: Prospect;
  setProspectInfo: React.Dispatch<React.SetStateAction<Prospect | null>>;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fetchProspects: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [editableProspectInfo, setEditableProspectInfo] =
    useState<Prospect>(prospectInfo);

  // Update editableProspectInfo whenever prospectInfo changes
  useEffect(() => {
    if (prospectInfo) {
      setEditableProspectInfo(prospectInfo);
    }
  }, [prospectInfo]);

  const handleSaveProspect = async () => {
    if (
      editableProspectInfo.name.english === "" &&
      editableProspectInfo.name.chinese === ""
    ) {
      toast({ title: "Name is required" });
    }
    try {
      const response = await fetch("/api/prospects", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: prospectInfo?.email,
          name: editableProspectInfo?.name,
          phoneNumber: editableProspectInfo?.phoneNumber,
          address: editableProspectInfo?.address,
        }),
      });

      if (response.ok) {
        const updatedProspect = await response.json();
        setProspectInfo(updatedProspect);
        setEditableProspectInfo({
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
        });
        setOpen(false);
        fetchProspects();
      } else {
        console.error("Failed to update prospect:", await response.json());
      }
    } catch (error) {
      console.error("Error saving prospect:", error);
    }
  };

  const handleDeleteProspect = async () => {
    try {
      const response = await fetch("api/prospects", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: editableProspectInfo.email,
        }),
      });

      if (response.ok) {
        setProspectInfo(null);
        setOpen(false);
        fetchProspects();
        toast({ title: "Prospect deleted successfully" });
      }
    } catch (error) {
      console.error("Error deleting prospect:", error);
    }
  };

  const handleConvertToCustomer = async () => {
    const response = await fetch("api/prospects/convert/customer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: editableProspectInfo.email,
      }),
    });

    const data = await response.json();
    if (response.ok) {
      toast({ title: "Prospect converted to customer successfully" });
      setProspectInfo(null);
      setOpen(false);
      fetchProspects();
    } else if (response.status === 409) {
      toast({
        variant: "destructive",
        title: "Error",
        description: data.message || "Customer already exists",
      });
    } else {
      throw new Error(data.message || "Failed to convert prospect");
    }
  };

  const handleConvertToSupplier = async () => {
    const response = await fetch("api/prospects/convert/supplier", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: editableProspectInfo.email,
      }),
    });

    const data = await response.json();
    if (response.ok) {
      toast({ title: "Prospect converted to supplier successfully" });
      setProspectInfo(null);
      setOpen(false);
      fetchProspects();
    } else if (response.status === 409) {
      toast({
        variant: "destructive",
        title: "Error",
        description: data.message || "Supplier already exists",
      });
    } else {
      throw new Error(data.message || "Failed to convert prospect");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle>
          {prospectInfo.name.english || prospectInfo.name.chinese}
        </DialogTitle>
        <div>
          <InputField
            label="Name (English) *"
            value={
              editableProspectInfo
                ? editableProspectInfo.name.english
                : prospectInfo.name.english
            }
            disabled={false}
            type="text"
            onChange={(e) =>
              setEditableProspectInfo((prev) => ({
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
              editableProspectInfo
                ? editableProspectInfo.name.chinese
                : prospectInfo.name.chinese
            }
            disabled={false}
            type="text"
            onChange={(e) =>
              setEditableProspectInfo((prev) => ({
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
            value={prospectInfo.email}
            type="text"
            disabled={true}
            onChange={() => {}}
          />
          <InputField
            label="Phone"
            value={
              editableProspectInfo
                ? editableProspectInfo.phoneNumber
                : prospectInfo.phoneNumber
            }
            type="tel"
            disabled={false}
            onChange={(e) =>
              setEditableProspectInfo({
                ...editableProspectInfo,
                phoneNumber: e.target.value,
              })
            }
          />
          <InputField
            label="Address (English)"
            value={
              editableProspectInfo
                ? editableProspectInfo.address.english
                : prospectInfo.address.english
            }
            type="text"
            disabled={false}
            onChange={(e) =>
              setEditableProspectInfo((prev) => ({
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
              editableProspectInfo
                ? editableProspectInfo.address.chinese
                : prospectInfo.address.chinese
            }
            type="text"
            disabled={false}
            onChange={(e) =>
              setEditableProspectInfo((prev) => ({
                ...prev,
                address: {
                  ...prev.address,
                  chinese: e.target.value,
                },
              }))
            }
          />
          <div className="flex justify-between mt-5">
            <EditProspectDropdownMenu
              editableProspectInfo={editableProspectInfo}
              handleDeleteProspect={handleDeleteProspect}
              handleConvertToCustomer={handleConvertToCustomer}
              handleConvertToSupplier={handleConvertToSupplier}
            />
            <Button onClick={handleSaveProspect}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditProspectDialog;
