"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import React, { useState } from "react";
import { IoAddOutline } from "react-icons/io5";
import { AdditionalInfoItem } from "../../../../types/addProductComponent";

interface ProductInfoProps {
  title: string;
  setTitle: React.Dispatch<React.SetStateAction<string>>;
  description: string;
  setDescription: React.Dispatch<React.SetStateAction<string>>;
  additionalInfo: AdditionalInfoItem[];
  setAdditionalInfo: React.Dispatch<React.SetStateAction<AdditionalInfoItem[]>>;
  chineseTitle: string;
  chineseDescription: string;
  setChineseTitle: React.Dispatch<React.SetStateAction<string>>;
  setChineseDescription: React.Dispatch<React.SetStateAction<string>>;
}

const ProductInfo: React.FC<ProductInfoProps> = ({
  title,
  chineseTitle,
  chineseDescription,
  setChineseTitle,
  setChineseDescription,
  setTitle,
  description,
  setDescription,
  additionalInfo,
  setAdditionalInfo,
}) => {
  const [editingInfo, setEditingInfo] = useState<AdditionalInfoItem | null>(
    null
  );
  const [titleNotTyped, setTitleNotTyped] = useState(false);
  const [infoSectionTitle, setInfoSectionTitle] = useState("");
  const [infoSectionDescription, setInfoSectionDescription] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenDialog = (info?: AdditionalInfoItem) => {
    if (info) {
      setInfoSectionTitle(info.title);
      setInfoSectionDescription(info.description);
      setEditingInfo(info);
    } else {
      setInfoSectionTitle("");
      setInfoSectionDescription("");
      setEditingInfo(null);
    }
    setIsOpen(true);
  };

  const handleCloseDialog = () => {
    setIsOpen(false);
    setTitleNotTyped(false);
    setInfoSectionTitle("");
    setInfoSectionDescription("");
    setEditingInfo(null);
  };

  const handleOkButton = () => {
    if (infoSectionTitle.trim() === "") {
      setTitleNotTyped(true);
      return;
    }

    setTitleNotTyped(false);
    if (editingInfo) {
      // Edit existing info
      setAdditionalInfo((prev) =>
        prev.map((item) =>
          item === editingInfo
            ? { title: infoSectionTitle, description: infoSectionDescription }
            : item
        )
      );
    } else {
      // Add new info
      setAdditionalInfo((prev) => [
        ...prev,
        { title: infoSectionTitle, description: infoSectionDescription },
      ]);
    }
    handleCloseDialog();
  };

  const handleDialogChange = (open: boolean) => {
    if (!open) {
      handleCloseDialog();
    }
    setIsOpen(open);
  };

  const handleDeleteInfoSection = () => {
    if (editingInfo) {
      setAdditionalInfo((prev) => prev.filter((item) => item !== editingInfo));
      handleCloseDialog();
    }
  };

  return (
    <div className="mt-10 bg-white rounded-lg py-8">
      <h2 className="text-xl font-semibold px-8 pb-5">Product info</h2>
      <hr />
      <div className="px-8 py-10">
        <h3 className="font-medium text-gray-500">BASIC INFO</h3>
        <h3 className="mt-10 mb-4">Name *</h3>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="I am a product"
        />
        <h3 className="mt-10 mb-4">Name (Chinese)</h3>
        <Input
          value={chineseTitle}
          onChange={(e) => setChineseTitle(e.target.value)}
          placeholder="I am a product"
        />
        <h3 className="mt-10 mb-4">Description</h3>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <h3 className="mt-10 mb-4">Description (Chinese)</h3>
        <Textarea
          value={chineseDescription}
          onChange={(e) => setChineseDescription(e.target.value)}
        />
      </div>
      <hr />
      <div className="px-8 pt-10">
        <h3 className="font-medium text-gray-500">ADDITIONAL INFO SECTIONS</h3>
      </div>
      <div className="mt-6">
        {additionalInfo.length === 0 ? (
          <p className="px-8">
            Provide details like specifications and care instructions for your
            customers' convenience.
          </p>
        ) : (
          <table className="w-full text-lg">
            {additionalInfo.map((info, index) => {
              return (
                <tr
                  key={index}
                  className="hover:bg-pink-100 cursor-pointer"
                  onClick={() => handleOpenDialog(info)}
                >
                  <td className="px-8 py-4">{info.title}</td>
                  <td className="px-8 py-4">{info.description}</td>
                </tr>
              );
            })}
          </table>
        )}
      </div>
      <div className="px-5">
        <Dialog open={isOpen} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button
              variant={"secondary"}
              className="text-pink-400 hover:text-pink-400 bg-white hover:bg-white mt-10 flex gap-1"
            >
              <IoAddOutline />
              Add an Info Section
            </Button>
          </DialogTrigger>
          <DialogContent
            className="sm:max-w-[800px]"
            onPointerDownOutside={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <DialogTitle>
                {editingInfo ? "Edit Info Section" : "Add an Info Section"}
              </DialogTitle>
            </DialogHeader>
            <div>
              <p>Info section title</p>
              <Input
                className={`mt-3 ${titleNotTyped && "border-red-500"}`}
                placeholder="e.g., Tech Specs"
                value={infoSectionTitle}
                onChange={(e) => {
                  setInfoSectionTitle(e.target.value);
                  setTitleNotTyped(false);
                }}
              />
              <p className="mt-6 mb-3">Description</p>
              <Textarea
                value={infoSectionDescription}
                onChange={(e) => setInfoSectionDescription(e.target.value)}
                rows={10}
              />
            </div>
            <div className={` ${editingInfo && "flex justify-between"} mt-3`}>
              {editingInfo && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant={"destructive"} className="rounded-3xl">
                      Delete Info Section
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete this info section?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        The info section will be removed from this
                        product&apos;s page on your site.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteInfoSection()}
                      >
                        Yes, Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <div className="flex justify-end gap-3">
                <Button
                  className="rounded-3xl"
                  variant={"secondary"}
                  onClick={() => handleCloseDialog()}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleOkButton()}
                  className="rounded-3xl px-6"
                >
                  OK
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ProductInfo;
