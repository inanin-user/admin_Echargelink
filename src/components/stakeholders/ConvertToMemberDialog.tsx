import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Stakeholder } from "../../../types/stakeholders";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { InputField } from "./AddStakeholderDialog";

export const ConvertToMemberDialog = ({
  stakeholderInfo,
  open,
  setOpen,
  onSuccess,
}: {
  stakeholderInfo: Stakeholder;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess: () => void;
}) => {
  const { toast } = useToast();
  const [password, setPassword] = useState("member123"); // Default password
  const [isConverting, setIsConverting] = useState(false);

  const handleConvertToMember = async () => {
    setIsConverting(true);
    try {
      const response = await fetch("/api/stakeholders/convert/member", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stakeholderId: stakeholderInfo._id,
          password: password,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        toast({ 
          title: "Success", 
          description: "Stakeholder converted to member successfully"
        });
        onSuccess();
        setOpen(false);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.message || "Failed to convert to member",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An error occurred while converting to member",
      });
      console.error("Error converting stakeholder to member:", error);
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogTitle>Convert to Member</DialogTitle>
        <div className="grid gap-4 py-4">
          <p>
            You are about to convert <strong>{stakeholderInfo.name.english}</strong> ({stakeholderInfo.email}) to a member.
          </p>
          
          {stakeholderInfo.email ? (
            <div>
              <p className="mb-2">Set a password for this member:</p>
              <InputField
                label="Password"
                value={password}
                type="text"
                disabled={isConverting}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="text-sm text-gray-500 mt-2">
                If left unchanged, the default password will be used.
              </p>
            </div>
          ) : (
            <p className="text-amber-600">
              This stakeholder does not have an email address and cannot be converted to a member.
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isConverting}>
            Cancel
          </Button>
          <Button 
            onClick={handleConvertToMember} 
            disabled={isConverting || !stakeholderInfo.email || !password}
          >
            {isConverting ? "Converting..." : "Convert to Member"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConvertToMemberDialog; 