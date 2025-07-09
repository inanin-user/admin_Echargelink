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

export function DemoteUserLevel({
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
  const isDemote =
    userLevel === 2 || (currentUserLevel === 1 && userLevel === 1);

  let demoteTitle = "";
  if (isDemote && userLevel === 1) {
    demoteTitle = "admin";
  } else if (isDemote && userLevel === 2) {
    demoteTitle = "user";
  }

  const description = `Are you sure you want to demote ${username} to ${demoteTitle}? This will reduce their access level.`;

  const handleLevelChange = async () => {
    try {
      const response = await fetch("/api/admin/user-level", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          action: "demote",
        }),
      });
      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Success",
          description: `User demoted successfully`,
        });
        fetchData(); // Fetch updated data
      } else {
        toast({
          title: "Error",
          description: data.message || `Failed to demote user`,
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
        {isDemote && (
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <TbUserDown className="text-xl" />
            <p className="ml-1">Demote to {demoteTitle}</p>
          </DropdownMenuItem>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Demote to {demoteTitle}</AlertDialogTitle>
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
