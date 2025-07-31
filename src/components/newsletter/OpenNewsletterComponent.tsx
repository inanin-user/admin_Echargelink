import { useToast } from "@/hooks/use-toast";
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

import { Button } from "../ui/button";
import { Newsletter } from "../../../types/newsletter";
import { IoTrashOutline } from "react-icons/io5";

const DeleteAlertDialog = ({
  deleteAlertOpen,
  setDeleteAlertOpen,
  newsletter,
  fetchNewsletterRecords,
  setOpenDialogOpen,
  currentOpenId,
  setCurrentOpenId,
}: {
  deleteAlertOpen: boolean;
  setDeleteAlertOpen: React.Dispatch<React.SetStateAction<boolean>>;
  newsletter: Newsletter;
  fetchNewsletterRecords: () => Promise<void>;
  setOpenDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  currentOpenId: string | null;
  setCurrentOpenId: React.Dispatch<React.SetStateAction<string | null>>;
}) => {
  const { toast } = useToast();
  const handleDeleteButton = async (id: string) => {
    try {
      const response = await fetch(`/api/newsletter/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        setDeleteAlertOpen(false);
        toast({
          title: "Newsletter deleted successfully",
          description: "The newsletter has been deleted successfully.",
        });
        fetchNewsletterRecords();
        setOpenDialogOpen(false);
        if (id === currentOpenId) {
          setCurrentOpenId(null);
        }
      } else {
        toast({
          title: "Failed to delete newsletter",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Failed to delete newsletter:", err);
      toast({
        title: "Failed to delete newsletter",
        variant: "destructive",
      });
    }
  };

  return (
    <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete "
            {newsletter.subject || "no subject"}".
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => handleDeleteButton(newsletter._id)}>
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
const OpenNewsletterComponent = ({
  setContent,
  setSubject,
  setId,
  openDialogOpen,
  setOpenDialogOpen,
  id,
  setRecipientStatus,
  setRecipients,
}: {
  setContent: React.Dispatch<React.SetStateAction<string>>;
  setSubject: React.Dispatch<React.SetStateAction<string>>;
  setId: React.Dispatch<React.SetStateAction<string | null>>;
  openDialogOpen: boolean;
  setOpenDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  id: string | null;
  setRecipientStatus: React.Dispatch<React.SetStateAction<string>>;
  setRecipients: React.Dispatch<React.SetStateAction<string[]>>;
}) => {
  const { toast } = useToast();
  const [newsletterList, setNewsletterList] = useState([]);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);

  console.log(newsletterList);

  const fetchNewsletterRecords = async () => {
    try {
      const response = await fetch(`/api/newsletter/records`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const { newsletters } = await response.json();
        setNewsletterList(newsletters);
      } else {
        console.error("Failed to fetch newsletter records");
        toast({
          title: "Error",
          description: "Failed to fetch newsletter records",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching newsletter records:", error);
      toast({
        title: "Error",
        description: "Failed to fetch newsletter records",
        variant: "destructive",
      });
    }
  };

  const fetchIndividualNewsletter = async (id: string) => {
    try {
      const response = await fetch(`/api/newsletter/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        const { newsletter } = await response.json();
        setContent(newsletter.content);
        setSubject(newsletter.subject);
        setId(newsletter._id);
        setOpenDialogOpen(false);

        setRecipients(newsletter.recipients);

        if (newsletter.selectedTypes.length > 0) {
          setRecipientStatus("all");
        } else {
          setRecipientStatus("custom");
        }
      }
    } catch (err) {
      console.error("Failed to fetch individual newsletter:", err);
      toast({
        title: "Error",
        description: "Failed to fetch individual newsletter",
        variant: "destructive",
      });
    }
  };

  const formatTime = (timestamp: string) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isThisYear = date.getFullYear() === now.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (isThisYear) {
      return date.toLocaleDateString([], { month: "short", day: "numeric" });
    } else {
      return date.toLocaleDateString([], {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
  };

  useEffect(() => {
    fetchNewsletterRecords();
  }, [openDialogOpen]);

  return (
    <Dialog open={openDialogOpen} onOpenChange={setOpenDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Open Newsletter</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto flex flex-col border-l border-t border-r rounded-lg border-gray-300">
          {newsletterList.map((newsletter: Newsletter) => {
            return (
              <>
                <Button
                  variant="outline"
                  className="rounded-none border-none"
                  onClick={() => fetchIndividualNewsletter(newsletter._id)}
                >
                  <div className="w-full flex justify-between items-center">
                    <p>{newsletter.subject || "(no subject)"}</p>
                    <div className="flex gap-2 items-center">
                      <p>{formatTime(newsletter.createdAt)}</p>
                      <div
                        className="hover:text-red-500 cursor-pointer text-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteAlertOpen(true);
                        }}
                      >
                        <IoTrashOutline />
                      </div>
                    </div>
                  </div>
                </Button>
                <hr />
                <DeleteAlertDialog
                  deleteAlertOpen={deleteAlertOpen}
                  setDeleteAlertOpen={setDeleteAlertOpen}
                  newsletter={newsletter}
                  fetchNewsletterRecords={fetchNewsletterRecords}
                  setOpenDialogOpen={setOpenDialogOpen}
                  currentOpenId={id}
                  setCurrentOpenId={setId}
                />
              </>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OpenNewsletterComponent;
