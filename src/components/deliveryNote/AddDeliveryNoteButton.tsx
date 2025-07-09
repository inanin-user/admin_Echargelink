'use client'
import React from "react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { IoMdAdd } from "react-icons/io";

const AddDeliveryNoteButton = () => {
  const router = useRouter();
  return (
    <Button onClick={() => router.push("/deliverynote/add")} className="gap-2">
      <IoMdAdd className="text-lg" />
      Add New Delivery Note
    </Button>
  );
};

export default AddDeliveryNoteButton;
