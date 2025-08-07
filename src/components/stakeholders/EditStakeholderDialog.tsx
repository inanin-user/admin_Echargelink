import React, { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Stakeholder } from "../../../types/stakeholders";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { InputField } from "./AddStakeholderDialog";
import AdditionalContactComponent from "../AdditionalContactComponent";
import Image from "next/image";
import { HiOutlineTrash } from "react-icons/hi";
import { IoAddOutline } from "react-icons/io5";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import ConvertToMemberDialog from "./ConvertToMemberDialog";

export const EditStakeholderDialog = ({
  stakeholderInfo,
  setStakeholderInfo,
  open,
  setOpen,
  fetchStakeholders,
  stakeholderTypes,
}: {
  stakeholderInfo: Stakeholder;
  setStakeholderInfo: (stakeholder: Stakeholder | null) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  fetchStakeholders: () => Promise<void>;
  stakeholderTypes: string[];
}) => {
  const { toast } = useToast();
  const [editedStakeholder, setEditedStakeholder] = useState<Stakeholder>({
    ...stakeholderInfo,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stakeholderImage, setStakeholderImage] = useState<{
    url: string;
    fileName: string;
  } | null>(
    stakeholderInfo.image
      ? {
          url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/stakeholders/${stakeholderInfo.image}`,
          fileName: stakeholderInfo.image,
        }
      : null
  );
  const [isUserExistsChecking, setIsUserExistsChecking] = useState(false);
  const [userExists, setUserExists] = useState(false);
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      setIsLoading(true);
      const file = event.target.files[0];

      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setStakeholderImage({ url: data.imageUrl, fileName: data.fileName });
        } else {
          console.error("Error uploading image");
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
      setIsLoading(false);
    }
  };

  const handleDeleteImage = async () => {
    if (
      stakeholderImage &&
      confirm("Are you sure you want to delete this image?")
    ) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/stakeholders/image?fileName=${encodeURIComponent(
            stakeholderImage.fileName
          )}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          setStakeholderImage(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        } else {
          console.error("Error deleting image");
        }
      } catch (error) {
        console.error("Error deleting image:", error);
      }
      setIsLoading(false);
    }
  };

  const handleSaveStakeholder = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/stakeholders/${editedStakeholder._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...editedStakeholder,
            // tempImageFileName: stakeholderImage?.fileName,
            image: stakeholderImage?.fileName,
          }),
        }
      );

      if (response.ok) {
        const result = await response.json();

        if (
          stakeholderImage &&
          stakeholderImage.fileName !==
            (stakeholderInfo.image?.split("/").pop() || "")
        ) {
          await fetch(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tempFileName: stakeholderImage.fileName,
                stakeholderId: editedStakeholder._id,
              }),
            }
          );
        }

        toast({
          title: "Stakeholder updated",
          description: `Stakeholder "${result.stakeholder.name.english}" has been updated successfully.`,
        });
        setOpen(false);
        fetchStakeholders();
      } else {
        const errorData = await response.json();
        toast({
          title: "Failed to update stakeholder",
          description: errorData.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating stakeholder:", error);
      toast({
        title: "Error",
        description: "An error occurred while updating the stakeholder.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteStakeholder = async () => {
    if (
      confirm(
        `Are you sure you want to delete ${editedStakeholder.name.english}?`
      )
    ) {
      setIsDeleting(true);
      try {
        const response = await fetch(
          `/api/stakeholders/${editedStakeholder._id}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          toast({
            title: "Stakeholder deleted",
            description: `${editedStakeholder.name.english} has been deleted successfully.`,
          });
          setOpen(false);
          fetchStakeholders();
        } else {
          const errorData = await response.json();
          toast({
            title: "Failed to delete stakeholder",
            description: errorData.message || "An unknown error occurred.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error deleting stakeholder:", error);
        toast({
          title: "Error",
          description: "An error occurred while deleting the stakeholder.",
          variant: "destructive",
        });
      } finally {
        setIsDeleting(false);
      }
    }
  };

  // Check if user exists with this email
  const checkUserExists = async () => {
    if (!editedStakeholder.email) return;

    setIsUserExistsChecking(true);
    try {
      const response = await fetch(
        `/api/members/check-exists?email=${encodeURIComponent(editedStakeholder.email)}`
      );
      const data = await response.json();
      setUserExists(data.exists);
    } catch (error) {
      console.error("Error checking if user exists:", error);
      setUserExists(false);
    } finally {
      setIsUserExistsChecking(false);
    }
  };

  // Call this when the dialog opens
  React.useEffect(() => {
    if (open && editedStakeholder.email) {
      checkUserExists();
    }
  }, [open, editedStakeholder.email]);

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(newOpen) => {
          setOpen(newOpen);
          if (!newOpen) {
            setStakeholderInfo(null);
          }
        }}
      >
        <DialogContent className="px-2">
          <DialogTitle className="px-2">Edit Stakeholder</DialogTitle>
          <div className="p-2 rounded-sm flex justify-center">
            {stakeholderImage ? (
              <div className="w-[150px] h-[170px] relative border-gray-400 py-2 rounded-sm border border-dashed">
                <Image
                  src={stakeholderImage.url}
                  alt="Stakeholder image"
                  width="150"
                  height="150"
                  className="rounded-lg"
                />
                <button
                  onClick={handleDeleteImage}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full"
                >
                  <HiOutlineTrash className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div
                className="w-[150px] h-[150px] border-gray-400 py-4 rounded-sm border border-dashed flex items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {isLoading ? (
                  <div className="loader"></div>
                ) : (
                  <IoAddOutline className="text-gray-400 text-4xl" />
                )}
              </div>
            )}
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            className="hidden"
            accept="image/*"
          />
          <div className="max-h-[60vh] overflow-y-auto px-2">
            <div className="mt-3">
              <label className="text-sm">Stakeholder Type *</label>
              <Select
                value={editedStakeholder.type}
                onValueChange={(value) =>
                  setEditedStakeholder({ ...editedStakeholder, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select stakeholder type" />
                </SelectTrigger>
                <SelectContent>
                  {stakeholderTypes.map((type) => (
                    <SelectItem key={type} value={type} className="capitalize">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <InputField
              label="Email *"
              value={editedStakeholder.email}
              type="text"
              disabled={false}
              onChange={(e) =>
                setEditedStakeholder({
                  ...editedStakeholder,
                  email: e.target.value,
                })
              }
            />
            <InputField
              label="Name (English) *"
              value={editedStakeholder.name.english}
              disabled={false}
              type="text"
              onChange={(e) =>
                setEditedStakeholder({
                  ...editedStakeholder,
                  name: {
                    ...editedStakeholder.name,
                    english: e.target.value,
                  },
                })
              }
            />
            <InputField
              label="Name (Chinese)"
              value={editedStakeholder.name.chinese}
              disabled={false}
              type="text"
              onChange={(e) =>
                setEditedStakeholder({
                  ...editedStakeholder,
                  name: {
                    ...editedStakeholder.name,
                    chinese: e.target.value,
                  },
                })
              }
            />
            <InputField
              label="Phone"
              value={editedStakeholder.phoneNumber}
              type="tel"
              disabled={false}
              onChange={(e) =>
                setEditedStakeholder({
                  ...editedStakeholder,
                  phoneNumber: e.target.value,
                })
              }
            />
            <InputField
              label="Address (English)"
              value={editedStakeholder.address.english}
              disabled={false}
              type="text"
              onChange={(e) =>
                setEditedStakeholder({
                  ...editedStakeholder,
                  address: {
                    ...editedStakeholder.address,
                    english: e.target.value,
                  },
                })
              }
            />
            <InputField
              label="Address (Chinese)"
              value={editedStakeholder.address.chinese}
              disabled={false}
              type="text"
              onChange={(e) =>
                setEditedStakeholder({
                  ...editedStakeholder,
                  address: {
                    ...editedStakeholder.address,
                    chinese: e.target.value,
                  },
                })
              }
            />
            <AdditionalContactComponent
              info={editedStakeholder}
              setInfo={setEditedStakeholder}
            />
          </div>
          <div className="flex justify-between mt-5">
            <div className="flex gap-2">
              <Button
                variant="destructive"
                onClick={handleDeleteStakeholder}
                disabled={isDeleting || isLoading}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>

              {!userExists && editedStakeholder.email && (
                <Button
                  variant="outline"
                  onClick={() => setIsConvertDialogOpen(true)}
                  disabled={isLoading || isUserExistsChecking}
                >
                  {isUserExistsChecking ? "Checking..." : "Convert to Member"}
                </Button>
              )}

              {userExists && (
                <span className="self-center text-sm text-blue-600">
                  Already a member
                </span>
              )}
            </div>

            <Button
              onClick={handleSaveStakeholder}
              disabled={
                isLoading ||
                !editedStakeholder.email ||
                !editedStakeholder.name.english
              }
            >
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ConvertToMemberDialog
        stakeholderInfo={editedStakeholder}
        open={isConvertDialogOpen}
        setOpen={setIsConvertDialogOpen}
        onSuccess={() => {
          checkUserExists();
          fetchStakeholders();
          setOpen(false);
        }}
      />
    </>
  );
};

export default EditStakeholderDialog;
