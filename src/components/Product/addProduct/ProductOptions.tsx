"use client";
import React, { useState } from "react";
import { IoAddOutline } from "react-icons/io5";
import { IoIosClose, IoMdAdd } from "react-icons/io";
import {
  ProductOptionsItem,
  ProductVariantsItem,
} from "../../../../types/addProductComponent";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { createVariants } from "../createVariant";
import { useToast } from "@/hooks/use-toast";
import { AiOutlineEnter } from "react-icons/ai";

interface ProductOptionsProps {
  productOptions: ProductOptionsItem[];
  setProductOptions: React.Dispatch<React.SetStateAction<ProductOptionsItem[]>>;
  manageVariants: boolean;
  setManageVariants: React.Dispatch<React.SetStateAction<boolean>>;
  productVariants: ProductVariantsItem[];
  setProductVariants: React.Dispatch<
    React.SetStateAction<ProductVariantsItem[]>
  >;
}

const ProductOptions: React.FC<ProductOptionsProps> = ({
  productOptions,
  setProductOptions,
  manageVariants,
  setManageVariants,
  productVariants,
  setProductVariants,
}) => {
  const [optionName, setOptionName] = useState("");
  const [choices, setChoices] = useState<string[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const { toast } = useToast();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleAddChoice = () => {
    if (!inputRef.current) return;
    const value = inputRef.current.value;
    const newChoice = value.replace(/,$/, "").trim();
    if (newChoice && !choices.includes(newChoice)) {
      setChoices((prev) => [...prev, newChoice]);
      inputRef.current.value = "";
    }
  };

  const handleChoiceInput = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddChoice();
    }
  };

  const handleDeleteChoice = (index: number) => {
    setChoices((prev) => prev.filter((_, i) => i !== index));
    // createVariants(productOptions, productVariants, setProductVariants);
  };

  const handleSaveOption = () => {
    if (choices.length === 0) {
      toast({
        title: "Error",
        description: "At least one choice must be provided",
        variant: "destructive",
      });
      return;
    }
    if (editingIndex !== null) {
      setProductOptions((prev) =>
        prev.map((option, index) =>
          index === editingIndex ? { optionName, choices } : option
        )
      );
    } else {
      setProductOptions((prev) => [...prev, { optionName, choices }]);
    }
    // createVariants(productOptions, productVariants, setProductVariants);
    setManageVariants(true);
    handleCloseDialog();
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setOptionName("");
    setChoices([]);
    setEditingIndex(null);
  };

  const handleDialogChange = (open: boolean) => {
    if (!open) {
      handleCloseDialog();
    }
    setOpenDialog(open);
  };

  const handleEditOption = (index: number) => {
    const option = productOptions[index];
    setOptionName(option.optionName);
    setChoices(option.choices);
    setEditingIndex(index);
    setOpenDialog(true);
  };

  const handleDeleteOption = () => {
    setProductOptions((prev) => {
      const updatedOptions = prev.filter((_, i) => i !== editingIndex);
      // Check if updatedOptions length is 0
      if (updatedOptions.length === 0) {
        setProductVariants([]); // Set productVariants to an empty array
        setManageVariants(false); // Set manageVariants to false
      }
      return updatedOptions;
    });
    handleCloseDialog();
  };

  return (
    <div className="mt-10 bg-white rounded-lg py-8">
      <div className="px-8 pb-5">
        <h2 className="text-xl font-semibold">Product options</h2>
        {productOptions.length > 0 ? (
          <p className="mt-3">Manage the options this product comes in.</p>
        ) : (
          <p className="mt-3">
            Does your product come in different options, like size, color, or
            material? Add them here.
          </p>
        )}
      </div>
      {productOptions.length > 0 && (
        <>
          <hr />
          <table className="w-full text-lg">
            <tbody>
              {productOptions.map((option, optionIndex) => (
                <tr
                  key={optionIndex}
                  className="hover:bg-pink-100 cursor-pointer"
                  onClick={() => handleEditOption(optionIndex)}
                >
                  <td className="px-8 py-4">{option.optionName}</td>
                  <td className="px-8 py-4">
                    {option.choices.map((choice, choiceIndex) => (
                      <span key={choiceIndex}>
                        {choice}
                        {choiceIndex < option.choices.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-5">
            <Button
              variant={"secondary"}
              className="text-pink-400 hover:text-pink-400 bg-white hover:bg-white mt-10 flex gap-1"
              onClick={() => setOpenDialog(true)}
            >
              <IoAddOutline />
              Add Another Option
            </Button>
          </div>
          {/* <div className="px-8 flex gap-2 mt-5">
            <Switch
              checked={manageVariants}
              onCheckedChange={() => setManageVariants((prev) => !prev)}
            />
            <label>Manage pricing and inventory for each product variant</label>
          </div> */}
        </>
      )}
      <Dialog open={openDialog} onOpenChange={handleDialogChange}>
        <DialogTrigger asChild>
          <Button
            variant={"default"}
            className="mt-10 flex gap-1 ml-8"
            style={{ display: productOptions.length > 0 ? "none" : "flex" }}
          >
            <IoAddOutline className="text-2xl" />
            Add Options
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingIndex !== null ? "Edit" : "Add"} product option
            </DialogTitle>
            <DialogDescription>
              You&apos;ll be able to manage pricing and inventory for this
              product option later on.
            </DialogDescription>
          </DialogHeader>
          <div>
            <p>Type in an option name *</p>
            <Input
              className="mt-3"
              placeholder="e.g., Size or Weight"
              value={optionName}
              onChange={(e) => setOptionName(e.target.value)}
            />
            <div className="flex gap-3 mt-7">
              <p>Type in Choices for this option</p>
              <div className="border border-gray-400 rounded-[6px] px-4 md:flex gap-2 hidden">
                <AiOutlineEnter className="mt-[5px]" />
                <p>Enter</p>
              </div>
            </div>
            <div className="flex gap-1 mt-3">
              <Input
                ref={inputRef}
                className=""
                placeholder="Add by press enter / use the add button"
                onKeyDown={handleChoiceInput}
              />
              <Button onClick={handleAddChoice}>
                <IoMdAdd className="text-xl" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-5">
              {choices.map((choice, index) => (
                <div
                  key={index}
                  className="bg-pink-200 pl-4 pr-2 py-1 rounded-3xl text-pink-800 flex items-center gap-1"
                >
                  {choice}
                  <div
                    className="flex items-center cursor-pointer"
                    onClick={() => handleDeleteChoice(index)}
                  >
                    <IoIosClose />
                  </div>
                </div>
              ))}
            </div>
            <div
              className={`${
                editingIndex !== null
                  ? "flex justify-between"
                  : "flex justify-end"
              } mt-8`}
            >
              {editingIndex !== null && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant={"destructive"} className="rounded-3xl">
                      Delete Option
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete this product option?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This option will be removed from this product.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteOption}>
                        Yes, Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <div className="flex gap-3">
                <Button
                  className="rounded-3xl"
                  variant={"secondary"}
                  onClick={handleCloseDialog}
                >
                  Cancel
                </Button>
                <Button
                  className="rounded-3xl px-6"
                  onClick={handleSaveOption}
                  disabled={!optionName}
                >
                  {editingIndex !== null ? "Save" : "Add"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductOptions;
