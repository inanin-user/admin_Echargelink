import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Input,
  Textarea,
} from "@headlessui/react";
import React, { Dispatch, SetStateAction, useState } from "react";
import { Button } from "../ui/button";

const AddAddressModal = ({
  isOpen,
  setIsOpen,
  username,
  fetchCompanyAddress,
}: {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  username: string;
  fetchCompanyAddress: () => void;
}) => {
  const [companyAddress, setCompanyAddress] = useState("");
  const [companyTitle, setCompanyTitle] = useState("");

  const { toast } = useToast();

  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
    setCompanyAddress(e.target.value);
  };

  const handleAddAddress = async () => {
    const errorMessage = [];
    if (!companyAddress) {
      errorMessage.push("Please enter company address");
    }
    if (!companyTitle) {
      errorMessage.push("Please enter company title");
    }
    if (errorMessage.length > 0) {
      // setErrors(errorMessage);
      toast({
        title: "Error",
        description: (
          <div>
            {errorMessage.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </div>
        ),
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/hr/company-address/${username}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: companyTitle,
          address: companyAddress,
          username,
          default: false,
        }),
      });
      if (response.ok) {
        toast({
          title: "Address added successfully",
          description: `Company address "${companyTitle}" has been added`,
        });
        setIsOpen(false);
        setCompanyAddress("");
        setCompanyTitle("");
        fetchCompanyAddress();
      }
    } catch (error) {
      alert("Error adding address");
      toast({
        title: "Error",
        description: "Failed to add address",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={() => setIsOpen(false)}
      className="relative z-50"
    >
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/30 duration-300 ease-out data-[closed]:opacity-0"
      />
      <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
        <DialogPanel
          transition
          className="w-full max-w-[90%] sm:max-w-md md:max-w-lg space-y-4 bg-white rounded-xl p-6 sm:p-8 md:p-12 duration-300 ease-out data-[closed]:scale-95 data-[closed]:opacity-0"
        >
          <h1 className="text-lg font-semibold">Add Address</h1>
          <Input
            placeholder="Address Title"
            type="text"
            className="w-full border-black-1 rounded-md border border-opacity-30 py-1 pl-2"
            onChange={(e) => setCompanyTitle(e.target.value)}
          />
          <Textarea
            className="mt-2 rounded-md border border-black-1 border-opacity-30 py-1 px-2 w-full resize-none"
            placeholder="Company Address"
            onChange={handleTextareaInput}
            rows={3}
            style={{ overflow: "hidden" }}
          />
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAddress}>Add Address</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default AddAddressModal;
