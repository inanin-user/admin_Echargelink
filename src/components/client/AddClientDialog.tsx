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
import { Client } from "../../../types/client";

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

const AddClientDialog = ({
  fetchClients,
}: {
  fetchClients: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [clientInfo, setClientInfo] = useState({
    name: "",
    useWarehouseInventory: false
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleAddClientButton = async (clientInfo: Client) => {
    try {
      const response = await fetch("/api/client", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(clientInfo),
      });
      if (response.ok) {
        const result = await response.json();
        console.log(result);
        toast({
          title: "Client added successfully",
          description: `Client "${result.client.name}" has been added`,
        });
        setClientInfo({
          name: "",
          useWarehouseInventory: false
        });
        setIsOpen(false);
        fetchClients();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to add client",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to add client",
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
          setClientInfo({
            name: "",
            useWarehouseInventory: false,
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2" onClick={() => setIsOpen(true)}>
          <IoMdAdd className="text-lg" />
          Add New Client
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Add Client</DialogTitle>
        <div>
          <InputField
            label="Name"
            value={clientInfo.name}
            type="text"
            disabled={false}
            onChange={(e) =>
              setClientInfo({
                ...clientInfo,
                name: e.target.value,
              })
            }
          />

          <div className="flex justify-end mt-5">
            <Button
              onClick={() => {
                handleAddClientButton(clientInfo);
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

export default AddClientDialog;
