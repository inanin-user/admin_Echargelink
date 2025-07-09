import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { MdOutlineCreateNewFolder } from "react-icons/md";
import { Input } from "../ui/input";
import { useToast } from "@/hooks/use-toast";

const CreateFolderComponent = ({
  filePath,
  fetchFiles,
}: {
  filePath: string;
  fetchFiles: () => Promise<void>;
}) => {
  const [open, setIsOpen] = useState(false);
  const [folderName, setFolderName] = useState("New Folder");
  const { toast } = useToast();

  useEffect(() => {
    setFolderName("New Folder");
  }, [open]);

  const handleCreateFolderButton = async () => {
    try {
      const response = await fetch("/api/filesystem/create-folder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          path: filePath,
          name: folderName,
        }),
      });
  
      const data = await response.json();
  
      if (response.ok) {
        await fetchFiles();
        toast({
          title: "Folder created successfully",
          description: data.folderName !== folderName 
            ? `Folder created as "${data.folderName}"`
            : `Folder "${folderName}" has been created`,
        });
        setIsOpen(false);
      } else {
        throw new Error(data.error || "Failed to create folder");
      }
    } catch (err) {
      console.error("Error creating folder:", err);
      toast({
        title: "Error creating folder",
        description: "Failed to create folder",
        variant: "destructive",
      });
    }
  };
  return (
    <Dialog open={open} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <MdOutlineCreateNewFolder className="text-xl" />
          Create Folder
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Create Folder</DialogTitle>
        <Input
          value={folderName}
          onChange={(e) => setFolderName(e.target.value)}
        />

        <div className="flex justify-end gap-3">
          <Button onClick={() => setIsOpen(false)} variant="outline">
            Cancel
          </Button>
          <Button onClick={() => handleCreateFolderButton()}>Create</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateFolderComponent;
