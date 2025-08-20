import React, { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { User } from "../../../types/frontendUsers";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import AdditionalContactComponent from "./AdditionalContactComponent";
import Image from "next/image";
import { HiOutlineTrash } from "react-icons/hi";
import { IoAddOutline } from "react-icons/io5";

interface InputFieldProps {
  label: string;    
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  disabled?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
}) => {
  return (
    <div className="mt-3">
      <label className="text-sm">{label}</label>
      <Input
        type={type}
        value={value || ""}
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  );
};

export const EditMemberDialog = ({
  memberInfo,
  setMemberInfo,
  open,
  setOpen,
  fetchMembers,
}: {
  memberInfo: User;
  setMemberInfo: (member: User | null) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  fetchMembers: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [editedMember, setEditedMember] = useState<User>({
    ...memberInfo,
    // Initialize address if it doesn't exist
    address: memberInfo.address || { english: "", chinese: "" },
    // Initialize additionalContact if it doesn't exist
    additionalContact: memberInfo.additionalContact || [],
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [memberImage, setMemberImage] = useState<{
    url: string;
    fileName: string;
  } | null>(
    memberInfo.image
      ? {
          url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/members/${memberInfo.image}`,
          fileName: memberInfo.image,
        }
      : null
  );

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
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/members/image`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setMemberImage({ url: data.imageUrl, fileName: data.fileName });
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
      memberImage &&
      confirm("Are you sure you want to delete this image?")
    ) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/members/image?fileName=${encodeURIComponent(
            memberImage.fileName
          )}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          setMemberImage(null);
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

  const handleSaveMember = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/members/${editedMember._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...editedMember,
            image: memberImage?.fileName,
          }),
        }
      );

      if (response.ok) {
        const result = await response.json();

        if (
          memberImage &&
          memberImage.fileName !==
            (memberInfo.image?.split("/").pop() || "")
        ) {
          await fetch(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/members/image`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tempFileName: memberImage.fileName,
                memberId: editedMember._id,
              }),
            }
          );
        }

        toast({
          title: "Member updated",
          description: `Member "${result.user.name}" has been updated successfully.`,
        });
        setOpen(false);
        fetchMembers();
      } else {
        const errorData = await response.json();
        toast({
          title: "Failed to update member",
          description: errorData.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating member:", error);
      toast({
        title: "Error",
        description: "An error occurred while updating the member.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMember = async () => {
    if (
      confirm(
        `Are you sure you want to delete ${editedMember.name}?`
      )
    ) {
      setIsDeleting(true);
      try {
        const response = await fetch(
          `/api/members/${editedMember._id}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          toast({
            title: "Member deleted",
            description: `${editedMember.name} has been deleted successfully.`,
          });
          setOpen(false);
          fetchMembers();
        } else {
          const errorData = await response.json();
          toast({
            title: "Failed to delete member",
            description: errorData.message || "An unknown error occurred.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error deleting member:", error);
        toast({
          title: "Error",
          description: "An error occurred while deleting the member.",
          variant: "destructive",
        });
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
          setMemberInfo(null);
        }
      }}
    >
      <DialogContent className="px-2">
        <DialogTitle className="px-2">Edit Member</DialogTitle>
        <div className="p-2 rounded-sm flex justify-center">
          {memberImage ? (
            <div className="w-[150px] h-[170px] relative border-gray-400 py-2 rounded-sm border border-dashed">
              <Image
                src={memberImage.url}
                alt="Member image"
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
          <InputField
            label="Email *"
            value={editedMember.email}
            type="text"
            disabled={false}
            onChange={(e) =>
              setEditedMember({
                ...editedMember,
                email: e.target.value,
              })
            }
          />
          <InputField
            label="Name *"
            value={editedMember.name}
            disabled={false}
            type="text"
            onChange={(e) =>
              setEditedMember({
                ...editedMember,
                name: e.target.value,
              })
            }
          />
          <InputField
            label="Phone"
            value={editedMember.phoneNumber}
            type="tel"
            disabled={false}
            onChange={(e) =>
              setEditedMember({
                ...editedMember,
                phoneNumber: e.target.value,
              })
            }
          />
          
          {/* Points field */}
          <InputField
            label="Points"
            value={editedMember.points?.toString()}
            type="number"
            disabled={false}
            onChange={(e) =>
              setEditedMember({
                ...editedMember,
                points: parseInt(e.target.value) || 0,
              })
            }
          />
          
          <InputField
            label="Address (English)"
            value={editedMember.address?.english || ""}
            disabled={false}
            type="text"
            onChange={(e) =>
              setEditedMember({
                ...editedMember,
                address: {
                  ...(editedMember.address || { english: "", chinese: "" }),
                  english: e.target.value,
                },
              })
            }
          />
          
          <InputField
            label="Address (Chinese)"
            value={editedMember.address?.chinese || ""}
            disabled={false}
            type="text"
            onChange={(e) =>
              setEditedMember({
                ...editedMember,
                address: {
                  ...(editedMember.address || { english: "", chinese: "" }),
                  chinese: e.target.value,
                },
              })
            }
          />
          
          <AdditionalContactComponent
            info={editedMember}
            setInfo={setEditedMember}
          />
        </div>
        <div className="flex justify-between mt-5">
          <Button
            variant="destructive"
            onClick={handleDeleteMember}
            disabled={isDeleting || isLoading}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>

          <Button
            onClick={handleSaveMember}
            disabled={
              isLoading ||
              !editedMember.email ||
              !editedMember.name
            }
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditMemberDialog; 