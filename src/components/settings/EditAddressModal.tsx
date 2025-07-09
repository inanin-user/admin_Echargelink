import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Input,
  Textarea,
} from "@headlessui/react";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Button } from "../ui/button";

const EditAddressModal = ({
  isOpen,
  setIsOpen,
  title,
  address,
  username,
  id,
  fetchCompanyAddress,
}: {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  username: string;
  title: string;
  address: string;
  id: string;
  fetchCompanyAddress: () => void;
}) => {
  const [companyAddress, setCompanyAddress] = useState(address);
  const [companyTitle, setCompanyTitle] = useState(title);

  const { toast } = useToast();

  useEffect(() => {
    setCompanyAddress(address);
    setCompanyTitle(title);
  }, [address, title]);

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
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: companyTitle,
          address: companyAddress,
          id,
        }),
      });
      if (response.ok) {
        toast({
          title: "Address edited successfully",
          description: "The company address has been updated successfully.",
        });
        setIsOpen(false);
        setCompanyAddress("");
        setCompanyTitle("");
        fetchCompanyAddress();
      }
    } catch (error) {
      alert("Error adding address");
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
          <h1 className="text-lg font-semibold">Edit Address</h1>
          <Input
            placeholder="Address Title"
            type="text"
            className="w-full border-black-1 rounded-md border border-opacity-30 py-1 pl-2"
            onChange={(e) => setCompanyTitle(e.target.value)}
            value={companyTitle}
          />
          <Textarea
            className="mt-2 rounded-md border border-black-1 border-opacity-30 py-1 px-2 w-full resize-none"
            placeholder="Company Address"
            onChange={handleTextareaInput}
            rows={3}
            style={{ overflow: "hidden" }}
            value={companyAddress}
          />
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAddress}>Edit Address</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default EditAddressModal;
