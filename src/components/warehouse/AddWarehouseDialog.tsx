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
import { Warehouse } from "../../../types/warehouse";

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

const AddWarehouseDialog = ({
  fetchWarehouses,
}: {
  fetchWarehouses: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [warehouseInfo, setWarehouseInfo] = useState({
    code: "",
    name: "",
    location: "",
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleAddWarehouseButton = async (warehouseInfo: Warehouse) => {
    try {
      const response = await fetch("/api/warehouse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(warehouseInfo),
      });
      if (response.ok) {
        const result = await response.json();
        console.log(result);
        toast({
          title: "Warehouse added successfully",
          description: `Warehouse "${result.warehouse.name}" has been added`,
        });
        setWarehouseInfo({
          code: "",
          name: "",
          location: "",
        });
        setIsOpen(false);
        fetchWarehouses();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to add warehouse",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to add warehouse",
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
          setWarehouseInfo({
            code: "",
            name: "",
            location: "",
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2" onClick={() => setIsOpen(true)}>
          <IoMdAdd className="text-lg" />
          Add New Warehouse
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Add Warehouse</DialogTitle>
        <div>
          <InputField
            label="Code*"
            value={warehouseInfo.code}
            type="text"
            disabled={false}
            onChange={(e) =>
              setWarehouseInfo({
                ...warehouseInfo,
                code: e.target.value,
              })
            }
          />
          <InputField
            label="Name"
            value={warehouseInfo.name}
            type="text"
            disabled={false}
            onChange={(e) =>
              setWarehouseInfo({
                ...warehouseInfo,
                name: e.target.value,
              })
            }
          />
          <InputField
            label="Location"
            value={warehouseInfo.location}
            type="text"
            disabled={false}
            onChange={(e) =>
              setWarehouseInfo({
                ...warehouseInfo,
                location: e.target.value,
              })
            }
          />
          <div className="flex justify-end mt-5">
            <Button
              onClick={() => {
                handleAddWarehouseButton(warehouseInfo);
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

export default AddWarehouseDialog;
