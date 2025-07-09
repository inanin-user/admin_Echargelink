'use client'
import React from "react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { IoMdAdd } from "react-icons/io";

const AddOrderButton = () => {
  const router = useRouter();
  return (
    <Button onClick={() => router.push("/orders/add")} className="gap-2">
      <IoMdAdd className="text-lg" />
      Add New Order
    </Button>
  );
};

export default AddOrderButton;
