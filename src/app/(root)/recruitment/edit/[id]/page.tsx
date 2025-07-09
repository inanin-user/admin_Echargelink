import EditJobComponent from "@/components/recruitment/EditJobComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import React from "react";

const page = async ({ params }: { params: { id: string } }) => {
  const { id } = params;

  return <EditJobComponent id={id} />;
};

export default page;
