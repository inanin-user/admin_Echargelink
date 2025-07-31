import React, { useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { LuTrash } from "react-icons/lu";
import { IoMdAdd } from "react-icons/io";

const StakeholderTypeManager = ({
  open,
  setOpen,
  stakeholderTypes,
  fetchStakeholderTypes,
  fetchStakeholders,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  stakeholderTypes: string[];
  fetchStakeholderTypes: () => Promise<void>;
  fetchStakeholders: (type?: string) => Promise<void>;
}) => {
  const { toast } = useToast();
  const [newType, setNewType] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddType = async () => {
    if (!newType.trim()) {
      toast({
        title: "Type name required",
        description: "Please enter a name for the new stakeholder type.",
        variant: "destructive",
      });
      return;
    }

    if (stakeholderTypes.includes(newType.toLowerCase())) {
      toast({
        title: "Type already exists",
        description: "This stakeholder type already exists.",
        variant: "destructive",
      });
      return;
    }

    setIsAdding(true);
    try {
      const response = await fetch("/api/stakeholder-types", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: newType.toLowerCase() }),
      });

      if (response.ok) {
        toast({
          title: "Type added",
          description: `Stakeholder type "${newType}" has been added.`,
        });
        setNewType("");
        fetchStakeholderTypes();
        fetchStakeholders();
      } else {
        const errorData = await response.json();
        toast({
          title: "Failed to add type",
          description: errorData.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while adding the stakeholder type.",
        variant: "destructive",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteType = async (type: string) => {
    if (
      confirm(`Are you sure you want to delete the "${type}" stakeholder type?`)
    ) {
      try {
        const response = await fetch(`/api/stakeholder-types/${type}`, {
          method: "DELETE",
        });

        if (response.ok) {
          toast({
            title: "Type deleted",
            description: `Stakeholder type "${type}" has been deleted.`,
          });
          fetchStakeholderTypes();
        } else {
          const errorData = await response.json();
          toast({
            title: "Failed to delete type",
            description: errorData.message || "An unknown error occurred.",
            variant: "destructive",
          });
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "An error occurred while deleting the stakeholder type.",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="px-4 sm:max-w-[425px]">
        <DialogTitle>Manage Stakeholder Types</DialogTitle>

        <div className="space-y-4 mt-2">
          <div className="flex flex-col space-y-2">
            {stakeholderTypes.map((type) => (
              <div
                key={type}
                className="flex justify-between items-center p-2 border rounded-md"
              >
                <span className="capitalize">{type}</span>
                {type !== "customer" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteType(type)}
                  >
                    <LuTrash className="h-4 w-4 text-red-500" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Input
              placeholder="New stakeholder type..."
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
            />
            <Button
              onClick={handleAddType}
              disabled={isAdding || !newType.trim()}
              className="whitespace-nowrap"
            >
              <IoMdAdd className="mr-1" />
              Add Type
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StakeholderTypeManager;
