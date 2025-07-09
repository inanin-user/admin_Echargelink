import { useToast } from "@/hooks/use-toast";
import React, { useState } from "react";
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
import { Button } from "@/components/ui/button";
import { IoTrashOutline } from "react-icons/io5";

const DeletePageDialog = ({
  id,
  fetchSlider,
  
}: {
  id: string;
  fetchSlider: () => Promise<void>;
  
}) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const handleDeletePage = async () => {
    try {
      const response = await fetch("/api/slider", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        toast({
          title: "Page deleted successfully",
        });
        fetchSlider();
      } else {
        const errorData = await response.json();
        toast({
          title: "Error deleting page",
          description: errorData.message,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error deleting page:", err);
      toast({
        title: "Error deleting page",
        description: "An unknown error occurred",
        variant: "destructive",
      });
    }
  };
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button>
          <IoTrashOutline className="text-lg" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your page
            from the slider.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => handleDeletePage()}>
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeletePageDialog;
