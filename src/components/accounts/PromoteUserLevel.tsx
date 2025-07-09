import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TbUserUp, TbUserDown } from "react-icons/tb";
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
import { useToast } from "@/hooks/use-toast";

export function PromoteUserLevel({
  id,
  username,
  userLevel,
  fetchData,
  currentUserLevel,
}: {
  id: string;
  username: string;
  userLevel: number;
  fetchData: () => Promise<void>;
  currentUserLevel: number;
}) {
  const { toast } = useToast();
  const isPromote =
    userLevel === 3 || (currentUserLevel === 1 && userLevel === 2);

  let promoteTitle = "";
  if (isPromote && userLevel === 3) {
    promoteTitle += "admin";
  } else if (isPromote && userLevel === 2) {
    promoteTitle += "super admin";
  }

  const description = `Are you sure you want to promote ${username} to ${promoteTitle}? This will grant additional privileges.`;

  const handleLevelChange = async () => {
    try {
      const response = await fetch("/api/admin/user-level", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          action: "promote",
        }),
      });
      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Success",
          description: `User promoted successfully`,
        });
        fetchData(); // Fetch updated data
      } else {
        toast({
          title: "Error",
          description: data.message || `Failed to promote user`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {isPromote && (
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <TbUserUp className="text-xl" />
            <p className="ml-1">Promote to {promoteTitle}</p>
          </DropdownMenuItem>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Promote to {promoteTitle}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-opacity-0">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleLevelChange}>
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
