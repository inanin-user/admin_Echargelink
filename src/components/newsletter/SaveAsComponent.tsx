import React from "react";
import { RecipientType } from "../../../types/newsletter";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

const SaveAsComponent = ({
  recipients,
  subject,
  setSubject,
  content,
  saveAsOpen,
  setSaveAsOpen,
  setId,
}: {
  recipients: RecipientType;
  subject: string;
  setSubject: React.Dispatch<React.SetStateAction<string>>;
  content: string;
  saveAsOpen: boolean;
  setSaveAsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setId: React.Dispatch<React.SetStateAction<string | null>>;
}) => {
  const { toast } = useToast();
  const handleSaveAsButton = async () => {
    try {
      const response = await fetch("/api/newsletter/save-as", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipients,
          subject,
          content,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setId(result.id);
        toast({
          title: "Newsletter saved as draft.",
        });

        setSaveAsOpen(false);
      }
    } catch (error) {
      toast({
        title: "Error saving newsletter as draft",
        variant: "destructive",
      });
      console.error("Error saving newsletter as draft:", error);
    }
  };
  return (
    <Dialog open={saveAsOpen} onOpenChange={setSaveAsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save As</DialogTitle>
        </DialogHeader>
        <div className="mt-3">
          <label className="text-sm">Subject: </label>
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div className="flex justify-end mt-5">
          <Button
            onClick={() => {
              handleSaveAsButton()
            }}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SaveAsComponent;
