'use client'
import React from "react";

import { useRouter } from "next/navigation";
import { IoMdAdd } from "react-icons/io";
import { Button } from "./ui/button";

const AddButton = ({title, route} : {title: string, route: string}) => {
  const router = useRouter();
  return (
    <Button onClick={() => router.push(route)} className="gap-2">
      <IoMdAdd className="text-lg" />
      {title}
    </Button>
  );
};

export default AddButton;
