'use client'
import React from "react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { IoMdAdd } from "react-icons/io";

const AddProductButton = () => {
  const router = useRouter();
  return (
    <Button onClick={() => router.push("/product/add")} className="gap-2">
      <IoMdAdd className="text-lg" />
      Add Product
    </Button>
  );
};

export default AddProductButton;
